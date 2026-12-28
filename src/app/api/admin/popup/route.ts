import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializePopup } from "@/lib/serializers";
import { INITIAL_CHRISTMAS_POPUP } from "@/lib/seed-data";

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const existing = await prisma.offerPopupConfig.findUnique({ where: { id: "default" } });
    const base = existing ? serializePopup(existing) : INITIAL_CHRISTMAS_POPUP;

    const merged = {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : base.enabled,
      showOverlayText:
        body.showOverlayText !== undefined ? Boolean(body.showOverlayText) : base.showOverlayText,
      badgeText: body.badgeText !== undefined ? String(body.badgeText) : base.badgeText,
      title: body.title !== undefined ? String(body.title) : base.title,
      highlightText:
        body.highlightText !== undefined ? String(body.highlightText) : base.highlightText,
      subtitle: body.subtitle !== undefined ? String(body.subtitle) : base.subtitle,
      ctaText: body.ctaText !== undefined ? String(body.ctaText) : base.ctaText,
      ctaLink: body.ctaLink !== undefined ? String(body.ctaLink) : base.ctaLink,
      endDate: body.endDate !== undefined ? String(body.endDate) : base.endDate,
      showCountdown:
        body.showCountdown !== undefined ? Boolean(body.showCountdown) : base.showCountdown,
      bannerImage: body.bannerImage !== undefined ? String(body.bannerImage) : base.bannerImage,
    };

    const saved = await prisma.offerPopupConfig.upsert({
      where: { id: "default" },
      update: merged,
      create: { id: "default", ...merged },
    });

    return NextResponse.json({ christmasPopup: serializePopup(saved) });
  } catch (err) {
    console.error("PUT /api/admin/popup error:", err);
    return NextResponse.json({ error: "Failed to save offer banner config." }, { status: 400 });
  }
}
