import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { serializeInvoice } from "@/lib/serializers";
import { upsertCustomerProfile } from "@/lib/customer-service";

export const dynamic = "force-dynamic";

interface IncomingInvoiceItem {
  productId?: string;
  itemCode?: string;
  sku?: string;
  name: string;
  quantity: number;
  originalPriceLKR?: number;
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

    // Fetch authoritative catalog details — allow hand-entered prices on unpriced / priceOnRequest items
    const productIds = rawItems.map((i) => i.productId).filter(Boolean) as string[];
    const dbProducts = productIds.length
      ? await prisma.product.findMany({
          where: { id: { in: productIds } },
          select: {
            id: true,
            priceLKR: true,
            priceOnRequest: true,
            stock: true,
            itemCode: true,
            sku: true,
            name: true,
          },
        })
      : [];
    const prodMap = new Map(dbProducts.map((p) => [p.id, p]));
    const superAdmin = isSuperAdmin(session);

    const cleanItems = rawItems.map((i) => {
      const qty = Math.max(1, Math.round(Number(i.quantity) || 1));
      const catProd = i.productId ? prodMap.get(i.productId) : undefined;
      const requestedUnit = Math.max(0, Math.round(Number(i.unitPriceLKR) || 0));

      let unit = requestedUnit;
      let originalPriceLKR: number | null = null;

      if (catProd) {
        const handPricingAllowed = Boolean(catProd.priceOnRequest) || catProd.priceLKR <= 0;
        if (handPricingAllowed) {
          // Product has no fixed published price -> allow Admin & Super Admin to enter price by hand
          unit = requestedUnit;
          originalPriceLKR = null;
        } else if (!superAdmin) {
          // Fixed catalog product price remains protected for regular Admin
          unit = catProd.priceLKR;
        } else if (requestedUnit !== catProd.priceLKR) {
          // Super Admin override preserves actual price for strikethrough display
          originalPriceLKR = catProd.priceLKR;
          unit = requestedUnit;
        }
      } else if (i.originalPriceLKR && i.originalPriceLKR !== unit) {
        originalPriceLKR = Math.round(Number(i.originalPriceLKR));
      }

      return {
        productId: i.productId || null,
        itemCode: (i.itemCode || catProd?.itemCode || "").trim(),
        sku: (i.sku || catProd?.sku || "").trim(),
        name: (i.name || catProd?.name || "Item").trim(),
        quantity: qty,
        originalPriceLKR,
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

    const cleanCustomerName = body.customerName.trim();
    const cleanCustomerPhone = body.customerPhone.trim();

    const { customer, isExistingCustomer } = await upsertCustomerProfile({
      name: cleanCustomerName,
      phone: cleanCustomerPhone,
      email: body.customerEmail?.trim() || null,
      address: body.customerAddress?.trim() || "",
      district: body.district || "Negombo / Gampaha",
      orderTotalLKR: totalLKR,
      incrementOrderCount: true,
    });

    const count = await prisma.invoice.count();
    const invoiceNumber = `INV-2027-${1043 + count}-${Math.floor(10 + Math.random() * 89)}`;

    const created = await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.create({
        data: {
          invoiceNumber,
          customerId: customer?.id ?? null,
          customerName: cleanCustomerName,
          customerPhone: cleanCustomerPhone,
          customerEmail: body.customerEmail?.trim() || null,
          customerAddress: body.customerAddress?.trim() || "",
          district: body.district || "Negombo / Gampaha",
          deliveryMethod,
          paymentMethod: body.paymentMethod || "COD",
          paymentStatus: body.paymentStatus === "paid" ? "paid" : "pending",
          paymentReceiptUrl: null,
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

      // Deduct inventory stock for linked catalog products on new POS bills (clamped safely at 0)
      for (const item of cleanItems) {
        if (!item.productId) continue;
        const catProd = prodMap.get(item.productId);
        if (!catProd) continue;
        const nextStock = Math.max(0, (catProd.stock || 0) - item.quantity);
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: nextStock },
        });
      }

      return inv;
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
