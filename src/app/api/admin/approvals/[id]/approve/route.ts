import { NextRequest, NextResponse } from "next/server";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { applyApprovalRequest } from "@/lib/approvals";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSuperAdmin(session)) {
    return NextResponse.json(
      { error: "Forbidden — Only a Super Admin can approve pending changes." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const reviewNote = typeof body.reviewNote === "string" ? body.reviewNote : undefined;

    const result = await applyApprovalRequest(id, session.username, reviewNote);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("POST /api/admin/approvals/[id]/approve error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to approve request." },
      { status: 400 }
    );
  }
}
