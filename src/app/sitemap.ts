import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { INITIAL_PRODUCTS } from "@/lib/seed-data";
import { prisma } from "@/lib/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/offers`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/gallery`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
  ];

  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const dbProducts = await prisma.product.findMany({
      where: { status: "active" },
      select: { slug: true, updatedAt: true, imagesJson: true },
    });
    if (dbProducts.length > 0) {
      productEntries = dbProducts.map((p) => {
        let images: string[] = [];
        try {
          const parsed = JSON.parse(p.imagesJson || "[]");
          if (Array.isArray(parsed)) {
            images = parsed.filter(
              (u): u is string => typeof u === "string" && u.startsWith("http")
            );
          }
        } catch {
          images = [];
        }
        return {
          url: `${SITE_URL}/shop/${p.slug}`,
          lastModified: p.updatedAt || now,
          changeFrequency: "weekly" as const,
          priority: 0.8,
          ...(images.length > 0 ? { images: images.slice(0, 3) } : {}),
        };
      });
    }
  } catch {
    // Graceful fallback when building offline without remote DB connectivity
  }

  if (productEntries.length === 0) {
    productEntries = INITIAL_PRODUCTS.filter((p) => p.status === "active").map((p) => ({
      url: `${SITE_URL}/shop/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: p.images.filter((u) => u.startsWith("http")).slice(0, 3),
    }));
  }

  return [...staticRoutes, ...productEntries];
}
