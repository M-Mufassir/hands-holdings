import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { serializeApproval } from "@/lib/serializers";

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
      { error: "Forbidden — Only a Super Admin can reject pending changes." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const reviewNote =
      typeof body.reviewNote === "string" && body.reviewNote.trim()
        ? body.reviewNote.trim()
        : "Rejected by Super Admin.";

    const existing = await prisma.approvalRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Approval request not found." }, { status: 404 });
    }
    if (existing.status !== "pending") {
      return NextResponse.json(
        { error: `Request is already ${existing.status}.` },
        { status: 400 }
      );
    }

    const updated = await prisma.approvalRequest.update({
      where: { id },
      data: {
        status: "rejected",
        reviewedBy: session.username,
        reviewNote,
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({ ok: true, approval: serializeApproval(updated) });
  } catch (err) {
    console.error("POST /api/admin/approvals/[id]/reject error:", err);
    return NextResponse.json({ error: "Failed to reject request." }, { status: 400 });
  }
}
