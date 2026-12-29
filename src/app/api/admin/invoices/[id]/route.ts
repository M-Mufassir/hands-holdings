import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeInvoice } from "@/lib/serializers";
import { recalculateCustomerMetrics, upsertCustomerProfile } from "@/lib/customer-service";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const inv = await prisma.invoice.findUnique({
    where: { id },
    include: { items: true, order: { select: { orderNumber: true } } },
  });
  if (!inv) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  return NextResponse.json({ invoice: serializeInvoice(inv) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const existing = await prisma.invoice.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    const body = await req.json();

    // Recompute items if updated
    const incomingItems = Array.isArray(body.items) ? body.items : null;
    const nextItems = incomingItems
      ? incomingItems.map(
          (i: {
            productId?: string;
            itemCode?: string;
            sku?: string;
            name?: string;
            quantity?: number;
            unitPriceLKR?: number;
          }) => {
            const qty = Math.max(1, Math.round(Number(i.quantity) || 1));
            const unit = Math.max(0, Math.round(Number(i.unitPriceLKR) || 0));
            return {
              productId: i.productId || null,
              itemCode: (i.itemCode || "").trim(),
              sku: (i.sku || "").trim(),
              name: (i.name || "Item").trim(),
              quantity: qty,
              unitPriceLKR: unit,
              totalLKR: qty * unit,
            };
          }
        )
      : existing.items.map((i) => ({
          productId: i.productId,
          itemCode: i.itemCode,
          sku: i.sku,
          name: i.name,
          quantity: i.quantity,
          unitPriceLKR: i.unitPriceLKR,
          totalLKR: i.totalLKR,
        }));

    if (nextItems.length === 0) {
      return NextResponse.json(
        { error: "Invoice must contain at least one item." },
        { status: 400 }
      );
    }

    const subtotalLKR = nextItems.reduce((sum: number, i: { totalLKR: number }) => sum + i.totalLKR, 0);
    const discountType =
      body.discountType !== undefined
        ? body.discountType === "percent"
          ? "percent"
          : "fixed"
        : existing.discountType;
    const discountValue =
      body.discountValue !== undefined
        ? Math.max(0, Number(body.discountValue) || 0)
        : existing.discountValue;
    const discountLKR =
      discountType === "percent"
        ? Math.min(subtotalLKR, Math.round((subtotalLKR * Math.min(100, discountValue)) / 100))
        : Math.min(subtotalLKR, Math.round(discountValue));

    const deliveryMethod =
      body.deliveryMethod !== undefined
        ? body.deliveryMethod === "pickup"
          ? "pickup"
          : "delivery"
        : existing.deliveryMethod;
    const deliveryFeeLKR =
      body.deliveryFeeLKR !== undefined
        ? Math.max(0, Math.round(Number(body.deliveryFeeLKR) || 0))
        : existing.deliveryFeeLKR;
    const totalLKR = Math.max(0, subtotalLKR - discountLKR + deliveryFeeLKR);

    const customerName =
      body.customerName !== undefined ? String(body.customerName).trim() : existing.customerName;
    const customerPhone =
      body.customerPhone !== undefined ? String(body.customerPhone).trim() : existing.customerPhone;
    const customerEmail =
      body.customerEmail !== undefined ? String(body.customerEmail).trim() || null : existing.customerEmail;
    const customerAddress =
      body.customerAddress !== undefined ? String(body.customerAddress).trim() : existing.customerAddress;
    const district = body.district !== undefined ? String(body.district) : existing.district;
    const paymentMethod =
      body.paymentMethod !== undefined ? String(body.paymentMethod) : existing.paymentMethod;
    const paymentStatus =
      body.paymentStatus !== undefined ? String(body.paymentStatus) : existing.paymentStatus;
    const paymentReceiptUrl =
      body.paymentReceiptUrl !== undefined
        ? String(body.paymentReceiptUrl).trim() || null
        : existing.paymentReceiptUrl;
    const notes = body.notes !== undefined ? String(body.notes).trim() || null : existing.notes;

    // Upsert Customer if phone changed or wasn't linked yet
    const { customer } = await upsertCustomerProfile({
      name: customerName,
      phone: customerPhone,
      email: customerEmail,
      address: customerAddress,
      district,
    });

    const updated = await prisma.$transaction(async (tx) => {
      if (incomingItems) {
        await tx.invoiceItem.deleteMany({ where: { invoiceId: id } });
      }

      const inv = await tx.invoice.update({
        where: { id },
        data: {
          customerId: customer?.id ?? existing.customerId,
          customerName,
          customerPhone,
          customerEmail,
          customerAddress,
          district,
          deliveryMethod,
          paymentMethod,
          paymentStatus,
          paymentReceiptUrl,
          subtotalLKR,
          discountType,
          discountValue,
          discountLKR,
          deliveryFeeLKR,
          totalLKR,
          notes,
          ...(incomingItems ? { items: { create: nextItems } } : {}),
        },
        include: {
          items: true,
          order: { select: { orderNumber: true } },
        },
      });

      // Automatically sync key billing & payment changes back to linked Order
      if (inv.orderId) {
        await tx.order.update({
          where: { id: inv.orderId },
          data: {
            paymentStatus: inv.paymentStatus,
            paymentMethod: inv.paymentMethod,
            paymentReceiptUrl: inv.paymentReceiptUrl,
            subtotalLKR: inv.subtotalLKR,
            discountLKR: inv.discountLKR,
            deliveryFeeLKR: inv.deliveryFeeLKR,
            totalLKR: inv.totalLKR,
            isReadByAdmin: true,
          },
        });
      }

      return inv;
    });

    if (updated.customerId) {
      await recalculateCustomerMetrics(updated.customerId);
    }

    return NextResponse.json({ invoice: serializeInvoice(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/invoices/[id] error:", err);
    return NextResponse.json({ error: "Failed to update invoice." }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const inv = await prisma.invoice.findUnique({ where: { id } });
    if (!inv) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });

    await prisma.invoice.delete({ where: { id } });
    if (inv.customerId) {
      await recalculateCustomerMetrics(inv.customerId);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/invoices/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete invoice." }, { status: 400 });
  }
}
