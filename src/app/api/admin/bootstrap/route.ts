import { NextResponse } from "next/server";
import { isTursoConfigured, prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { isCloudinaryConfigured } from "@/lib/media-storage";
import {
  serializeApproval,
  serializeBanner,
  serializeCategory,
  serializeCustomer,
  serializeGallery,
  serializeInquiry,
  serializeInvoice,
  serializeOfferCampaign,
  serializeOrder,
  serializePopup,
  serializeProduct,
  serializeReview,
  serializeSiteSettings,
} from "@/lib/serializers";
import { ensureInitialOfferCampaign } from "@/lib/offer-service";
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_SITE_CONTENT,
} from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureInitialOfferCampaign();

    const [
      categories,
      products,
      orders,
      invoices,
      customers,
      inquiries,
      banners,
      gallery,
      popup,
      offerCampaigns,
      settings,
      approvals,
      adminUsers,
      reviews,
    ] = await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.order.findMany({
        include: {
          items: true,
          invoice: { select: { id: true, invoiceNumber: true } },
          customer: { select: { totalOrders: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.invoice.findMany({
        include: {
          items: true,
          order: { select: { orderNumber: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.customer.findMany({
        orderBy: [{ lastOrderAt: "desc" }, { createdAt: "desc" }],
      }),
      prisma.serviceInquiry.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.promoBanner.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.offerPopupConfig.findUnique({ where: { id: "default" } }),
      prisma.offerCampaign.findMany({
        orderBy: [{ lastUsedAt: "desc" }, { updatedAt: "desc" }],
      }),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.approvalRequest.findMany({ orderBy: { createdAt: "desc" } }),
      isSuperAdmin(session)
        ? prisma.adminUser.findMany({
            select: { id: true, username: true, role: true, createdAt: true },
            orderBy: { createdAt: "asc" },
          })
        : Promise.resolve([]),
      prisma.customerReview
        .findMany({ orderBy: [{ createdAt: "desc" }] })
        .catch(() => []),
    ]);

    return NextResponse.json(
      {
        user: { username: session.username, role: session.role },
        systemStatus: {
          database: isTursoConfigured() ? "Turso Cloud" : "Local SQLite",
          storage: isCloudinaryConfigured() ? "Cloudinary CDN" : "Local Disk",
          region: process.env.VERCEL_REGION || "local",
        },
        categories: categories.length ? categories.map(serializeCategory) : INITIAL_CATEGORIES,
        products: products.map(serializeProduct),
        orders: orders.map(serializeOrder),
        invoices: invoices.map(serializeInvoice),
        customers: customers.map(serializeCustomer),
        inquiries: inquiries.map(serializeInquiry),
        banners: banners.length ? banners.map(serializeBanner) : INITIAL_BANNERS,
        gallery: gallery.length ? gallery.map(serializeGallery) : INITIAL_GALLERY,
        christmasPopup: popup ? serializePopup(popup) : INITIAL_CHRISTMAS_POPUP,
        offerCampaigns: offerCampaigns.map(serializeOfferCampaign),
        siteContent: settings ? serializeSiteSettings(settings) : INITIAL_SITE_CONTENT,
        approvals: approvals.map(serializeApproval),
        reviews: reviews.map(serializeReview),
        adminUsers: adminUsers.map((u) => ({
          id: u.id,
          username: u.username,
          role: u.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN",
          createdAt: u.createdAt.toISOString(),
        })),
      },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/admin/bootstrap error:", err);
    return NextResponse.json({ error: "Failed to load admin data." }, { status: 500 });
  }
}
