import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import { deleteStoredMedia } from "@/lib/media-storage";
import {
  isMediaUrlReferencedElsewhere,
  syncProductImagesToGallery,
} from "@/lib/media-library";
import { serializeProduct } from "@/lib/serializers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    // Check if an ADMIN (non-SuperAdmin) is modifying Offers/Promotion status or Offer pricing
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const changingOfferFlag =
      body.christmasDeal !== undefined && Boolean(body.christmasDeal) !== existing.christmasDeal;

    if (!isSuperAdmin(session) && (body.isOfferAction === true || changingOfferFlag)) {
      const offerPatch: Record<string, unknown> = {};
      if (body.christmasDeal !== undefined) offerPatch.christmasDeal = Boolean(body.christmasDeal);
      if (body.badge !== undefined) offerPatch.badge = String(body.badge);
      if (body.priceLKR !== undefined)
        offerPatch.priceLKR = Math.max(0, Math.round(Number(body.priceLKR)));
      if ("compareAtLKR" in body) offerPatch.compareAtLKR = body.compareAtLKR;

      const summaryParts: string[] = [];
      if (changingOfferFlag) {
        summaryParts.push(
          body.christmasDeal ? "Add product to Special Offers" : "Remove product from Special Offers"
        );
      }
      if (body.priceLKR !== undefined && Number(body.priceLKR) !== existing.priceLKR) {
        summaryParts.push(`Offer price Rs. ${Number(body.priceLKR).toLocaleString()}`);
      }
      if (
        "compareAtLKR" in body &&
        (body.compareAtLKR || null) !== (existing.compareAtLKR || null)
      ) {
        summaryParts.push(
          body.compareAtLKR
            ? `Original price Rs. ${Number(body.compareAtLKR).toLocaleString()}`
            : "Clear original price"
        );
      }

      const approval = await createApprovalRequest({
        actionType: "OFFER_PRODUCT",
        targetEntity: `Offer Product: ${existing.name} (${existing.sku})`,
        summary: summaryParts.join(" • ") || `Update Special Offer settings for ${existing.name}`,
        payload: { productId: id, patch: offerPatch },
        previous: {
          christmasDeal: existing.christmasDeal,
          priceLKR: existing.priceLKR,
          compareAtLKR: existing.compareAtLKR,
          badge: existing.badge,
        },
        requestedBy: session.username,
      });

      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    // Standard Product Management edits (permitted directly for both ADMIN & SUPER_ADMIN)
    const data: Record<string, unknown> = {};
    if (body.itemCode !== undefined) data.itemCode = String(body.itemCode).trim();
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.sku !== undefined) data.sku = String(body.sku).trim().toUpperCase();
    if (body.categorySlug !== undefined) data.categorySlug = String(body.categorySlug);
    if (body.brand !== undefined) data.brand = String(body.brand).trim();
    if (body.priceLKR !== undefined) data.priceLKR = Math.max(0, Math.round(Number(body.priceLKR)));
    if (body.priceOnRequest !== undefined) data.priceOnRequest = Boolean(body.priceOnRequest);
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
    if (body.christmasDeal !== undefined && isSuperAdmin(session)) {
      data.christmasDeal = Boolean(body.christmasDeal);
    }
    if (body.warranty !== undefined) data.warranty = String(body.warranty);
    if (body.shortDescription !== undefined) data.shortDescription = String(body.shortDescription);
    if (body.description !== undefined) data.description = String(body.description);
    if (Array.isArray(body.images)) data.imagesJson = JSON.stringify(body.images);
    if (Array.isArray(body.specs)) data.specsJson = JSON.stringify(body.specs);

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    const serialized = serializeProduct(updated);
    const syncedGalleryItems = Array.isArray(body.images)
      ? await syncProductImagesToGallery({
          name: serialized.name,
          itemCode: serialized.itemCode,
          brand: serialized.brand,
          categorySlug: serialized.categorySlug,
          shortDescription: serialized.shortDescription,
          images: serialized.images,
        })
      : [];

    return NextResponse.json({ product: serialized, syncedGalleryItems });
  } catch (err) {
    console.error("PATCH /api/admin/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to update product." }, { status: 400 });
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
    const existing = await prisma.product.findUnique({ where: { id } });
    await prisma.product.delete({ where: { id } });
    if (existing?.imagesJson) {
      try {
        const imgs = JSON.parse(existing.imagesJson) as string[];
        for (const url of imgs) {
          if (!(await isMediaUrlReferencedElsewhere(url))) {
            await deleteStoredMedia(url);
          }
        }
      } catch {
        // ignore JSON parse issues
      }
    }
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
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const orig = await prisma.product.findUnique({ where: { id } });
    if (!orig) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const suffix = Date.now().toString().slice(-4);
    const copy = await prisma.product.create({
      data: {
        id: `prod-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        itemCode: orig.itemCode,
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
