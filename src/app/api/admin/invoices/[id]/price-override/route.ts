import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import { recalculateCustomerMetrics } from "@/lib/customer-service";
import { serializeInvoice } from "@/lib/serializers";
import { formatLKR } from "@/lib/utils";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id: invoiceId } = await context.params;
    const body = (await req.json()) as {
      itemId?: string;
      itemCode?: string;
      itemName?: string;
      requestedPriceLKR?: number;
      reason?: string;
    };

    const requestedPriceLKR = Math.max(0, Math.round(Number(body.requestedPriceLKR)));
    if (Number.isNaN(requestedPriceLKR) || requestedPriceLKR < 0) {
      return NextResponse.json({ error: "Valid requested price is required." }, { status: 400 });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { items: true },
    });
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    const targetItem =
      (body.itemId ? invoice.items.find((it) => it.id === body.itemId) : undefined) ||
      (body.itemCode ? invoice.items.find((it) => it.itemCode === body.itemCode) : undefined);

    if (!targetItem) {
      return NextResponse.json(
        { error: "Save the invoice first so this product row exists before overriding its price." },
        { status: 404 }
      );
    }

    const catalogProd = targetItem.productId
      ? await prisma.product.findUnique({
          where: { id: targetItem.productId },
          select: { priceLKR: true },
        })
      : null;

    const actualPriceLKR =
      targetItem.originalPriceLKR ?? catalogProd?.priceLKR ?? targetItem.unitPriceLKR;

    if (requestedPriceLKR === targetItem.unitPriceLKR) {
      return NextResponse.json(
        { error: "Requested price matches the current price." },
        { status: 400 }
      );
    }

    // ADMIN role MUST get Super Admin approval for product price overrides
    if (!isSuperAdmin(session)) {
      const reason = String(body.reason || "").trim();
      if (reason.length < 3) {
        return NextResponse.json(
          { error: "Please provide a reason for requesting a price override." },
          { status: 400 }
        );
      }

      const approval = await createApprovalRequest({
        actionType: "INVOICE_PRICE_OVERRIDE",
        targetEntity: `Invoice ${invoice.invoiceNumber} — [${targetItem.itemCode || targetItem.sku}] ${targetItem.name}`,
        summary: `Price Override: ${formatLKR(actualPriceLKR)} → ${formatLKR(
          requestedPriceLKR
        )} (Qty ${targetItem.quantity}) • Reason: ${reason}`,
        payload: {
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          customerName: invoice.customerName,
          itemId: targetItem.id,
          itemCode: targetItem.itemCode,
          itemName: targetItem.name,
          quantity: targetItem.quantity,
          actualPriceLKR,
          currentPriceLKR: targetItem.unitPriceLKR,
          requestedPriceLKR,
          reason,
        },
        previous: {
          unitPriceLKR: targetItem.unitPriceLKR,
          originalPriceLKR: targetItem.originalPriceLKR,
          invoiceTotalLKR: invoice.totalLKR,
        },
        requestedBy: session.username,
      });

      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    // SUPER_ADMIN applies price override immediately with strikethrough originalPriceLKR
    const updatedInvoice = await prisma.$transaction(async (tx) => {
      await tx.invoiceItem.update({
        where: { id: targetItem.id },
        data: {
          originalPriceLKR: actualPriceLKR !== requestedPriceLKR ? actualPriceLKR : null,
          unitPriceLKR: requestedPriceLKR,
          totalLKR: targetItem.quantity * requestedPriceLKR,
        },
      });

      const freshItems = await tx.invoiceItem.findMany({ where: { invoiceId } });
      const subtotalLKR = freshItems.reduce((sum, i) => sum + i.totalLKR, 0);
      const discountLKR =
        invoice.discountType === "percent"
          ? Math.min(
              subtotalLKR,
              Math.round((subtotalLKR * Math.min(100, invoice.discountValue)) / 100)
            )
          : Math.min(subtotalLKR, Math.round(invoice.discountValue));
      const totalLKR = Math.max(0, subtotalLKR - discountLKR + invoice.deliveryFeeLKR);

      const inv = await tx.invoice.update({
        where: { id: invoiceId },
        data: { subtotalLKR, discountLKR, totalLKR },
        include: { items: true, order: { select: { orderNumber: true } } },
      });

      if (inv.orderId) {
        await tx.order.update({
          where: { id: inv.orderId },
          data: { subtotalLKR, discountLKR, totalLKR },
        });
      }
      return inv;
    });

    if (updatedInvoice.customerId) {
      await recalculateCustomerMetrics(updatedInvoice.customerId);
    }

    return NextResponse.json({ invoice: serializeInvoice(updatedInvoice) });
  } catch (err) {
    console.error("POST /api/admin/invoices/[id]/price-override error:", err);
    return NextResponse.json({ error: "Failed to process price override." }, { status: 500 });
  }
}
