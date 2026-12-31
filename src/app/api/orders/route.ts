import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeCustomer, serializeInvoice, serializeOrder, serializeSiteSettings } from "@/lib/serializers";
import { INITIAL_SITE_CONTENT } from "@/lib/seed-data";
import { calculateDeliveryFee, isNegomboCodArea } from "@/lib/utils";
import { upsertCustomerProfile } from "@/lib/customer-service";

interface IncomingOrderItem {
  productId: string;
  itemCode?: string;
  sku: string;
  name: string;
  image: string;
  priceLKR: number;
  priceOnRequest?: boolean;
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      source?: string;
      customerName?: string;
      phone?: string;
      email?: string;
      address?: string;
      city?: string;
      district?: string;
      deliveryMethod?: string;
      deliveryDate?: string;
      deliveryNotes?: string;
      paymentMethod?: string;
      paymentStatus?: string;
      paymentReceiptUrl?: string;
      isPriceRequest?: boolean;
      items?: IncomingOrderItem[];
      subtotalLKR?: number;
      discountLKR?: number;
      promoCode?: string;
      deliveryFeeLKR?: number;
      totalLKR?: number;
    };

    if (!body.customerName || !body.phone || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Customer details and at least one item are required." },
        { status: 400 }
      );
    }

    const deliveryMethod = body.deliveryMethod === "pickup" ? "pickup" : "delivery";
    const district = body.district || "Negombo / Gampaha";
    const paymentMethod = (body.paymentMethod || "BANK_TRANSFER").toUpperCase();

    // Enforce Card Payment = Coming Soon
    if (paymentMethod === "CARD") {
      return NextResponse.json(
        {
          error:
            "Online Card Payment is coming soon. Please choose Online Bank / Mobile Transfer or Cash on Delivery (Negombo area only).",
        },
        { status: 400 }
      );
    }

    // Enforce COD strictly restricted to Negombo area for courier deliveries
    if (deliveryMethod === "delivery" && paymentMethod === "COD" && !isNegomboCodArea(district)) {
      return NextResponse.json(
        {
          error:
            "Cash on Delivery (COD) is available only in the Negombo area. Please select Bank / Mobile Transfer for deliveries outside Negombo.",
        },
        { status: 400 }
      );
    }

    // Pull authoritative Delivery Rates from DB
    const settingsRow = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const site = settingsRow ? serializeSiteSettings(settingsRow) : INITIAL_SITE_CONTENT;

    // Enrich item codes & priceOnRequest flags from database products so Admin always sees authentic data
    const productIds = body.items.map((i) => i.productId).filter(Boolean);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        itemCode: true,
        sku: true,
        priceLKR: true,
        priceOnRequest: true,
        name: true,
        imagesJson: true,
      },
    });
    const prodMap = new Map(dbProducts.map((p) => [p.id, p]));

    const normalizedItems = body.items.map((item) => {
      const dbp = prodMap.get(item.productId);
      const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
      const itemOnRequest = Boolean(
        item.priceOnRequest !== undefined ? item.priceOnRequest : dbp?.priceOnRequest
      );
      const priceLKR = itemOnRequest
        ? 0
        : Math.max(0, Math.round(Number(item.priceLKR) || dbp?.priceLKR || 0));
      return {
        productId: item.productId,
        itemCode: (item.itemCode || dbp?.itemCode || "").trim(),
        sku: (item.sku || dbp?.sku || "").trim(),
        name: item.name || dbp?.name || "Product",
        image: item.image || "",
        priceLKR,
        priceOnRequest: itemOnRequest,
        quantity: qty,
      };
    });

    const isPriceRequest =
      Boolean(body.isPriceRequest) || normalizedItems.some((i) => i.priceOnRequest);

    const subtotalLKR = isPriceRequest
      ? 0
      : normalizedItems.reduce((sum, i) => sum + i.priceLKR * i.quantity, 0);
    const discountLKR = isPriceRequest ? 0 : Math.max(0, Math.round(Number(body.discountLKR) || 0));
    const computedDeliveryFee = calculateDeliveryFee(
      district,
      deliveryMethod,
      subtotalLKR,
      site.deliveryRates
    );
    const deliveryFeeLKR = isPriceRequest
      ? deliveryMethod === "pickup"
        ? 0
        : computedDeliveryFee
      : body.deliveryFeeLKR !== undefined && deliveryMethod === "delivery"
      ? Math.max(0, Math.round(Number(body.deliveryFeeLKR)))
      : computedDeliveryFee;
    const totalLKR = isPriceRequest ? 0 : Math.max(0, subtotalLKR - discountLKR + deliveryFeeLKR);

    const paymentReceiptUrl = isPriceRequest ? null : body.paymentReceiptUrl?.trim() || null;
    const paymentStatus = isPriceRequest
      ? "awaiting_quote"
      : paymentReceiptUrl
      ? "slip_uploaded"
      : body.paymentStatus === "slip_uploaded"
      ? "slip_uploaded"
      : "pending";
    const initialOrderStatus = isPriceRequest ? "quote_requested" : "pending";

    // Upsert Customer CRM profile by normalized mobile number
    const { customer, isExistingCustomer } = await upsertCustomerProfile({
      name: body.customerName.trim(),
      phone: body.phone.trim(),
      email: body.email?.trim() || null,
      address: body.address?.trim() || district,
      city: body.city?.trim() || district.split(" / ")[0],
      district,
      orderTotalLKR: totalLKR,
      incrementOrderCount: true,
    });

    const [orderCount, invoiceCount] = await Promise.all([
      prisma.order.count(),
      prisma.invoice.count(),
    ]);
    const rand2 = Math.floor(10 + Math.random() * 89);
    const orderNumber = `HH-2026-${1043 + orderCount}-${rand2}`;
    const invoiceNumber = `INV-2026-${1043 + invoiceCount}-${rand2}`;

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          id: `ord-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          orderNumber,
          source: body.source || "storefront",
          customerId: customer?.id ?? null,
          customerName: body.customerName!.trim(),
          phone: body.phone!.trim(),
          email: body.email?.trim() || null,
          address: body.address?.trim() || district,
          city: body.city?.trim() || district.split(" / ")[0],
          district,
          deliveryMethod,
          deliveryDate: body.deliveryDate || null,
          deliveryNotes: body.deliveryNotes || null,
          courier:
            deliveryMethod === "pickup"
              ? "Store Pickup"
              : isNegomboCodArea(district)
              ? "Hands Holding Negombo Fleet"
              : "PromptXpress Courier",
          paymentMethod,
          paymentStatus,
          paymentReceiptUrl,
          isPriceRequest,
          orderStatus: initialOrderStatus,
          subtotalLKR,
          discountLKR,
          promoCode: body.promoCode || null,
          deliveryFeeLKR,
          totalLKR,
          isReadByAdmin: false,
          items: {
            create: normalizedItems,
          },
        },
        include: { items: true, customer: { select: { totalOrders: true } } },
      });

      // Automatically create linked Invoice stamped PAYMENT PENDING / PENDING VERIFICATION
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          orderId: order.id,
          customerId: customer?.id ?? null,
          customerName: order.customerName,
          customerPhone: order.phone,
          customerEmail: order.email,
          customerAddress:
            deliveryMethod === "pickup"
              ? "Negombo Showroom Pickup (156/1 Mirigama Rd)"
              : `${order.address}, ${order.city}`,
          district: order.district,
          deliveryMethod: order.deliveryMethod,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          paymentReceiptUrl: order.paymentReceiptUrl,
          subtotalLKR,
          discountType: "fixed",
          discountValue: discountLKR,
          discountLKR,
          deliveryFeeLKR,
          totalLKR,
          notes: order.deliveryNotes,
          issuedBy: "Online Storefront",
          items: {
            create: normalizedItems.map((i) => ({
              productId: i.productId,
              itemCode: i.itemCode,
              sku: i.sku,
              name: i.name,
              quantity: i.quantity,
              unitPriceLKR: i.priceLKR,
              totalLKR: i.priceLKR * i.quantity,
            })),
          },
        },
        include: { items: true, order: { select: { orderNumber: true } } },
      });

      // Deduct product stock atomically
      for (const item of normalizedItems) {
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (prod) {
          const nextStock = Math.max(0, prod.stock - item.quantity);
          await tx.product.update({
            where: { id: prod.id },
            data: {
              stock: nextStock,
              availability:
                nextStock === 0 ? "pre_order" : nextStock <= 5 ? "low_stock" : "in_stock",
            },
          });
        }
      }

      return { order, invoice };
    });

    const serializedOrder = serializeOrder({
      ...result.order,
      invoice: { id: result.invoice.id, invoiceNumber: result.invoice.invoiceNumber },
    });

    return NextResponse.json(
      {
        order: serializedOrder,
        invoice: serializeInvoice(result.invoice),
        customer: customer ? serializeCustomer(customer) : null,
        isExistingCustomer,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
