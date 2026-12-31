import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeSiteSettings } from "@/lib/serializers";
import { INITIAL_SITE_CONTENT } from "@/lib/seed-data";
import { isNegomboCodArea } from "@/lib/utils";

/**
 * GET /api/orders/track/[orderNumber]
 * Public customer endpoint powering /quote/[orderNumber]:
 * displays quote progress, confirmed Admin prices (only once quoted),
 * PDF quotation/invoice download, bank transfer details & online slip upload readiness.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const cleanRef = decodeURIComponent(orderNumber || "").trim();
    if (!cleanRef) {
      return NextResponse.json({ error: "Order reference is required." }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: { orderNumber: cleanRef },
      include: {
        items: true,
        invoice: { select: { id: true, invoiceNumber: true, notes: true } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: `No quote or order found for reference "${cleanRef}".` },
        { status: 404 }
      );
    }

    const settingsRow = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const site = settingsRow ? serializeSiteSettings(settingsRow) : INITIAL_SITE_CONTENT;

    const awaitingQuote =
      order.paymentStatus === "awaiting_quote" || order.orderStatus === "quote_requested";

    const codEligible =
      order.deliveryMethod === "pickup" || isNegomboCodArea(order.district);

    return NextResponse.json({
      quote: {
        orderNumber: order.orderNumber,
        invoiceId: order.invoice?.id ?? null,
        invoiceNumber: order.invoice?.invoiceNumber ?? null,
        invoiceNotes: order.invoice?.notes ?? null,
        customerName: order.customerName,
        city: order.city,
        district: order.district,
        deliveryMethod: order.deliveryMethod,
        deliveryDate: order.deliveryDate ?? null,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        paymentReceiptUrl: order.paymentReceiptUrl ?? null,
        isPriceRequest: Boolean(order.isPriceRequest),
        orderStatus: order.orderStatus,
        awaitingQuote,
        codEligible,
        subtotalLKR: awaitingQuote ? 0 : order.subtotalLKR,
        discountLKR: awaitingQuote ? 0 : order.discountLKR,
        deliveryFeeLKR: awaitingQuote ? 0 : order.deliveryFeeLKR,
        totalLKR: awaitingQuote ? 0 : order.totalLKR,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        items: order.items.map((i) => ({
          productId: i.productId,
          itemCode: i.itemCode || "",
          sku: i.sku,
          name: i.name,
          image: i.image,
          quantity: i.quantity,
          priceLKR: awaitingQuote || i.priceOnRequest ? 0 : i.priceLKR,
          priceOnRequest: awaitingQuote || Boolean(i.priceOnRequest),
        })),
      },
      bankDetails: site.bankDetails,
      storeContact: {
        storeName: site.storeName,
        whatsappNumber: site.whatsappNumber,
        servicePhone: site.servicePhone,
        secondaryPhone: site.secondaryPhone,
        address: site.address,
      },
    });
  } catch (err) {
    console.error("GET /api/orders/track/[orderNumber] error:", err);
    return NextResponse.json({ error: "Failed to load quote details." }, { status: 500 });
  }
}
