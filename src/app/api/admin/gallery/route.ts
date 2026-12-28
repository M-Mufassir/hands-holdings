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
    const created = await prisma.galleryItem.create({
      data: {
        id: `gal-${Date.now()}`,
        title: String(body.title).trim(),
        category: String(body.category || "Showroom & Arrivals"),
        caption: String(body.caption || ""),
        image: String(body.image),
      },
    });
    return NextResponse.json({ item: serializeGallery(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/gallery error:", err);
    return NextResponse.json({ error: "Failed to add gallery item." }, { status: 400 });
  }
}
