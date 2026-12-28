import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeOrder } from "@/lib/serializers";

interface IncomingOrderItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  priceLKR: number;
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

    const count = await prisma.order.count();
    const orderNumber = `HH-2026-${1043 + count}-${Math.floor(10 + Math.random() * 89)}`;
    const deliveryMethod = body.deliveryMethod === "pickup" ? "pickup" : "delivery";
    const district = body.district || "Negombo / Gampaha";
    const paymentMethod = body.paymentMethod || "COD";

    const created = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          id: `ord-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          orderNumber,
          source: body.source || "storefront",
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
              : district.toLowerCase().includes("negombo")
              ? "Hands Holding Fleet"
              : "PromptXpress",
          paymentMethod,
          paymentStatus:
            body.paymentStatus || (paymentMethod === "CARD" ? "paid" : "pending"),
          orderStatus: "pending",
          subtotalLKR: Math.max(0, Math.round(Number(body.subtotalLKR) || 0)),
          discountLKR: Math.max(0, Math.round(Number(body.discountLKR) || 0)),
          promoCode: body.promoCode || null,
          deliveryFeeLKR: Math.max(0, Math.round(Number(body.deliveryFeeLKR) || 0)),
          totalLKR: Math.max(0, Math.round(Number(body.totalLKR) || 0)),
          isReadByAdmin: false,
          items: {
            create: body.items!.map((item) => ({
              productId: item.productId,
              sku: item.sku,
              name: item.name,
              image: item.image,
              priceLKR: Math.round(Number(item.priceLKR) || 0),
              quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
            })),
          },
        },
        include: { items: true },
      });

      // Deduct product stock atomically
      for (const item of body.items!) {
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (prod) {
          const nextStock = Math.max(0, prod.stock - Math.max(1, item.quantity));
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

      return order;
    });

    return NextResponse.json({ order: serializeOrder(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
