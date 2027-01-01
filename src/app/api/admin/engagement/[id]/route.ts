import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getLiveAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { status?: string };
    const status = body.status === "hidden" ? "hidden" : "visible";

    const updated = await prisma.pageComment.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(
      {
        ok: true,
        comment: {
          id: updated.id,
          status: updated.status,
        },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("PATCH /api/admin/engagement/[id] error:", err);
    return NextResponse.json({ error: "Failed to update comment visibility." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getLiveAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    await prisma.pageComment.delete({
      where: { id },
    });

    return NextResponse.json(
      { ok: true, id },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("DELETE /api/admin/engagement/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete comment." }, { status: 500 });
  }
}
