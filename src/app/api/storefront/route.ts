import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  serializeBanner,
  serializeCategory,
  serializeGallery,
  serializePopup,
  serializeProduct,
  serializeSiteSettings,
} from "@/lib/serializers";
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_PRODUCTS,
  INITIAL_SITE_CONTENT,
} from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, products, banners, gallery, popup, settings] = await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({
        where: { status: "active" },
        orderBy: { createdAt: "desc" },
      }),
      prisma.promoBanner.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.offerPopupConfig.findUnique({ where: { id: "default" } }),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
    ]);

    return NextResponse.json({
      categories: categories.length ? categories.map(serializeCategory) : INITIAL_CATEGORIES,
      products: products.length ? products.map(serializeProduct) : INITIAL_PRODUCTS,
      banners: banners.length ? banners.map(serializeBanner) : INITIAL_BANNERS,
      gallery: gallery.length ? gallery.map(serializeGallery) : INITIAL_GALLERY,
      christmasPopup: popup ? serializePopup(popup) : INITIAL_CHRISTMAS_POPUP,
      siteContent: settings ? serializeSiteSettings(settings) : INITIAL_SITE_CONTENT,
    });
  } catch (err) {
    console.error("GET /api/storefront error:", err);
    return NextResponse.json(
      { error: "Failed to load storefront data." },
      { status: 500 }
    );
  }
}
