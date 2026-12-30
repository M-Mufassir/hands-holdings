import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeReview } from "@/lib/serializers";
import { INITIAL_REVIEWS } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.customerReview.findMany({
      where: { status: "approved" },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    const reviews = rows.length > 0 ? rows.map(serializeReview) : INITIAL_REVIEWS;
    return NextResponse.json({ reviews });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json({ reviews: INITIAL_REVIEWS });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const authorName = String(body.authorName || "").trim();
    const authorRole = String(body.authorRole || "").trim() || "Verified Customer";
    const comment = String(body.comment || "").trim();
    const ratingNum = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

    if (authorName.length < 2 || authorName.length > 80) {
      return NextResponse.json(
        { error: "Please enter your name (2 to 80 characters)." },
        { status: 400 }
      );
    }
    if (comment.length < 10 || comment.length > 800) {
      return NextResponse.json(
        { error: "Please write a short review (at least 10 characters)." },
        { status: 400 }
      );
    }

    const created = await prisma.customerReview.create({
      data: {
        authorName,
        authorRole: authorRole.slice(0, 80),
        rating: ratingNum,
        comment,
        source: "website",
        status: "pending", // Always requires Admin approval before appearing publicly
        featured: false,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        pendingApproval: true,
        review: serializeReview(created),
        message: "Thank you! Your review has been submitted and will appear once approved by our team.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Could not submit your review. Please try again." }, { status: 400 });
  }
}
