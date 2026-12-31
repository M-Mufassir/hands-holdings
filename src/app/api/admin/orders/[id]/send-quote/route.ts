import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeInvoice, serializeOrder } from "@/lib/serializers";
import { recalculateCustomerMetrics } from "@/lib/customer-service";

interface QuoteLineInput {
  productId?: string;
  itemCode?: string;
  sku?: string;
  name: string;
  image?: string;
  quantity: number;
  unitPriceLKR: number;
}

/**
 * POST /api/admin/orders/[id]/send-quote
 * Admin enters confirmed prices, discount, and delivery fee for a Price-on-Request order,
 * updating both Order and its linked Invoice and unlocking online Bank Slip Upload / COD confirmation.
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      items?: QuoteLineInput[];
      discountType?: "fixed" | "percent";
      discountValue?: number;
      deliveryFeeLKR?: number;
      notes?: string;
    };

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true, invoice: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const incomingItems = Array.isArray(body.items) && body.items.length > 0 ? body.items : [];
    if (incomingItems.length === 0) {
      return NextResponse.json({ error: "At least one priced item is required." }, { status: 400 });
    }

    const normalizedItems = incomingItems.map((item, idx) => {
      const prev = existing.items[idx];
      const quantity = Math.max(1, Math.round(Number(item.quantity) || 1));
      const unitPriceLKR = Math.max(0, Math.round(Number(item.unitPriceLKR) || 0));
      return {
        productId: item.productId || prev?.productId || `custom-${idx}`,
        itemCode: (item.itemCode ?? prev?.itemCode ?? "").trim(),
        sku: (item.sku ?? prev?.sku ?? `HH-${idx + 1}`).trim(),
        name: (item.name || prev?.name || "Item").trim(),
        image: item.image || prev?.image || "",
        quantity,
        unitPriceLKR,
        totalLKR: unitPriceLKR * quantity,
      };
    });

    const subtotalLKR = normalizedItems.reduce((sum, i) => sum + i.totalLKR, 0);
    if (subtotalLKR <= 0) {
      return NextResponse.json(
        { error: "Please set a valid price (greater than Rs. 0) before sending the quote." },
        { status: 400 }
      );
    }

    const discountType = body.discountType === "percent" ? "percent" : "fixed";
    const discountValue = Math.max(0, Number(body.discountValue) || 0);
    const discountLKR =
      discountType === "percent"
        ? Math.min(subtotalLKR, Math.round((subtotalLKR * Math.min(100, discountValue)) / 100))
        : Math.min(subtotalLKR, Math.round(discountValue));
    const deliveryFeeLKR =
      existing.deliveryMethod === "pickup"
        ? 0
        : Math.max(0, Math.round(Number(body.deliveryFeeLKR ?? existing.deliveryFeeLKR) || 0));
    const totalLKR = Math.max(0, subtotalLKR - discountLKR + deliveryFeeLKR);

    const nextPaymentStatus =
      existing.paymentStatus === "paid" || existing.paymentStatus === "slip_uploaded"
        ? existing.paymentStatus
        : "pending";
    const nextOrderStatus =
      existing.orderStatus === "quote_requested" || existing.orderStatus === "pending"
        ? "quote_sent"
        : existing.orderStatus;

    const result = await prisma.$transaction(async (tx) => {
      // Replace OrderItems with confirmed unit prices
      await tx.orderItem.deleteMany({ where: { orderId: existing.id } });
      await tx.orderItem.createMany({
        data: normalizedItems.map((i) => ({
          orderId: existing.id,
          productId: i.productId,
          itemCode: i.itemCode,
          sku: i.sku,
          name: i.name,
          image: i.image,
          priceLKR: i.unitPriceLKR,
          priceOnRequest: false,
          quantity: i.quantity,
        })),
      });

      const updatedOrder = await tx.order.update({
        where: { id: existing.id },
        data: {
          subtotalLKR,
          discountLKR,
          deliveryFeeLKR,
          totalLKR,
          paymentStatus: nextPaymentStatus,
          orderStatus: nextOrderStatus,
          isReadByAdmin: true,
        },
        include: {
          items: true,
          invoice: { select: { id: true, invoiceNumber: true } },
          customer: { select: { totalOrders: true } },
        },
      });

      let savedInvoice;
      if (existing.invoice) {
        await tx.invoiceItem.deleteMany({ where: { invoiceId: existing.invoice.id } });
        savedInvoice = await tx.invoice.update({
          where: { id: existing.invoice.id },
          data: {
            paymentStatus: nextPaymentStatus,
            subtotalLKR,
            discountType,
            discountValue,
            discountLKR,
            deliveryFeeLKR,
            totalLKR,
            notes: body.notes !== undefined ? body.notes.trim() || null : existing.invoice.notes,
            issuedBy: session.username,
            items: {
              create: normalizedItems.map((i) => ({
                productId: i.productId,
                itemCode: i.itemCode,
                sku: i.sku,
                name: i.name,
                quantity: i.quantity,
                unitPriceLKR: i.unitPriceLKR,
                totalLKR: i.totalLKR,
              })),
            },
          },
          include: { items: true, order: { select: { orderNumber: true } } },
        });
      } else {
        const invCount = await tx.invoice.count();
        const invoiceNumber = `INV-${new Date().getFullYear()}-${1043 + invCount}-${Math.floor(
          10 + Math.random() * 89
        )}`;
        savedInvoice = await tx.invoice.create({
          data: {
            invoiceNumber,
            orderId: existing.id,
            customerId: existing.customerId,
            customerName: existing.customerName,
            customerPhone: existing.phone,
            customerEmail: existing.email,
            customerAddress: `${existing.address}, ${existing.city}`,
            district: existing.district,
            deliveryMethod: existing.deliveryMethod,
            paymentMethod: existing.paymentMethod,
            paymentStatus: nextPaymentStatus,
            paymentReceiptUrl: existing.paymentReceiptUrl,
            subtotalLKR,
            discountType,
            discountValue,
            discountLKR,
            deliveryFeeLKR,
            totalLKR,
            notes: body.notes?.trim() || "Confirmed price quotation ready for payment.",
            issuedBy: session.username,
            items: {
              create: normalizedItems.map((i) => ({
                productId: i.productId,
                itemCode: i.itemCode,
                sku: i.sku,
                name: i.name,
                quantity: i.quantity,
                unitPriceLKR: i.unitPriceLKR,
                totalLKR: i.totalLKR,
              })),
            },
          },
          include: { items: true, order: { select: { orderNumber: true } } },
        });
      }

      return { updatedOrder, savedInvoice };
    });

    if (existing.customerId) {
      await recalculateCustomerMetrics(existing.customerId);
    }

    return NextResponse.json({
      order: serializeOrder({
        ...result.updatedOrder,
        invoice: {
          id: result.savedInvoice.id,
          invoiceNumber: result.savedInvoice.invoiceNumber,
        },
      }),
      invoice: serializeInvoice(result.savedInvoice),
    });
  } catch (err) {
    console.error("POST /api/admin/orders/[id]/send-quote error:", err);
    return NextResponse.json({ error: "Failed to save confirmed price quote." }, { status: 400 });
  }
}
