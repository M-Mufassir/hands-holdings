import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeCategory } from "@/lib/serializers";
import { getCategoryDepth, getDescendantCategoryIds } from "@/lib/category-tree";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getSubtreeHeight(categories: { id: string; parentId?: string | null }[], rootId: string): number {
  const children = categories.filter((c) => c.parentId === rootId);
  if (children.length === 0) return 0;
  return 1 + Math.max(...children.map((ch) => getSubtreeHeight(categories, ch.id)));
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    const allRows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    const allSerialized = allRows.map(serializeCategory);

    // Validate parentId move (prevent self-parenting, cycles, and >3 level depth)
    let nextParentId = existing.parentId;
    if (body.parentId !== undefined) {
      const candidate = body.parentId ? String(body.parentId).trim() : null;
      if (candidate === id) {
        return NextResponse.json({ error: "A category cannot be its own parent." }, { status: 400 });
      }
      if (candidate) {
        const parentExists = allSerialized.find((c) => c.id === candidate);
        if (!parentExists) {
          return NextResponse.json({ error: "Selected parent category not found." }, { status: 400 });
        }
        const descendants = getDescendantCategoryIds(allSerialized, id);
        if (descendants.has(candidate)) {
          return NextResponse.json(
            { error: "Cannot move a category inside one of its own child categories." },
            { status: 400 }
          );
        }
        const newParentDepth = getCategoryDepth(allSerialized, candidate);
        const ownSubtreeH = getSubtreeHeight(allSerialized, id);
        if (newParentDepth + 1 + ownSubtreeH > 2) {
          return NextResponse.json(
            { error: "Move exceeds maximum 3-level hierarchy (Parent → Child → Sub-Child)." },
            { status: 400 }
          );
        }
      }
      nextParentId = candidate;
    }

    // Handle slug change safely (syncing Product.categorySlug if slug changed)
    let nextSlug = existing.slug;
    if (body.slug !== undefined) {
      const cleaned = slugify(String(body.slug));
      if (cleaned && cleaned !== existing.slug) {
        const conflict = allRows.find((r) => r.slug === cleaned && r.id !== id);
        if (conflict) {
          return NextResponse.json(
            { error: `Slug "${cleaned}" is already used by "${conflict.name}".` },
            { status: 409 }
          );
        }
        nextSlug = cleaned;
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: body.name !== undefined ? String(body.name).trim() || existing.name : existing.name,
        slug: nextSlug,
        parentId: nextParentId,
        iconKey:
          body.iconKey !== undefined
            ? String(body.iconKey).trim() || existing.iconKey || "cpu"
            : existing.iconKey || "cpu",
        description:
          body.description !== undefined ? String(body.description).trim() : existing.description,
        shortTag:
          body.shortTag !== undefined ? String(body.shortTag).trim().slice(0, 24) : existing.shortTag,
        image: body.image !== undefined ? String(body.image).trim() || existing.image : existing.image,
        featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
        sortOrder:
          typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
            ? Math.round(body.sortOrder)
            : existing.sortOrder,
      },
    });

    if (nextSlug !== existing.slug) {
      await prisma.product.updateMany({
        where: { categorySlug: existing.slug },
        data: { categorySlug: nextSlug },
      });
    }

    const updatedRows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({
      category: serializeCategory(updated),
      categories: updatedRows.map(serializeCategory),
    });
  } catch (err) {
    console.error("PATCH /api/admin/categories/[id] error:", err);
    return NextResponse.json({ error: "Failed to update category." }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    const allRows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    if (allRows.length <= 1) {
      return NextResponse.json(
        { error: "Cannot delete the last remaining category in the catalog." },
        { status: 400 }
      );
    }

    const requestedFallback = req.nextUrl.searchParams.get("reassignToSlug")?.trim() || "";
    const parentRow = existing.parentId
      ? allRows.find((r) => r.id === existing.parentId)
      : undefined;
    const fallbackRow =
      (requestedFallback && allRows.find((r) => r.slug === requestedFallback && r.id !== id)) ||
      parentRow ||
      allRows.find((r) => r.id !== id && !r.parentId) ||
      allRows.find((r) => r.id !== id);

    // 1. Promote any direct child categories cleanly up to existing.parentId (so nothing is orphaned)
    await prisma.category.updateMany({
      where: { parentId: id },
      data: { parentId: existing.parentId ?? null },
    });

    // 2. Reassign products belonging to deleted category to parent / fallback category
    let reassignedProducts = 0;
    if (fallbackRow) {
      const moved = await prisma.product.updateMany({
        where: { categorySlug: existing.slug },
        data: { categorySlug: fallbackRow.slug },
      });
      reassignedProducts = moved.count;
    }

    // 3. Delete the category itself
    await prisma.category.delete({ where: { id } });

    const updatedRows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({
      ok: true,
      reassignedProducts,
      reassignedTo: fallbackRow?.name || null,
      categories: updatedRows.map(serializeCategory),
    });
  } catch (err) {
    console.error("DELETE /api/admin/categories/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 400 });
  }
}
