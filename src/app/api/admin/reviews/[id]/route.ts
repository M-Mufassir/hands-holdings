import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeReview } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.customerReview.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const updated = await prisma.customerReview.update({
      where: { id },
      data: {
        authorName:
          body.authorName !== undefined ? String(body.authorName).trim() : existing.authorName,
        authorRole:
          body.authorRole !== undefined ? String(body.authorRole).trim() : existing.authorRole,
        rating:
          body.rating !== undefined
            ? Math.min(5, Math.max(1, Math.round(Number(body.rating) || existing.rating)))
            : existing.rating,
        comment: body.comment !== undefined ? String(body.comment).trim() : existing.comment,
        source:
          body.source === "google" || body.source === "website" ? body.source : existing.source,
        status:
          body.status === "approved" || body.status === "pending" || body.status === "rejected"
            ? body.status
            : existing.status,
        featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
        reviewedBy: session.username,
      },
    });

    const allRows = await prisma.customerReview.findMany({
      orderBy: [{ createdAt: "desc" }],
    });

    return NextResponse.json({
      review: serializeReview(updated),
      reviews: allRows.map(serializeReview),
    });
  } catch (err) {
    console.error("PATCH /api/admin/reviews/[id] error:", err);
    return NextResponse.json({ error: "Failed to update review." }, { status: 400 });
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
    await prisma.customerReview.delete({ where: { id } });
    const allRows = await prisma.customerReview.findMany({
      orderBy: [{ createdAt: "desc" }],
    });
    return NextResponse.json({ ok: true, reviews: allRows.map(serializeReview) });
  } catch (err) {
    console.error("DELETE /api/admin/reviews/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete review." }, { status: 400 });
  }
}
