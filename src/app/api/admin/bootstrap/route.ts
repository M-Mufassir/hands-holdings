import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import {
  serializeBanner,
  serializeCategory,
  serializeGallery,
  serializeInquiry,
  serializeOrder,
  serializePopup,
  serializeProduct,
  serializeSiteSettings,
} from "@/lib/serializers";
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_SITE_CONTENT,
} from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [categories, products, orders, inquiries, banners, gallery, popup, settings] =
      await Promise.all([
        prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.order.findMany({
          include: { items: true },
          orderBy: { createdAt: "desc" },
        }),
        prisma.serviceInquiry.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.promoBanner.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.offerPopupConfig.findUnique({ where: { id: "default" } }),
        prisma.siteSettings.findUnique({ where: { id: "default" } }),
      ]);

    return NextResponse.json({
      user: { username: session.username, role: session.role },
      categories: categories.length ? categories.map(serializeCategory) : INITIAL_CATEGORIES,
      products: products.map(serializeProduct),
      orders: orders.map(serializeOrder),
      inquiries: inquiries.map(serializeInquiry),
      banners: banners.length ? banners.map(serializeBanner) : INITIAL_BANNERS,
      gallery: gallery.length ? gallery.map(serializeGallery) : INITIAL_GALLERY,
      christmasPopup: popup ? serializePopup(popup) : INITIAL_CHRISTMAS_POPUP,
      siteContent: settings ? serializeSiteSettings(settings) : INITIAL_SITE_CONTENT,
    });
  } catch (err) {
    console.error("GET /api/admin/bootstrap error:", err);
    return NextResponse.json({ error: "Failed to load admin data." }, { status: 500 });
  }
}
