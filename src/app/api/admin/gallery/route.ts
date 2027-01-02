import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeGallery } from "@/lib/serializers";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.title || !body.image) {
      return NextResponse.json({ error: "Title and image are required." }, { status: 400 });
    }

    const cleanImage = String(body.image).trim();
    const title = String(body.title).trim();
    const category = String(body.category || "Showroom & Arrivals");
    const caption = String(body.caption || "");
    const layout = ["tall", "wide", "square"].includes(body.layout) ? String(body.layout) : "auto";

    // Single source of truth: if this exact image URL already exists in Gallery, update it instead of duplicating
    const existing = await prisma.galleryItem.findFirst({ where: { image: cleanImage } });
    if (existing) {
      const updated = await prisma.galleryItem.update({
        where: { id: existing.id },
        data: { title, category, caption, layout },
      });
      return NextResponse.json({ item: serializeGallery(updated), deduplicated: true }, { status: 200 });
    }

    const created = await prisma.galleryItem.create({
      data: {
        id: `gal-${Date.now()}`,
        title,
        category,
        caption,
        image: cleanImage,
        layout,
      },
    });
    return NextResponse.json({ item: serializeGallery(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/gallery error:", err);
    return NextResponse.json({ error: "Failed to add gallery item." }, { status: 400 });
  }
}
