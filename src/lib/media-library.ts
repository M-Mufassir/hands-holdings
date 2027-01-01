import { prisma } from "@/lib/db";
import { GalleryItem, MarqueeBrand } from "@/lib/types";
import { serializeGallery } from "@/lib/serializers";

export type MediaUsageTag =
  | "Gallery"
  | "Product"
  | "Banner"
  | "Offer"
  | "Category"
  | "Brand"
  | "Logo";

export interface UnifiedMediaAsset {
  url: string;
  title: string;
  category: string;
  usages: MediaUsageTag[];
  galleryId?: string;
  createdAt?: string;
}

export function mapProductCategoryToGalleryCategory(
  categorySlug: string
): GalleryItem["category"] {
  const s = (categorySlug || "").toLowerCase();
  if (
    s.includes("light") ||
    s.includes("bulb") ||
    s.includes("led") ||
    s.includes("solar") ||
    s.includes("fan") ||
    s.includes("cool") ||
    s.includes("air-condition") ||
    s.includes("ac-") ||
    s.includes("vehicle")
  ) {
    return "Lighting & Cooling";
  }
  if (
    s.includes("elevator") ||
    s.includes("escalator") ||
    s.includes("lift") ||
    s.includes("hvac")
  ) {
    return "Engineering & AC";
  }
  if (
    s.includes("arduino") ||
    s.includes("robot") ||
    s.includes("sensor") ||
    s.includes("micro") ||
    s.includes("esp") ||
    s.includes("tool") ||
    s.includes("weld") ||
    s.includes("solder") ||
    s.includes("meter") ||
    s.includes("electrical") ||
    s.includes("motor") ||
    s.includes("electronic")
  ) {
    return "Tools & Robotics";
  }
  return "Showroom & Arrivals";
}

/**
 * Ensures a media URL exists once in GalleryItem (single source of truth, zero duplicates).
 * If the exact URL is already present in GalleryItem, returns the existing record untouched.
 */
