import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import { deleteStoredMedia } from "@/lib/media-storage";
import { isMediaUrlReferencedElsewhere } from "@/lib/media-library";
import { serializeBanner } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    if (!isSuperAdmin(session)) {
      const existing = await prisma.promoBanner.findUnique({ where: { id } });
      const approval = await createApprovalRequest({
        actionType: "PROMO_BANNER_UPDATE",
        targetEntity: `Promo Banner: ${existing?.title || id}`,
        summary: `Update banner "${existing?.title || id}" (${
          body.active !== undefined ? (body.active ? "Set Active" : "Hide Banner") : "Edit Content"
        })`,
        payload: { bannerId: id, patch: body },
        previous: existing ? (serializeBanner(existing) as unknown as Record<string, unknown>) : null,
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const updated = await prisma.promoBanner.update({
      where: { id },
      data: {
        ...(body.tag !== undefined ? { tag: String(body.tag) } : {}),
        ...(body.title !== undefined ? { title: String(body.title) } : {}),
        ...(body.subtitle !== undefined ? { subtitle: String(body.subtitle) } : {}),
        ...(body.ctaText !== undefined ? { ctaText: String(body.ctaText) } : {}),
        ...(body.ctaLink !== undefined ? { ctaLink: String(body.ctaLink) } : {}),
        ...(body.image !== undefined ? { image: String(body.image) } : {}),
        ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
      },
    });
    return NextResponse.json({ banner: serializeBanner(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/banners/[id] error:", err);
    return NextResponse.json({ error: "Failed to update banner." }, { status: 400 });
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

    if (!isSuperAdmin(session)) {
      const existing = await prisma.promoBanner.findUnique({ where: { id } });
      const approval = await createApprovalRequest({
        actionType: "PROMO_BANNER_DELETE",
        targetEntity: `Delete Promo Banner: ${existing?.title || id}`,
        summary: `Request removal of promotional banner "${existing?.title || id}"`,
        payload: { bannerId: id },
        previous: existing ? (serializeBanner(existing) as unknown as Record<string, unknown>) : null,
        requestedBy: session.username,
      });
      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const existing = await prisma.promoBanner.findUnique({ where: { id } });
    await prisma.promoBanner.delete({ where: { id } });
    if (existing?.image && !(await isMediaUrlReferencedElsewhere(existing.image))) {
      await deleteStoredMedia(existing.image);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/banners/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete banner." }, { status: 400 });
  }
}
