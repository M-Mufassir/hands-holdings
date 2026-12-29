import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import { serializeBanner } from "@/lib/serializers";

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ error: "Banner title is required." }, { status: 400 });
    }

    const bannerData = {
      tag: String(body.tag || "FEATURED"),
      title: String(body.title).trim(),
      subtitle: String(body.subtitle || ""),
      ctaText: String(body.ctaText || "Explore Now"),
      ctaLink: String(body.ctaLink || "/shop"),
      image: String(body.image || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/electrical-new-arrivals.webp"),
      active: body.active !== undefined ? Boolean(body.active) : true,
      position: String(body.position || "mid_page"),
    };

    if (!isSuperAdmin(session)) {
      const approval = await createApprovalRequest({
        actionType: "PROMO_BANNER_CREATE",
        targetEntity: `New Promo Banner: ${bannerData.title}`,
        summary: `Publish new promotional banner "${bannerData.title}" (${bannerData.tag})`,
        payload: bannerData,
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const created = await prisma.promoBanner.create({
      data: {
        id: `ban-${Date.now()}`,
        ...bannerData,
      },
    });
    return NextResponse.json({ banner: serializeBanner(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/banners error:", err);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 400 });
  }
}