export async function syncImageToGallery(opts: {
  image: string;
  title: string;
  category?: GalleryItem["category"];
  caption?: string;
}): Promise<GalleryItem | null> {
  const cleanUrl = (opts.image || "").trim();
  if (!cleanUrl || cleanUrl.startsWith("data:")) return null;

  try {
    const existing = await prisma.galleryItem.findFirst({
      where: { image: cleanUrl },
    });
    if (existing) {
      return serializeGallery(existing);
    }

    const created = await prisma.galleryItem.create({
      data: {
        id: `gal-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        title: (opts.title || "Storefront Asset").trim().slice(0, 120),
        category: opts.category || "Showroom & Arrivals",
        caption: (opts.caption || opts.title || "").trim().slice(0, 260),
        image: cleanUrl,
      },
    });
    return serializeGallery(created);
  } catch (err) {
    console.warn("syncImageToGallery skipped:", err);
    return null;
  }
}

/**
 * Auto-registers every image attached to a created/updated product inside GalleryItem
 * so the product photo appears on the Gallery page and can be reused across Banners,
 * Categories, Offers & Brands without re-uploading duplicates.
 */
export async function syncProductImagesToGallery(product: {
  name: string;
  itemCode?: string;
  brand?: string;
  categorySlug: string;
  shortDescription?: string;
  images: string[];
}): Promise<GalleryItem[]> {
  const results: GalleryItem[] = [];
  const galleryCat = mapProductCategoryToGalleryCategory(product.categorySlug);
  const titleBase = product.itemCode
    ? `${product.name} (#${product.itemCode})`
    : product.name;
  const caption =
    product.shortDescription ||
    `${product.brand ? `${product.brand} — ` : ""}${product.name} available at Hands Holding Negombo.`;

  const uniqueUrls = Array.from(
    new Set((product.images || []).map((u) => (u || "").trim()).filter(Boolean))
  );

  for (const url of uniqueUrls) {
    const item = await syncImageToGallery({
      image: url,
      title: titleBase,
      category: galleryCat,
      caption,
    });
    if (item) results.push(item);
  }
  return results;
}

/**
 * Checks whether a stored media URL is still referenced by ANY record across the DB.
 * Call this AFTER deleting a record (or excluding it) before deleting from Cloudinary
 * so single-source shared media is never deleted while still used elsewhere!
 */
export async function isMediaUrlReferencedElsewhere(url: string): Promise<boolean> {
  const clean = (url || "").trim();
  if (!clean) return false;

  try {
    const [galleryCount, bannerCount, categoryCount, offerCount, popupCount, products, settings] =
      await Promise.all([
        prisma.galleryItem.count({ where: { image: clean } }),
        prisma.promoBanner.count({ where: { image: clean } }),
        prisma.category.count({ where: { image: clean } }),
        prisma.offerCampaign.count({ where: { bannerImage: clean } }),
        prisma.offerPopupConfig.count({ where: { bannerImage: clean } }),
        prisma.product.findMany({
          where: { imagesJson: { contains: clean } },
          select: { id: true },
          take: 1,
        }),
        prisma.siteSettings.findUnique({
          where: { id: "default" },
          select: { logoUrl: true, heroImage: true, brandMarqueeJson: true },
        }),
      ]);

    if (
      galleryCount > 0 ||
      bannerCount > 0 ||
      categoryCount > 0 ||
      offerCount > 0 ||
      popupCount > 0 ||
      products.length > 0
    ) {
      return true;
    }

    if (settings) {
      if (settings.logoUrl === clean || settings.heroImage === clean) return true;
      if (settings.brandMarqueeJson && settings.brandMarqueeJson.includes(clean)) return true;
    }
    return false;
  } catch (err) {
    console.warn("isMediaUrlReferencedElsewhere check failed (keeping media safe):", err);
    return true;
  }
}

/**
 * Builds the deduplicated single-source Media Library across Gallery, Products,
 * Banners, Offers, Categories, Brands, and Logo from Turso DB.
 */
export async function getUnifiedMediaLibrary(): Promise<UnifiedMediaAsset[]> {
  const [galleryItems, products, banners, offers, categories, settings] = await Promise.all([
    prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        name: true,
        itemCode: true,
        categorySlug: true,
        imagesJson: true,
        createdAt: true,
      },
    }),
    prisma.promoBanner.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.offerCampaign.findMany({ orderBy: { updatedAt: "desc" } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { logoUrl: true, heroImage: true, brandMarqueeJson: true },
    }),
  ]);

  const byUrl = new Map<string, UnifiedMediaAsset>();

  const register = (
    rawUrl: string | null | undefined,
    title: string,
    category: string,
    usage: MediaUsageTag,
    opts?: { galleryId?: string; createdAt?: string }
  ) => {
    const url = (rawUrl || "").trim();
    if (!url || url.startsWith("data:")) return;
    const existing = byUrl.get(url);
    if (existing) {
      if (!existing.usages.includes(usage)) existing.usages.push(usage);
      if (opts?.galleryId && !existing.galleryId) existing.galleryId = opts.galleryId;
      return;
    }
    byUrl.set(url, {
      url,
      title: title.trim() || "Media Asset",
      category,
      usages: [usage],
      galleryId: opts?.galleryId,
      createdAt: opts?.createdAt,
    });
  };

  // 1. Gallery items first (primary single source of truth)
  for (const g of galleryItems) {
    register(g.image, g.title, g.category, "Gallery", {
      galleryId: g.id,
      createdAt: g.createdAt.toISOString(),
    });
  }

  // 2. Promo Banners
  for (const b of banners) {
    register(b.image, b.title, "Banners", "Banner", {
      createdAt: b.createdAt.toISOString(),
    });
  }

  // 3. Offer Campaigns
  for (const o of offers) {
    register(o.bannerImage, o.title || o.name, "Offers", "Offer", {
      createdAt: o.updatedAt.toISOString(),
    });
  }

  // 4. Categories
  for (const c of categories) {
    register(c.image, c.name, "Categories", "Category");
  }

  // 5. Brand Marquee & Site Logo
  if (settings) {
    if (settings.logoUrl) {
      register(settings.logoUrl, "Storefront Brand Logo", "Brands & Logos", "Logo");
    }
    if (settings.heroImage) {
      register(settings.heroImage, "Hero Showcase Image", "Banners", "Banner");
    }
    try {
      const brands = JSON.parse(settings.brandMarqueeJson || "[]") as MarqueeBrand[];
      for (const br of brands) {
        if (br.customIconUrl) {
          register(br.customIconUrl, `${br.name} Brand Logo`, "Brands & Logos", "Brand");
        }
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  // 6. Product Images
  for (const p of products) {
    try {
      const imgs = JSON.parse(p.imagesJson || "[]") as string[];
      for (const img of imgs) {
        register(
          img,
          p.itemCode ? `${p.name} (#${p.itemCode})` : p.name,
          "Products",
          "Product",
          { createdAt: p.createdAt.toISOString() }
        );
      }
    } catch {
      // Ignore
    }
  }

  return Array.from(byUrl.values());
}
