import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import {
  createOfferCampaignLive,
  ensureInitialOfferCampaign,
  OfferCampaignInput,
} from "@/lib/offer-service";
import { serializeOfferCampaign } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureInitialOfferCampaign();
    const campaigns = await prisma.offerCampaign.findMany({
      orderBy: [{ lastUsedAt: "desc" }, { updatedAt: "desc" }],
    });
    return NextResponse.json({
      offerCampaigns: campaigns.map(serializeOfferCampaign),
    });
  } catch (err) {
    console.error("GET /api/admin/offers error:", err);
    return NextResponse.json({ error: "Failed to load offer campaigns." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as OfferCampaignInput;
    const title = String(body.title || body.name || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Offer campaign title is required." }, { status: 400 });
    }

    const payload: OfferCampaignInput = {
      name: String(body.name || title).trim(),
      status: body.status === "active" || body.status === "draft" ? body.status : "paused",
      showOverlayText: body.showOverlayText !== undefined ? Boolean(body.showOverlayText) : true,
      badgeText: String(body.badgeText || "LIMITED-TIME SPECIAL OFFERS"),
      title,
      highlightText: String(body.highlightText || ""),
      subtitle: String(body.subtitle || ""),
      ctaText: String(body.ctaText || "Explore Special Offers"),
      ctaLink: String(body.ctaLink || "/offers"),
      endDate: String(body.endDate || ""),
      showCountdown: body.showCountdown !== undefined ? Boolean(body.showCountdown) : true,
      bannerImage: String(body.bannerImage || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp"),
      productIds: Array.isArray(body.productIds) ? body.productIds.map(String) : [],
    };

    if (!isSuperAdmin(session)) {
      const approval = await createApprovalRequest({
        actionType: "OFFER_CAMPAIGN_CREATE",
        targetEntity: `New Offer Campaign: ${payload.name}`,
        summary: `Create ${payload.status === "active" ? "& publish LIVE" : "paused/draft"} offer "${
          payload.title
        }" (${payload.productIds?.length || 0} products)`,
        payload: payload as unknown as Record<string, unknown>,
        previous: null,
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const result = await createOfferCampaignLive(payload);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/offers error:", err);
    return NextResponse.json({ error: "Failed to create offer campaign." }, { status: 400 });
  }
}
