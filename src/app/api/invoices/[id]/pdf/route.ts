import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeInvoice, serializeSiteSettings } from "@/lib/serializers";
import { generateInvoicePdfBuffer } from "@/lib/invoice-pdf";
import { INITIAL_SITE_CONTENT } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const invoiceRow = await prisma.invoice.findFirst({
      where: {
        OR: [{ id }, { invoiceNumber: id }, { orderId: id }],
      },
      include: {
        items: true,
        order: { select: { orderNumber: true } },
      },
    });

    if (!invoiceRow) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    const settingsRow = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const site = settingsRow ? serializeSiteSettings(settingsRow) : INITIAL_SITE_CONTENT;
    const invoice = serializeInvoice(invoiceRow);
    const pdfBuffer = await generateInvoicePdfBuffer(invoice, site);

    const forceDownload = req.nextUrl.searchParams.get("download") === "1";
    const statusSuffix =
      invoice.paymentStatus === "paid"
        ? "PAID"
        : invoice.paymentStatus === "slip_uploaded"
        ? "PENDING-VERIFICATION"
        : "PAYMENT-PENDING";
    const fileName = `Hands-Holding-${invoice.invoiceNumber}-${statusSuffix}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${forceDownload ? "attachment" : "inline"}; filename="${fileName}"`,
        "Content-Length": String(pdfBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("GET /api/invoices/[id]/pdf error:", err);
    return NextResponse.json({ error: "Failed to generate PDF invoice." }, { status: 500 });
  }
}
