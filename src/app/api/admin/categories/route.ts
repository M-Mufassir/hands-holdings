import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeCategory } from "@/lib/serializers";
import { getCategoryDepth } from "@/lib/category-tree";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ categories: rows.map(serializeCategory) });
  } catch (err) {
    console.error("GET /api/admin/categories error:", err);
    return NextResponse.json({ error: "Failed to fetch categories." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const allRows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    const allSerialized = allRows.map(serializeCategory);

    const parentIdRaw = body.parentId ? String(body.parentId).trim() : null;
    if (parentIdRaw) {
      const parentExists = allSerialized.find((c) => c.id === parentIdRaw);
      if (!parentExists) {
        return NextResponse.json({ error: "Selected parent category does not exist." }, { status: 400 });
      }
      const parentDepth = getCategoryDepth(allSerialized, parentIdRaw);
      if (parentDepth >= 2) {
        return NextResponse.json(
          { error: "Maximum 3 category levels allowed (Parent → Child → Sub-Child)." },
          { status: 400 }
        );
      }
    }

    const baseSlug = slugify(String(body.slug || name)) || `category-${Date.now()}`;
    let finalSlug = baseSlug;
    let suffix = 2;
    const existingSlugs = new Set(allRows.map((r) => r.slug));
    while (existingSlugs.has(finalSlug)) {
      finalSlug = `${baseSlug}-${suffix++}`;
    }

    const maxSort = allRows.reduce((m, r) => Math.max(m, r.sortOrder || 0), 0);
    const created = await prisma.category.create({
      data: {
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        slug: finalSlug,
        parentId: parentIdRaw,
        iconKey: String(body.iconKey || "cpu").trim() || "cpu",
        description: String(body.description || `${name} products at Hands Holding Negombo.`).trim(),
        shortTag: String(body.shortTag || name.split(" ")[0] || "Catalog").trim().slice(0, 24),
        image:
          String(body.image || "").trim() ||
          "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530842/hands-holding/seed/products/catalog/01209-arduino-uno-r3-dip.webp",
        featured: body.featured !== undefined ? Boolean(body.featured) : !parentIdRaw,
        sortOrder:
          typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
            ? Math.round(body.sortOrder)
            : maxSort + 1,
      },
    });

    const updatedRows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return NextResponse.json(
      {
        category: serializeCategory(created),
        categories: updatedRows.map(serializeCategory),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/categories error:", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 400 });
  }
}
