import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeReview } from "@/lib/serializers";

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rows = await prisma.customerReview.findMany({
      orderBy: [{ createdAt: "desc" }],
    });
    return NextResponse.json({ reviews: rows.map(serializeReview) });
  } catch (err) {
    console.error("GET /api/admin/reviews error:", err);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const authorName = String(body.authorName || "").trim();
    const comment = String(body.comment || "").trim();
    if (!authorName || !comment) {
      return NextResponse.json({ error: "Reviewer name and comment are required." }, { status: 400 });
    }

    const created = await prisma.customerReview.create({
      data: {
        authorName,
        authorRole: String(body.authorRole || "Google Maps Reviewer").trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5))),
        comment,
        source: body.source === "google" ? "google" : "website",
        status:
          body.status === "pending" || body.status === "rejected" ? body.status : "approved",
        featured: body.featured !== undefined ? Boolean(body.featured) : true,
        reviewedBy: session.username,
      },
    });

    const allRows = await prisma.customerReview.findMany({
      orderBy: [{ createdAt: "desc" }],
    });

    return NextResponse.json(
      { review: serializeReview(created), reviews: allRows.map(serializeReview) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/reviews error:", err);
    return NextResponse.json({ error: "Failed to add review." }, { status: 400 });
  }
}
