import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeCustomer } from "@/lib/serializers";
import { normalizePhoneNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    const normQ = normalizePhoneNumber(q);

    const customers = await prisma.customer.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q } },
              { phone: { contains: q } },
              ...(normQ ? [{ normalizedPhone: { contains: normQ } }] : []),
              { email: { contains: q } },
              { city: { contains: q } },
              { district: { contains: q } },
            ],
          }
        : undefined,
      orderBy: [{ lastOrderAt: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ customers: customers.map(serializeCustomer) });
  } catch (err) {
    console.error("GET /api/admin/customers error:", err);
    return NextResponse.json({ error: "Failed to load customers." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const normalizedPhone = normalizePhoneNumber(phone);

    if (!name || !normalizedPhone) {
      return NextResponse.json(
        { error: "Customer name and valid mobile number are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.customer.findUnique({ where: { normalizedPhone } });
    if (existing) {
      const updated = await prisma.customer.update({
        where: { id: existing.id },
        data: {
          name,
          phone,
          email: body.email !== undefined ? String(body.email).trim() || null : existing.email,
          address: body.address !== undefined ? String(body.address).trim() : existing.address,
          city: body.city !== undefined ? String(body.city).trim() : existing.city,
          district: body.district !== undefined ? String(body.district) : existing.district,
          notes: body.notes !== undefined ? String(body.notes).trim() || null : existing.notes,
        },
      });
      return NextResponse.json({ customer: serializeCustomer(updated), existed: true });
    }

    const created = await prisma.customer.create({
      data: {
        name,
        phone,
        normalizedPhone,
        email: body.email ? String(body.email).trim() : null,
        address: String(body.address || "").trim(),
        city: String(body.city || "").trim(),
        district: String(body.district || "Negombo / Gampaha"),
        notes: body.notes ? String(body.notes).trim() : null,
      },
    });

    return NextResponse.json({ customer: serializeCustomer(created), existed: false }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/customers error:", err);
    return NextResponse.json({ error: "Failed to save customer." }, { status: 400 });
  }
}
