import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.approvalRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Approval request not found." }, { status: 404 });
    }
    if (!isSuperAdmin(session) && existing.requestedBy !== session.username) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (!isSuperAdmin(session) && existing.status !== "pending") {
      return NextResponse.json(
        { error: "Only pending requests can be withdrawn." },
        { status: 400 }
      );
    }

    await prisma.approvalRequest.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/approvals/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete request." }, { status: 400 });
  }
}
