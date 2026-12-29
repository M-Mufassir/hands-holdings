import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { deleteStoredMedia } from "@/lib/media-storage";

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
    if (item?.image) {
      await deleteStoredMedia(item.image);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/gallery/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete gallery item." }, { status: 400 });
  }
}
