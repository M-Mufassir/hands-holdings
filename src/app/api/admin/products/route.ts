import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeProduct } from "@/lib/serializers";
import { syncProductImagesToGallery } from "@/lib/media-library";
import { slugify } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.name || !body.sku) {
      return NextResponse.json({ error: "Name and SKU are required." }, { status: 400 });
    }

    const baseSlug = slugify(body.slug || body.name);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    const stock = Math.max(0, Number(body.stock) || 0);
    const priceLKR = Math.max(0, Math.round(Number(body.priceLKR) || 0));
    const compareAtLKR =
      body.compareAtLKR && Number(body.compareAtLKR) > priceLKR
        ? Math.round(Number(body.compareAtLKR))
        : null;

    const created = await prisma.product.create({
      data: {
        id: `prod-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        itemCode: String(body.itemCode || body.sku || "").trim(),
        sku: String(body.sku).trim().toUpperCase(),
        name: String(body.name).trim(),
        slug,
        categorySlug: String(body.categorySlug || "led-solar-lighting"),
        brand: String(body.brand || "Hands Holding").trim(),
        priceLKR,
        compareAtLKR,
        priceOnRequest:
          body.priceOnRequest !== undefined ? Boolean(body.priceOnRequest) : true,
        stock,
        status: String(body.status || "active"),
        availability: stock === 0 ? "pre_order" : stock <= 5 ? "low_stock" : "in_stock",
        badge: String(body.badge || ""),
        featured: Boolean(body.featured),
        christmasDeal: Boolean(body.christmasDeal),
        warranty: String(body.warranty || "1 Year Official Warranty"),
        shortDescription: String(body.shortDescription || body.name).trim(),
        description: String(body.description || body.shortDescription || body.name).trim(),
        imagesJson: JSON.stringify(
          Array.isArray(body.images) && body.images.length > 0
            ? body.images
            : ["https://res.cloudinary.com/nvdnbtud/image/upload/v1798530856/hands-holding/seed/products/lighting/akra-led-bulbs-pack.webp"]
        ),
        specsJson: JSON.stringify(Array.isArray(body.specs) ? body.specs : []),
        rating: Number(body.rating) || 4.8,
        reviewCount: Number(body.reviewCount) || 12,
      },
    });

    const serialized = serializeProduct(created);

    // Single Source of Truth: Auto-register product image(s) into Gallery (deduplicated by URL)
    const syncedGalleryItems = await syncProductImagesToGallery({
      name: serialized.name,
      itemCode: serialized.itemCode,
      brand: serialized.brand,
      categorySlug: serialized.categorySlug,
      shortDescription: serialized.shortDescription,
      images: serialized.images,
    });

    return NextResponse.json(
      { product: serialized, syncedGalleryItems },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json(
      { error: "Failed to create product (SKU may already exist)." },
      { status: 400 }
    );
  }
}
