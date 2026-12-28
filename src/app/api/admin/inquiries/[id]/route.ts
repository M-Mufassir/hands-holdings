import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeInquiry } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    const data: Record<string, unknown> = { isReadByAdmin: true };
    if (body.status !== undefined) data.status = String(body.status);
    if (body.assignedTeam !== undefined) data.assignedTeam = body.assignedTeam || null;
    if (body.adminNotes !== undefined) data.adminNotes = body.adminNotes || null;
    if (body.isReadByAdmin !== undefined) data.isReadByAdmin = Boolean(body.isReadByAdmin);

    const updated = await prisma.serviceInquiry.update({
      where: { id },
      data,
    });

    return NextResponse.json({ inquiry: serializeInquiry(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/inquiries/[id] error:", err);
    return NextResponse.json({ error: "Failed to update service inquiry." }, { status: 400 });
  }
}
