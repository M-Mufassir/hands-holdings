import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeBanner } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();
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
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    await prisma.promoBanner.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/banners/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete banner." }, { status: 400 });
  }
}
