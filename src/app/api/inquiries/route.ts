import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeInquiry } from "@/lib/serializers";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      companyName?: string;
      contactPerson?: string;
      phone?: string;
      email?: string;
      region?: string;
      serviceType?: string;
      requestType?: string;
      projectLocation?: string;
      floorsOrCapacity?: string;
      details?: string;
    };

    if (!body.contactPerson || !body.phone || !body.details) {
      return NextResponse.json(
        { error: "Contact person, phone number, and details are required." },
        { status: 400 }
      );
    }

    const count = await prisma.serviceInquiry.count();
    const ticketNumber = `ENG-2026-${313 + count}`;

    const created = await prisma.serviceInquiry.create({
      data: {
        id: `inq-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        ticketNumber,
        companyName: (body.companyName || body.contactPerson).trim(),
        contactPerson: body.contactPerson.trim(),
        phone: body.phone.trim(),
        email: (body.email || "not-provided@client.lk").trim(),
        region: body.region || "Sri Lanka",
        serviceType: body.serviceType || "GENERAL_INQUIRY",
        requestType: body.requestType || "CONSULTATION",
        projectLocation: (body.projectLocation || "Sri Lanka").trim(),
        floorsOrCapacity: body.floorsOrCapacity?.trim() || null,
        details: body.details.trim(),
        status: "new",
        isReadByAdmin: false,
      },
    });

    return NextResponse.json({ inquiry: serializeInquiry(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to submit inquiry." },
      { status: 500 }
    );
  }
}
