import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeInvoice } from "@/lib/serializers";
import { upsertCustomerProfile } from "@/lib/customer-service";

export const dynamic = "force-dynamic";

interface IncomingInvoiceItem {
  productId?: string;
  itemCode?: string;
  sku?: string;
  name: string;
  quantity: number;
  unitPriceLKR: number;
}

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        items: true,
        order: { select: { orderNumber: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ invoices: invoices.map(serializeInvoice) });
  } catch (err) {
    console.error("GET /api/admin/invoices error:", err);
    return NextResponse.json({ error: "Failed to load invoices." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      customerName?: string;
      customerPhone?: string;
      customerEmail?: string;
      customerAddress?: string;
      district?: string;
      deliveryMethod?: string;
      paymentMethod?: string;
      paymentStatus?: string;
      paymentReceiptUrl?: string;
      discountType?: "fixed" | "percent";
      discountValue?: number;
      deliveryFeeLKR?: number;
      notes?: string;
      items?: IncomingInvoiceItem[];
    };

    if (!body.customerName?.trim() || !body.customerPhone?.trim()) {
      return NextResponse.json(
        { error: "Customer name and mobile number are required." },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "At least one product or line item is required on an invoice." },
        { status: 400 }
      );
    }

    const cleanItems = rawItems.map((i) => {
      const qty = Math.max(1, Math.round(Number(i.quantity) || 1));
      const unit = Math.max(0, Math.round(Number(i.unitPriceLKR) || 0));
      return {
        productId: i.productId || null,
        itemCode: (i.itemCode || "").trim(),
        sku: (i.sku || "").trim(),
        name: (i.name || "Item").trim(),
        quantity: qty,
        unitPriceLKR: unit,
        totalLKR: qty * unit,
      };
    });

    const subtotalLKR = cleanItems.reduce((sum, i) => sum + i.totalLKR, 0);
    const discountType = body.discountType === "percent" ? "percent" : "fixed";
    const discountValue = Math.max(0, Number(body.discountValue) || 0);
    const discountLKR =
      discountType === "percent"
        ? Math.min(subtotalLKR, Math.round((subtotalLKR * Math.min(100, discountValue)) / 100))
        : Math.min(subtotalLKR, Math.round(discountValue));
    const deliveryMethod = body.deliveryMethod === "pickup" ? "pickup" : "delivery";
    const deliveryFeeLKR =
      deliveryMethod === "pickup" ? 0 : Math.max(0, Math.round(Number(body.deliveryFeeLKR) || 0));
    const totalLKR = Math.max(0, subtotalLKR - discountLKR + deliveryFeeLKR);

    const { customer, isExistingCustomer } = await upsertCustomerProfile({
      name: body.customerName.trim(),
      phone: body.customerPhone.trim(),
      email: body.customerEmail?.trim() || null,
      address: body.customerAddress?.trim() || "",
      district: body.district || "Negombo / Gampaha",
      orderTotalLKR: totalLKR,
      incrementOrderCount: true,
    });

    const count = await prisma.invoice.count();
    const invoiceNumber = `INV-2026-${1043 + count}-${Math.floor(10 + Math.random() * 89)}`;

    const created = await prisma.invoice.create({
      data: {
        invoiceNumber,
        customerId: customer?.id ?? null,
        customerName: body.customerName.trim(),
        customerPhone: body.customerPhone.trim(),
        customerEmail: body.customerEmail?.trim() || null,
        customerAddress: body.customerAddress?.trim() || "",
        district: body.district || "Negombo / Gampaha",
        deliveryMethod,
        paymentMethod: body.paymentMethod || "BANK_TRANSFER",
        paymentStatus: body.paymentStatus || "pending",
        paymentReceiptUrl: body.paymentReceiptUrl?.trim() || null,
        subtotalLKR,
        discountType,
        discountValue,
        discountLKR,
        deliveryFeeLKR,
        totalLKR,
        notes: body.notes?.trim() || null,
        issuedBy: session.username,
        items: {
          create: cleanItems,
        },
      },
      include: {
        items: true,
        order: { select: { orderNumber: true } },
      },
    });

    return NextResponse.json(
      {
        invoice: serializeInvoice(created),
        isExistingCustomer,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/invoices error:", err);
    return NextResponse.json({ error: "Failed to create invoice." }, { status: 500 });
  }
}
