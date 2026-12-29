import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { INITIAL_PRODUCTS } from "@/lib/seed-data";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";

interface SeoProduct {
  name: string;
  slug: string;
  itemCode: string;
  sku: string;
  brand: string;
  shortDescription: string;
  description: string;
  priceLKR: number;
  stock: number;
  image: string;
}

async function findProductForSeo(slug: string): Promise<SeoProduct | null> {
  try {
    const dbProduct = await prisma.product.findUnique({
      where: { slug },
      select: {
        name: true,
        slug: true,
        itemCode: true,
        sku: true,
        brand: true,
        shortDescription: true,
        description: true,
        priceLKR: true,
        stock: true,
        imagesJson: true,
      },
    });
    if (dbProduct) {
      let firstImage = DEFAULT_OG_IMAGE;
      try {
        const imgs = JSON.parse(dbProduct.imagesJson || "[]");
        if (Array.isArray(imgs) && typeof imgs[0] === "string" && imgs[0]) {
          firstImage = imgs[0];
        }
      } catch {
        // fallback to default OG image
      }
      return {
        name: dbProduct.name,
        slug: dbProduct.slug,
        itemCode: dbProduct.itemCode,
        sku: dbProduct.sku,
        brand: dbProduct.brand,
        shortDescription: dbProduct.shortDescription,
        description: dbProduct.description,
        priceLKR: dbProduct.priceLKR,
        stock: dbProduct.stock,
        image: firstImage,
      };
    }
  } catch {
    // Graceful offline fallback
  }
  const fallback = INITIAL_PRODUCTS.find((p) => p.slug === slug);
  if (!fallback) return null;
  return {
    name: fallback.name,
    slug: fallback.slug,
    itemCode: fallback.itemCode,
    sku: fallback.sku,
    brand: fallback.brand,
    shortDescription: fallback.shortDescription,
    description: fallback.description,
    priceLKR: fallback.priceLKR,
    stock: fallback.stock,
    image: fallback.images?.[0] || DEFAULT_OG_IMAGE,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await findProductForSeo(slug);

  if (!product) {
    return {
      title: "Product Details",
      alternates: { canonical: `${SITE_URL}/shop/${slug}` },
    };
  }

  const codeSuffix = product.itemCode ? ` (#${product.itemCode})` : "";
  const title = `${product.name}${codeSuffix} — Rs. ${Math.round(product.priceLKR).toLocaleString("en-US")}`;
  const description =
    product.shortDescription ||
    `Buy ${product.name} in Sri Lanka at Hands Holding Negombo (156/1 Mirigama Rd, Deen Junction). Genuine ${product.brand} electronics & robotics parts with island-wide courier delivery.`;
  const canonicalUrl = `${SITE_URL}/shop/${product.slug}`;
  const imgUrl = product.image || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    keywords: [
      product.name,
      product.brand,
      product.itemCode || product.sku,
      "Hands Holding",
      "Hands Holdings",
      "Negombo electronic shop",
      "robotic shop Sri Lanka",
      "electronic shop Sri Lanka",
    ].filter(Boolean),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "Hands Holding",
      title,
      description,
      images: [{ url: imgUrl, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imgUrl],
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
  const product = await findProductForSeo(slug);

  const productJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        sku: product.itemCode || product.sku,
        mpn: product.itemCode || product.sku,
        image: product.image || DEFAULT_OG_IMAGE,
        description: product.shortDescription || product.description,
        brand: {
          "@type": "Brand",
          name: product.brand || "Hands Holding",
        },
        offers: {
          "@type": "Offer",
          url: `${SITE_URL}/shop/${product.slug}`,
          priceCurrency: "LKR",
          price: product.priceLKR,
          availability:
            product.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: {
            "@type": "Organization",
            name: "Hands Holding",
            url: SITE_URL,
          },
        },
      }
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      {children}
    </>
  );
}
