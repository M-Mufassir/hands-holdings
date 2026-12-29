import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeCustomer, serializeInvoice, serializeOrder } from "@/lib/serializers";
import { normalizePhoneNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      orders: {
        include: { items: true, invoice: { select: { id: true, invoiceNumber: true } } },
        orderBy: { createdAt: "desc" },
      },
      invoices: {
        include: { items: true, order: { select: { orderNumber: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!customer) return NextResponse.json({ error: "Customer not found." }, { status: 404 });

  return NextResponse.json({
    customer: serializeCustomer(customer),
    orders: customer.orders.map(serializeOrder),
    invoices: customer.invoices.map(serializeInvoice),
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.phone !== undefined) {
      const phone = String(body.phone).trim();
      const norm = normalizePhoneNumber(phone);
      if (!norm) return NextResponse.json({ error: "Invalid phone number." }, { status: 400 });
      data.phone = phone;
      data.normalizedPhone = norm;
    }
    if (body.email !== undefined) data.email = String(body.email).trim() || null;
    if (body.address !== undefined) data.address = String(body.address).trim();
    if (body.city !== undefined) data.city = String(body.city).trim();
    if (body.district !== undefined) data.district = String(body.district);
    if (body.notes !== undefined) data.notes = String(body.notes).trim() || null;

    const updated = await prisma.customer.update({ where: { id }, data });
    return NextResponse.json({ customer: serializeCustomer(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/customers/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update customer (phone may already exist)." },
      { status: 400 }
    );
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
    await prisma.customer.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/customers/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete customer." }, { status: 400 });
  }
}
