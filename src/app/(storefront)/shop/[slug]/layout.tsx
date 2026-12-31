import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { INITIAL_PRODUCTS } from "@/lib/seed-data";
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  buildPageMetadata,
  buildProductBreadcrumbJsonLd,
  buildProductJsonLd,
} from "@/lib/seo";
import { formatLKR } from "@/lib/utils";
import type { Product } from "@/lib/types";

async function loadProductForSeo(slug: string): Promise<Pick<
  Product,
  | "name"
  | "slug"
  | "sku"
  | "itemCode"
  | "brand"
  | "priceLKR"
  | "stock"
  | "shortDescription"
  | "description"
  | "images"
  | "rating"
  | "reviewCount"
> | null> {
  try {
    const dbProd = await prisma.product.findUnique({
      where: { slug },
      select: {
        name: true,
        slug: true,
        sku: true,
        itemCode: true,
        brand: true,
        priceLKR: true,
        stock: true,
        shortDescription: true,
        description: true,
        imagesJson: true,
        rating: true,
        reviewCount: true,
      },
    });
    if (dbProd) {
      let images: string[] = [];
      try {
        const parsed = JSON.parse(dbProd.imagesJson || "[]");
        if (Array.isArray(parsed)) images = parsed.filter(Boolean);
      } catch {
        images = [];
      }
      return {
        name: dbProd.name,
        slug: dbProd.slug,
        sku: dbProd.sku,
        itemCode: dbProd.itemCode || "",
        brand: dbProd.brand,
        priceLKR: dbProd.priceLKR,
        stock: dbProd.stock,
        shortDescription: dbProd.shortDescription,
        description: dbProd.description,
        images,
        rating: dbProd.rating,
        reviewCount: dbProd.reviewCount,
      };
    }
  } catch {
    // Fallback cleanly to seeded catalog if DB is unavailable at static build time
  }

  const seeded = INITIAL_PRODUCTS.find((p) => p.slug === slug);
  if (!seeded) return null;
  return {
    name: seeded.name,
    slug: seeded.slug,
    sku: seeded.sku,
    itemCode: seeded.itemCode || "",
    brand: seeded.brand,
    priceLKR: seeded.priceLKR,
    stock: seeded.stock,
    shortDescription: seeded.shortDescription,
    description: seeded.description,
    images: seeded.images,
    rating: seeded.rating,
    reviewCount: seeded.reviewCount,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProductForSeo(slug);
  if (!product) {
    return buildPageMetadata({
      title: "Product Details",
      description:
        "Browse genuine electronics, Arduino, ESP32, LED lighting, welding tools & SHARP air conditioners at Hands Holding Negombo, Sri Lanka.",
      path: `/shop/${slug}`,
    });
  }

  const codeLabel = product.itemCode ? ` [Code ${product.itemCode}]` : "";
  const title = `${product.name}${codeLabel} — ${formatLKR(product.priceLKR)}`;
  const description = `${product.shortDescription || product.description} Buy online from Hands Holding Negombo (${product.brand}, SKU ${product.sku}) with island-wide Sri Lanka delivery & Negombo COD.`;
  const ogImage = product.images[0] || DEFAULT_OG_IMAGE;

  return {
    ...buildPageMetadata({
      title,
      description: description.slice(0, 160),
      path: `/shop/${product.slug}`,
      image: ogImage,
      keywords: [
        product.name,
        `${product.name} Sri Lanka`,
        `${product.name} price Sri Lanka`,
        product.brand,
        product.sku,
        ...(product.itemCode ? [product.itemCode] : []),
        "Hands Holding Negombo",
      ],
    }),
    alternates: {
      canonical: `${SITE_URL}/shop/${product.slug}`,
    },
  };
}

export default async function ProductDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await loadProductForSeo(slug);

  return (
    <>
      {product && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(buildProductJsonLd(product)),
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(buildProductBreadcrumbJsonLd(product.name, product.slug)),
            }}
          />
        </>
      )}
      {children}
    </>
  );
}
