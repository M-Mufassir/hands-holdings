import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeProduct } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.sku !== undefined) data.sku = String(body.sku).trim().toUpperCase();
    if (body.categorySlug !== undefined) data.categorySlug = String(body.categorySlug);
    if (body.brand !== undefined) data.brand = String(body.brand).trim();
    if (body.priceLKR !== undefined) data.priceLKR = Math.max(0, Math.round(Number(body.priceLKR)));
    if ("compareAtLKR" in body) {
      data.compareAtLKR =
        body.compareAtLKR && Number(body.compareAtLKR) > 0
          ? Math.round(Number(body.compareAtLKR))
          : null;
    }
    if (body.stock !== undefined) {
      const stock = Math.max(0, Math.round(Number(body.stock)));
      data.stock = stock;
      data.availability = stock === 0 ? "pre_order" : stock <= 5 ? "low_stock" : "in_stock";
    }
    if (body.status !== undefined) data.status = String(body.status);
    if (body.badge !== undefined) data.badge = String(body.badge);
    if (body.featured !== undefined) data.featured = Boolean(body.featured);
    if (body.christmasDeal !== undefined) data.christmasDeal = Boolean(body.christmasDeal);
    if (body.warranty !== undefined) data.warranty = String(body.warranty);
    if (body.shortDescription !== undefined) data.shortDescription = String(body.shortDescription);
    if (body.description !== undefined) data.description = String(body.description);
    if (Array.isArray(body.images)) data.imagesJson = JSON.stringify(body.images);
    if (Array.isArray(body.specs)) data.specsJson = JSON.stringify(body.specs);

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to update product." }, { status: 400 });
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
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 400 });
  }
}

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const orig = await prisma.product.findUnique({ where: { id } });
    if (!orig) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const suffix = Date.now().toString().slice(-4);
    const copy = await prisma.product.create({
      data: {
        id: `prod-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        sku: `${orig.sku}-CPY${suffix}`,
        name: `${orig.name} (Copy)`,
        slug: `${orig.slug}-${suffix}`,
        categorySlug: orig.categorySlug,
        brand: orig.brand,
        priceLKR: orig.priceLKR,
        compareAtLKR: orig.compareAtLKR,
        stock: orig.stock,
        status: "draft",
        availability: orig.availability,
        badge: orig.badge,
        featured: false,
        christmasDeal: false,
        warranty: orig.warranty,
        shortDescription: orig.shortDescription,
        description: orig.description,
        imagesJson: orig.imagesJson,
        specsJson: orig.specsJson,
        rating: orig.rating,
        reviewCount: 0,
      },
    });

    return NextResponse.json({ product: serializeProduct(copy) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products/[id] duplicate error:", err);
    return NextResponse.json({ error: "Failed to duplicate product." }, { status: 400 });
  }
}
