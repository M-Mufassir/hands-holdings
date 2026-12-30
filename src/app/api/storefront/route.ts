import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  serializeBanner,
  serializeCategory,
  serializeGallery,
  serializePopup,
  serializeProduct,
  serializeReview,
  serializeSiteSettings,
} from "@/lib/serializers";
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SITE_CONTENT,
} from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, products, banners, gallery, popup, settings, approvedReviews] =
      await Promise.all([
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
        prisma.customerReview
          .findMany({
            where: { status: "approved" },
            orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
          })
          .catch(() => []),
      ]);

    const serializedPopup = popup ? serializePopup(popup) : INITIAL_CHRISTMAS_POPUP;
    const offersEnabled = Boolean(serializedPopup.enabled);
    const serializedProducts = (products.length ? products.map(serializeProduct) : INITIAL_PRODUCTS).map(
      (prod) => (offersEnabled ? prod : { ...prod, christmasDeal: false })
    );

    return NextResponse.json(
      {
        categories: categories.length ? categories.map(serializeCategory) : INITIAL_CATEGORIES,
        products: serializedProducts,
        banners: banners.length ? banners.map(serializeBanner) : INITIAL_BANNERS,
        gallery: gallery.length ? gallery.map(serializeGallery) : INITIAL_GALLERY,
        christmasPopup: serializedPopup,
        siteContent: settings ? serializeSiteSettings(settings) : INITIAL_SITE_CONTENT,
        reviews: approvedReviews.length > 0 ? approvedReviews.map(serializeReview) : INITIAL_REVIEWS,
      },
      {
        status: 200,
        headers: {
          // Vercel Edge CDN caches for 60s + serves stale up to 5m while revalidating in background
          // -> Cuts Vercel Serverless invocations & Turso reads by ~95% under traffic!
          "Cache-Control": "public, max-age=15, s-maxage=60, stale-while-revalidate=300",
          "CDN-Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          "Vercel-CDN-Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/storefront error:", err);
    return NextResponse.json(
      { error: "Failed to load storefront data." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
