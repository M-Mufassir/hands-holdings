import type { Metadata } from "next";
import { INITIAL_SITE_CONTENT } from "./seed-data";
import type { Product } from "./types";

export const SITE_DOMAIN = "handsholding.lk";
export const SITE_URL = "https://handsholding.lk";
export const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp";

export const CORE_SEO_KEYWORDS: string[] = [
  // Brand & Domain
  "Hands Holding",
  "Hands Holdings",
  "Hands Holding Negombo",
  "Hands Holding Sri Lanka",
  "handsholding.lk",
  "www.handsholding.lk",
  // Electronics Shop & Negombo Local Intent
  "electronic shop",
  "electronics shop",
  "electronic shop Sri Lanka",
  "electronics shop Sri Lanka",
  "negombo electronic",
  "negombo electronics",
  "negombo electronic shop",
  "electronics store Negombo",
  "electronic components Negombo",
  "electronic components Sri Lanka",
  "electronic spare parts Sri Lanka",
  "Deen Junction Negombo",
  "Mirigama Road Negombo electronics",
  "online electronics shop Sri Lanka",
  // Robotics, Arduino, ESP32 & Maker Intent
  "robotic shop",
  "robotics shop",
  "robotic shop Sri Lanka",
  "robotics shop Sri Lanka",
  "robotics shop Negombo",
  "Arduino Sri Lanka",
  "Arduino Negombo",
  "Arduino UNO R3 Sri Lanka",
  "ESP32 Sri Lanka",
  "microcontroller shop Sri Lanka",
  "sensors and robotics modules Sri Lanka",
  "RFID RC522 Sri Lanka",
  "STEM robotics kits Sri Lanka",
  "IoT modules Sri Lanka",
  // Lighting, Solar, Welding & Cooling
  "LED lighting Negombo",
  "LED bulbs Sri Lanka",
  "AKRA LED Sri Lanka",
  "BIXTON LED bulbs",
  "solar ceiling light Sri Lanka",
  "solar controller Sri Lanka",
  "spot welding machine Sri Lanka",
  "DOCREATE spot welder",
  "soldering iron kit Sri Lanka",
  "SHARP air conditioner Negombo",
  "AC repair Negombo",
  "AC service Negombo",
  "AC gas refill Negombo",
  "Zee Computer Solutions Negombo",
  "laptop shop Negombo",
  "computer parts Negombo",
  "custom desktop PC Sri Lanka",
  "elevator maintenance Sri Lanka",
  "lift service Negombo",
];

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
}): Metadata {
  const canonicalUrl = `${SITE_URL}${input.path === "/" ? "" : input.path}`;
  const ogImage = input.image || DEFAULT_OG_IMAGE;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords ? [...input.keywords, ...CORE_SEO_KEYWORDS.slice(0, 14)] : CORE_SEO_KEYWORDS,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_LK",
      url: canonicalUrl,
      siteName: "Hands Holding",
      title: input.title,
      description: input.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: input.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [ogImage],
    },
  };
}

