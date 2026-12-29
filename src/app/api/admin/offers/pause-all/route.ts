import { NextResponse } from "next/server";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import { pauseOfferCampaignLive } from "@/lib/offer-service";

export async function POST() {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    if (!isSuperAdmin(session)) {
      const approval = await createApprovalRequest({
        actionType: "OFFER_CAMPAIGN_PAUSE",
        targetEntity: "Hold / Pause All Storefront Offers",
        summary: "Pause active offer campaign and hide all offers across storefront, popup & catalog",
        payload: { pauseAll: true },
        previous: null,
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const result = await pauseOfferCampaignLive();
    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/admin/offers/pause-all error:", err);
    return NextResponse.json({ error: "Failed to pause active offers." }, { status: 400 });
  }
}
