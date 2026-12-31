import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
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
    const superAdmin = isSuperAdmin(session);

    // Recompute items with authoritative catalog price locking for ADMIN role
    const incomingItems = Array.isArray(body.items) ? body.items : null;
    let nextItems: {
      productId: string | null;
      itemCode: string;
      sku: string;
      name: string;
      quantity: number;
      originalPriceLKR: number | null;
      unitPriceLKR: number;
      totalLKR: number;
    }[];

    if (incomingItems) {
      const prodIds = incomingItems
        .map((i: { productId?: string }) => i.productId)
        .filter(Boolean) as string[];
      const dbProducts = prodIds.length
        ? await prisma.product.findMany({
            where: { id: { in: prodIds } },
            select: {
              id: true,
              priceLKR: true,
              priceOnRequest: true,
              itemCode: true,
              sku: true,
              name: true,
            },
          })
        : [];
      const prodMap = new Map(dbProducts.map((p) => [p.id, p]));
      const existingById = new Map(existing.items.map((it) => [it.id, it]));
      const existingByProd = new Map(
        existing.items.filter((it) => it.productId).map((it) => [it.productId!, it])
      );

      nextItems = incomingItems.map(
        (i: {
          id?: string;
          productId?: string;
          itemCode?: string;
          sku?: string;
          name?: string;
          quantity?: number;
          originalPriceLKR?: number;
          unitPriceLKR?: number;
        }) => {
          const qty = Math.max(1, Math.round(Number(i.quantity) || 1));
          const requestedUnit = Math.max(0, Math.round(Number(i.unitPriceLKR) || 0));
          const catProd = i.productId ? prodMap.get(i.productId) : undefined;
          const prevItem =
            (i.id ? existingById.get(i.id) : undefined) ||
            (i.productId ? existingByProd.get(i.productId) : undefined);

          let unit = requestedUnit;
          let originalPriceLKR: number | null =
            i.originalPriceLKR !== undefined && Number(i.originalPriceLKR) > 0
              ? Math.round(Number(i.originalPriceLKR))
              : prevItem?.originalPriceLKR ?? null;

          if (catProd) {
            const handPricingAllowed = Boolean(catProd.priceOnRequest) || catProd.priceLKR <= 0;
            if (handPricingAllowed) {
              // Unpriced / Price-on-Request item: allow Admin & Super Admin to enter unit price by hand
              unit = requestedUnit;
              originalPriceLKR = null;
            } else if (!superAdmin) {
              // Fixed published catalog product price stays protected for regular Admin
              if (prevItem) {
                unit = prevItem.unitPriceLKR;
                originalPriceLKR = prevItem.originalPriceLKR;
              } else {
                unit = catProd.priceLKR;
                originalPriceLKR = null;
              }
            } else {
              // Super Admin can directly override price, preserving official price as strikethrough
              unit = requestedUnit;
              originalPriceLKR =
                unit !== catProd.priceLKR ? prevItem?.originalPriceLKR ?? catProd.priceLKR : null;
            }
          } else if (originalPriceLKR === unit) {
            originalPriceLKR = null;
          }

          return {
            productId: i.productId || null,
            itemCode: (i.itemCode || catProd?.itemCode || "").trim(),
            sku: (i.sku || catProd?.sku || "").trim(),
            name: (i.name || catProd?.name || "Item").trim(),
            quantity: qty,
            originalPriceLKR,
            unitPriceLKR: unit,
            totalLKR: qty * unit,
          };
        }
      );
    } else {
      nextItems = existing.items.map((i) => ({
        productId: i.productId,
        itemCode: i.itemCode,
        sku: i.sku,
        name: i.name,
        quantity: i.quantity,
        originalPriceLKR: i.originalPriceLKR,
        unitPriceLKR: i.unitPriceLKR,
        totalLKR: i.totalLKR,
      }));
    }

    if (nextItems.length === 0) {
      return NextResponse.json(
        { error: "Invoice must contain at least one item." },
        { status: 400 }
      );
    }

    const subtotalLKR = nextItems.reduce((sum, i) => sum + i.totalLKR, 0);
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
      body.customerEmail !== undefined
        ? String(body.customerEmail).trim() || null
        : existing.customerEmail;
    const customerAddress =
      body.customerAddress !== undefined
        ? String(body.customerAddress).trim()
        : existing.customerAddress;
    const district = body.district !== undefined ? String(body.district) : existing.district;
    const paymentMethod =
      body.paymentMethod !== undefined ? String(body.paymentMethod) : existing.paymentMethod;
    const paymentStatus =
      body.paymentStatus !== undefined ? String(body.paymentStatus) : existing.paymentStatus;
    const paymentReceiptUrl =
      body.paymentReceiptUrl !== undefined
        ? String(body.paymentReceiptUrl).trim() || null
        : existing.paymentReceiptUrl;

    let notes = body.notes !== undefined ? String(body.notes).trim() || null : existing.notes;
    // Append audit trail note whenever a PAID invoice is reverted to Unpaid / Pending
    if (
      existing.paymentStatus === "paid" &&
      paymentStatus !== "paid" &&
      body.unpaidReason &&
      String(body.unpaidReason).trim()
    ) {
      const dateTag = new Date().toISOString().slice(0, 10);
      const entry = `[Marked Unpaid by ${session.username} on ${dateTag}: ${String(
        body.unpaidReason
      ).trim()}]`;
      notes = notes ? `${notes}\n${entry}` : entry;
    }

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

      if (inv.orderId) {
        const linkedOrder = await tx.order.findUnique({
          where: { id: inv.orderId },
          select: { orderStatus: true },
        });
        const nextOrderStatus =
          inv.totalLKR > 0 &&
          (linkedOrder?.orderStatus === "quote_requested" ||
            linkedOrder?.orderStatus === "quote_sent")
            ? "confirmed"
            : linkedOrder?.orderStatus;

        await tx.order.update({
          where: { id: inv.orderId },
          data: {
            ...(nextOrderStatus ? { orderStatus: nextOrderStatus } : {}),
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
