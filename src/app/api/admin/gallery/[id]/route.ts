import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { deleteStoredMedia } from "@/lib/media-storage";
import { isMediaUrlReferencedElsewhere } from "@/lib/media-library";
import { serializeGallery } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const existing = await prisma.galleryItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Gallery item not found." }, { status: 404 });
    }

    const body = await req.json();
    const updated = await prisma.galleryItem.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.caption !== undefined ? { caption: String(body.caption) } : {}),
        ...(body.layout !== undefined
          ? { layout: ["tall", "wide", "square"].includes(body.layout) ? String(body.layout) : "auto" }
          : {}),
        ...(body.image !== undefined && String(body.image).trim()
          ? { image: String(body.image).trim() }
          : {}),
      },
    });

    return NextResponse.json({ item: serializeGallery(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/gallery/[id] error:", err);
    return NextResponse.json({ error: "Failed to update gallery item." }, { status: 400 });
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
    const item = await prisma.galleryItem.findUnique({ where: { id } });
    await prisma.galleryItem.delete({ where: { id } });
    if (item?.image && !(await isMediaUrlReferencedElsewhere(item.image))) {
      await deleteStoredMedia(item.image);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/gallery/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete gallery item." }, { status: 400 });
  }
}
