import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeApproval } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await prisma.approvalRequest.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({
      role: session.role,
      approvals: rows.map(serializeApproval),
    });
  } catch (err) {
    console.error("GET /api/admin/approvals error:", err);
    return NextResponse.json({ error: "Failed to load approval requests." }, { status: 500 });
  }
}
