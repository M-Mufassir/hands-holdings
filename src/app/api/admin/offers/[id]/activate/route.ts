import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import { activateOfferCampaignLive } from "@/lib/offer-service";

export async function POST(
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
        actionType: "OFFER_CAMPAIGN_ACTIVATE",
        targetEntity: `Activate Offer: ${existing.name}`,
        summary: `Publish "${existing.title}" LIVE across storefront, popup, hero & offers page`,
        payload: { campaignId: id, name: existing.name, title: existing.title },
        previous: { status: existing.status },
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const result = await activateOfferCampaignLive(id);
    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/admin/offers/[id]/activate error:", err);
    return NextResponse.json({ error: "Failed to activate offer campaign." }, { status: 400 });
  }
}
