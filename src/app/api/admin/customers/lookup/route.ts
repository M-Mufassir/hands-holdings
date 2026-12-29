import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeCustomer, serializeInvoice, serializeOrder } from "@/lib/serializers";
import { normalizePhoneNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rawPhone = (req.nextUrl.searchParams.get("phone") || "").trim();
    const normalizedPhone = normalizePhoneNumber(rawPhone);
    if (!normalizedPhone || normalizedPhone.length < 7) {
      return NextResponse.json({ exists: false, customer: null, orders: [], invoices: [] });
    }

    const customer = await prisma.customer.findUnique({
      where: { normalizedPhone },
      include: {
        orders: {
          include: { items: true, invoice: { select: { id: true, invoiceNumber: true } } },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        invoices: {
          include: { items: true, order: { select: { orderNumber: true } } },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!customer) {
      return NextResponse.json({
        exists: false,
        normalizedPhone,
        customer: null,
        orders: [],
        invoices: [],
      });
    }

    return NextResponse.json({
      exists: true,
      normalizedPhone,
      customer: serializeCustomer(customer),
      orders: customer.orders.map(serializeOrder),
      invoices: customer.invoices.map(serializeInvoice),
    });
  } catch (err) {
    console.error("GET /api/admin/customers/lookup error:", err);
    return NextResponse.json({ error: "Lookup failed." }, { status: 500 });
  }
}
