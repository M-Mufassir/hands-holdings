import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeOrder } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    const data: Record<string, unknown> = { isReadByAdmin: true };
    if (body.orderStatus !== undefined) data.orderStatus = String(body.orderStatus);
    if (body.paymentStatus !== undefined) data.paymentStatus = String(body.paymentStatus);
    if (body.courier !== undefined) data.courier = body.courier || null;
    if (body.trackingNumber !== undefined) data.trackingNumber = body.trackingNumber || null;
    if (body.deliveryDate !== undefined) data.deliveryDate = body.deliveryDate || null;
    if (body.deliveryNotes !== undefined) data.deliveryNotes = body.deliveryNotes || null;
    if (body.isReadByAdmin !== undefined) data.isReadByAdmin = Boolean(body.isReadByAdmin);

    const updated = await prisma.order.update({
      where: { id },
      data,
      include: { items: true },
    });

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to update order." }, { status: 400 });
  }
}
