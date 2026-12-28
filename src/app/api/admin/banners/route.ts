import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeBanner } from "@/lib/serializers";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ error: "Banner title is required." }, { status: 400 });
    }
    const created = await prisma.promoBanner.create({
      data: {
        id: `ban-${Date.now()}`,
        tag: String(body.tag || "FEATURED"),
        title: String(body.title).trim(),
        subtitle: String(body.subtitle || ""),
        ctaText: String(body.ctaText || "Explore Now"),
        ctaLink: String(body.ctaLink || "/shop"),
        image: String(body.image || "/images/banners/electrical-new-arrivals.webp"),
        active: body.active !== undefined ? Boolean(body.active) : true,
        position: String(body.position || "mid_page"),
      },
    });
    return NextResponse.json({ banner: serializeBanner(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/banners error:", err);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 400 });
  }
}
