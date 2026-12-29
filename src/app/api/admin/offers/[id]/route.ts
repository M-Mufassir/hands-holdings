import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import {
  deleteOfferCampaignLive,
  OfferCampaignInput,
  updateOfferCampaignLive,
} from "@/lib/offer-service";
import { serializeOfferCampaign } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const existing = await prisma.offerCampaign.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Offer campaign not found." }, { status: 404 });
    }

    const body = (await req.json()) as OfferCampaignInput;
    const patch: OfferCampaignInput = {};
    if (body.name !== undefined) patch.name = String(body.name);
    if (body.status !== undefined) patch.status = body.status;
    if (body.showOverlayText !== undefined) patch.showOverlayText = Boolean(body.showOverlayText);
    if (body.badgeText !== undefined) patch.badgeText = String(body.badgeText);
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.highlightText !== undefined) patch.highlightText = String(body.highlightText);
    if (body.subtitle !== undefined) patch.subtitle = String(body.subtitle);
    if (body.ctaText !== undefined) patch.ctaText = String(body.ctaText);
    if (body.ctaLink !== undefined) patch.ctaLink = String(body.ctaLink);
    if (body.endDate !== undefined) patch.endDate = String(body.endDate);
    if (body.showCountdown !== undefined) patch.showCountdown = Boolean(body.showCountdown);
    if (body.bannerImage !== undefined) patch.bannerImage = String(body.bannerImage);
    if (Array.isArray(body.productIds)) patch.productIds = body.productIds.map(String);

    if (!isSuperAdmin(session)) {
      const prev = serializeOfferCampaign(existing);
      const approval = await createApprovalRequest({
        actionType: "OFFER_CAMPAIGN_UPDATE",
        targetEntity: `Offer Campaign: ${patch.name || existing.name}`,
        summary: `Update offer campaign "${patch.title || existing.title}" (${
          patch.productIds ? `${patch.productIds.length} products` : "banner & copy"
        })`,
        payload: { campaignId: id, patch } as unknown as Record<string, unknown>,
        previous: prev as unknown as Record<string, unknown>,
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const result = await updateOfferCampaignLive(id, patch);
    return NextResponse.json(result);
  } catch (err) {
    console.error("PATCH /api/admin/offers/[id] error:", err);
    return NextResponse.json({ error: "Failed to update offer campaign." }, { status: 400 });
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
    const existing = await prisma.offerCampaign.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Offer campaign not found." }, { status: 404 });
    }

    if (!isSuperAdmin(session)) {
      const approval = await createApprovalRequest({
        actionType: "OFFER_CAMPAIGN_DELETE",
        targetEntity: `Delete Offer Campaign: ${existing.name}`,
        summary: `Permanently delete offer campaign "${existing.title}" (${existing.status})`,
        payload: { campaignId: id, name: existing.name, title: existing.title },
        previous: serializeOfferCampaign(existing) as unknown as Record<string, unknown>,
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const result = await deleteOfferCampaignLive(id);
    return NextResponse.json(result);
  } catch (err) {
    console.error("DELETE /api/admin/offers/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete offer campaign." }, { status: 400 });
  }
}