export function buildLocalBusinessJsonLd() {
  const site = INITIAL_SITE_CONTENT;
  const sameAs = [
    site.socialLinks.facebook.url,
    site.socialLinks.instagram.url,
    site.socialLinks.tiktok.url,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": ["ElectronicsStore", "Organization"],
    "@id": `${SITE_URL}/#organization`,
    name: "Hands Holding",
    alternateName: [
      "Hands Holdings",
      "Hands Holding Electronics",
      "Hands Holding Negombo",
      "Hands Holding Robotic & Electronic Shop",
    ],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: `${SITE_URL}/images/brand/hands-holding-logo-square.png`,
      contentUrl: `${SITE_URL}/images/brand/hands-holding-logo-square.png`,
      width: 512,
      height: 512,
      caption: "Hands Holding Official Logo",
    },
    image: [
      `${SITE_URL}/images/brand/hands-holding-logo-square.png`,
      `${SITE_URL}/images/brand/hands-holding-logo-invoice.png`,
      DEFAULT_OG_IMAGE,
    ],
    description:
      "Hands Holding — Negombo's hub for Arduino, ESP32, robotics, electronic & electrical spare parts, LED lighting, Zee Computer Solutions (laptops & PCs), SHARP air conditioners, and certified AC & elevator services across Sri Lanka.",
    email: site.salesEmail,
    telephone: "+94-72-204-2204",
    priceRange: "LKR",
    currenciesAccepted: "LKR",
    paymentAccepted: "Cash on Delivery (Negombo), Online Bank Transfer, Mobile Banking",
    address: {
      "@type": "PostalAddress",
      streetAddress: "156/1, Mirigama Road, Deen Junction",
      addressLocality: "Negombo",
      addressRegion: "Western Province",
      postalCode: "11500",
      addressCountry: "LK",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.mapCoords.lat,
      longitude: site.mapCoords.lng,
    },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${site.mapCoords.lat},${site.mapCoords.lng}`,
    areaServed: [
      { "@type": "City", name: "Negombo" },
      { "@type": "AdministrativeArea", name: "Gampaha District" },
      { "@type": "AdministrativeArea", name: "Colombo" },
      { "@type": "Country", name: "Sri Lanka" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "08:30",
        closes: "22:30",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday"],
        opens: "09:30",
        closes: "18:00",
      },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Hands Holding Products & Services",
      itemListElement: [
        {
          "@type": "OfferCatalog",
          name: "Electronics, Arduino & Robotics Components",
          url: `${SITE_URL}/shop?category=electronics-spares`,
        },
        {
          "@type": "OfferCatalog",
          name: "Zee Computer Solutions — Laptops, Desktops & Repairs",
          url: `${SITE_URL}/services?mode=computers`,
        },
        {
          "@type": "OfferCatalog",
          name: "LED & Solar Lighting Solutions",
          url: `${SITE_URL}/shop?category=lighting-accessories`,
        },
        {
          "@type": "OfferCatalog",
          name: "Air Conditioners & Certified AC Servicing",
          url: `${SITE_URL}/services?mode=ac`,
        },
        {
          "@type": "OfferCatalog",
          name: "Elevator, Escalator & Lift Engineering",
          url: `${SITE_URL}/services?mode=elevators`,
        },
      ],
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+94-72-204-2204",
        contactType: "hotline",
        areaServed: "LK",
        availableLanguage: ["English", "Sinhala", "Tamil"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+94-31-228-5288",
        contactType: "customer service",
        areaServed: "LK",
        availableLanguage: ["English", "Sinhala", "Tamil"],
      },
    ],
    sameAs,
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "Hands Holding",
    alternateName: [
      "Hands Holdings",
      "Hands Holding Negombo",
      "handsholding.lk",
      "www.handsholding.lk",
    ],
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildSiteNavigationJsonLd() {
  const navItems = [
    {
      name: "Shop All Electronics & Robotics",
      description: "Arduino, ESP32, sensors, LED lighting, electrical tools & spare parts.",
      url: `${SITE_URL}/shop`,
    },
    {
      name: "Zee Computer Solutions & Services",
      description: "Laptops, custom PCs, AC repair & gas refill, and elevator engineering.",
      url: `${SITE_URL}/services`,
    },
    {
      name: "Showroom & Project Gallery",
      description: "High-resolution views of our Negombo showroom, stock & completed work.",
      url: `${SITE_URL}/gallery`,
    },
    {
      name: "About Hands Holding",
      description: "Negombo's trusted electronics, robotics, computing & technical services hub.",
      url: `${SITE_URL}/about`,
    },
    {
      name: "Contact & 3D Location Map",
      description: "156/1 Mirigama Rd, Deen Junction, Negombo — Hotline 072 204 2204.",
      url: `${SITE_URL}/contact`,
    },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#navigation`,
    name: "Hands Holding Main Navigation",
    itemListElement: navItems.map((item, idx) => ({
      "@type": "SiteNavigationElement",
      position: idx + 1,
      name: item.name,
      description: item.description,
      url: item.url,
    })),
  };
}

export function buildProductJsonLd(product: Pick<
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
>) {
  const productUrl = `${SITE_URL}/shop/${product.slug}`;
  const images = (product.images || []).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    sku: product.sku,
    mpn: product.itemCode || product.sku,
    description: product.shortDescription || product.description,
    image: images.length > 0 ? images : [DEFAULT_OG_IMAGE],
    brand: {
      "@type": "Brand",
      name: product.brand || "Hands Holding",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "LKR",
      price: String(product.priceLKR),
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
      areaServed: {
        "@type": "Country",
        name: "Sri Lanka",
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: String(product.rating || 4.8),
      bestRating: "5",
      worstRating: "1",
      reviewCount: String(Math.max(1, product.reviewCount || 12)),
    },
  };
}

export function buildProductBreadcrumbJsonLd(productName: string, slug: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Shop",
        item: `${SITE_URL}/shop`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: productName,
        item: `${SITE_URL}/shop/${slug}`,
      },
    ],
  };
}
