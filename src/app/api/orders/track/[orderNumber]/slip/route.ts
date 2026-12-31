import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isNegomboCodArea } from "@/lib/utils";

/**
 * POST /api/orders/track/[orderNumber]/slip
 * Allows customers on /quote/[orderNumber] to proceed after receiving their Admin price quote:
 * - Upload Bank / Mobile Transfer Receipt (sets paymentStatus = "slip_uploaded")
 * - OR confirm Negombo Cash on Delivery (sets paymentMethod = "COD", orderStatus = "confirmed")
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const cleanRef = decodeURIComponent(orderNumber || "").trim();
    const body = (await req.json()) as {
      action?: "upload_slip" | "confirm_cod";
      paymentReceiptUrl?: string;
      bankRef?: string;
      deliveryNotes?: string;
    };

    const order = await prisma.order.findFirst({
      where: { orderNumber: cleanRef },
      include: { invoice: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Quote reference not found." }, { status: 404 });
    }

    if (order.paymentStatus === "awaiting_quote" || order.orderStatus === "quote_requested") {
      return NextResponse.json(
        {
          error:
            "Your price quote is still being finalized by Hands Holding. Please wait until confirmed pricing appears.",
        },
        { status: 400 }
      );
    }

    if (order.paymentStatus === "paid") {
      return NextResponse.json(
        { error: "This order is already marked as PAID." },
        { status: 400 }
      );
    }

    const action = body.action === "confirm_cod" ? "confirm_cod" : "upload_slip";

    if (action === "confirm_cod") {
      const codAllowed = order.deliveryMethod === "pickup" || isNegomboCodArea(order.district);
      if (!codAllowed) {
        return NextResponse.json(
          {
            error:
              "Cash on Delivery (COD) is available only in the Negombo area or Showroom Pickup. Please upload a Bank / Mobile Transfer slip instead.",
          },
          { status: 400 }
        );
      }

      const nextNotes = [order.deliveryNotes, body.deliveryNotes?.trim()]
        .filter(Boolean)
        .join(" | ") || null;

      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentMethod: "COD",
            paymentStatus: "pending",
            orderStatus: "confirmed",
            deliveryNotes: nextNotes,
            isReadByAdmin: false,
          },
        });
        if (order.invoice) {
          await tx.invoice.update({
            where: { id: order.invoice.id },
            data: {
              paymentMethod: "COD",
              paymentStatus: "pending",
            },
          });
        }
      });

      return NextResponse.json({ ok: true, mode: "cod_confirmed" });
    }

    // Bank / Mobile Transfer slip submission
    const receiptUrl = (body.paymentReceiptUrl || "").trim();
    const bankRef = (body.bankRef || "").trim();
    if (!receiptUrl) {
      return NextResponse.json(
        { error: "Please attach your Bank / Mobile Transfer receipt image or PDF." },
        { status: 400 }
      );
    }

    const nextNotes =
      [
        order.deliveryNotes,
        bankRef ? `Bank/Mobile Ref: ${bankRef}` : "",
        body.deliveryNotes?.trim() || "",
      ]
        .filter(Boolean)
        .join(" | ") || null;

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentMethod: "BANK_TRANSFER",
          paymentStatus: "slip_uploaded",
          paymentReceiptUrl: receiptUrl,
          orderStatus: order.orderStatus === "quote_sent" ? "confirmed" : order.orderStatus,
          deliveryNotes: nextNotes,
          isReadByAdmin: false,
        },
      });

      if (order.invoice) {
        await tx.invoice.update({
          where: { id: order.invoice.id },
          data: {
            paymentMethod: "BANK_TRANSFER",
            paymentStatus: "slip_uploaded",
            paymentReceiptUrl: receiptUrl,
          },
        });
      }
    });

    return NextResponse.json({ ok: true, mode: "slip_uploaded", paymentReceiptUrl: receiptUrl });
  } catch (err) {
    console.error("POST /api/orders/track/[orderNumber]/slip error:", err);
    return NextResponse.json({ error: "Failed to submit payment confirmation." }, { status: 400 });
  }
}
