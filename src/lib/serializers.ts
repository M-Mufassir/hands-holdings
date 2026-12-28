import type {
  Category as PrismaCategory,
  Product as PrismaProduct,
  Order as PrismaOrder,
  OrderItem as PrismaOrderItem,
  ServiceInquiry as PrismaInquiry,
  PromoBanner as PrismaBanner,
  GalleryItem as PrismaGallery,
  OfferPopupConfig as PrismaPopup,
  SiteSettings as PrismaSettings,
} from "@prisma/client";
import type {
  Category,
  ChristmasPopupConfig,
  DeliveryMethod,
  GalleryItem,
  InquiryStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductAvailability,
  ProductSpec,
  ProductStatus,
  PromoBanner,
  RequestType,
  ServiceInquiry,
  ServiceType,
  SiteContent,
} from "./types";
import { INITIAL_SITE_CONTENT } from "./seed-data";

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function serializeCategory(c: PrismaCategory): Category {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    shortTag: c.shortTag,
    image: c.image,
    featured: c.featured,
  };
}

export function serializeProduct(p: PrismaProduct): Product {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    slug: p.slug,
    categorySlug: p.categorySlug,
    brand: p.brand,
    priceLKR: p.priceLKR,
    compareAtLKR: p.compareAtLKR ?? undefined,
    stock: p.stock,
    status: p.status as ProductStatus,
    availability: p.availability as ProductAvailability,
    badge: p.badge || "",
    featured: p.featured,
    christmasDeal: p.christmasDeal,
    warranty: p.warranty,
    shortDescription: p.shortDescription,
    description: p.description,
    images: safeParseJson<string[]>(p.imagesJson, []),
    specs: safeParseJson<ProductSpec[]>(p.specsJson, []),
    rating: p.rating,
    reviewCount: p.reviewCount,
    createdAt: p.createdAt.toISOString(),
  };
}

export function serializeOrder(o: PrismaOrder & { items: PrismaOrderItem[] }): Order {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    source: o.source as Order["source"],
    customerName: o.customerName,
    phone: o.phone,
    email: o.email ?? undefined,
    address: o.address,
    city: o.city,
    district: o.district,
    deliveryMethod: o.deliveryMethod as DeliveryMethod,
    deliveryDate: o.deliveryDate ?? undefined,
    deliveryNotes: o.deliveryNotes ?? undefined,
    courier: o.courier ?? undefined,
    trackingNumber: o.trackingNumber ?? undefined,
    paymentMethod: o.paymentMethod as PaymentMethod,
    paymentStatus: o.paymentStatus as PaymentStatus,
    orderStatus: o.orderStatus as OrderStatus,
    items: o.items.map((i) => ({
      productId: i.productId,
      sku: i.sku,
      name: i.name,
      image: i.image,
      priceLKR: i.priceLKR,
      quantity: i.quantity,
    })),
    subtotalLKR: o.subtotalLKR,
    discountLKR: o.discountLKR,
    promoCode: o.promoCode ?? undefined,
    deliveryFeeLKR: o.deliveryFeeLKR,
    totalLKR: o.totalLKR,
    createdAt: o.createdAt.toISOString(),
    isReadByAdmin: o.isReadByAdmin,
  };
}

export function serializeInquiry(i: PrismaInquiry): ServiceInquiry {
  return {
    id: i.id,
    ticketNumber: i.ticketNumber,
    companyName: i.companyName,
    contactPerson: i.contactPerson,
    phone: i.phone,
    email: i.email,
    region: i.region as ServiceInquiry["region"],
    serviceType: i.serviceType as ServiceType,
    requestType: i.requestType as RequestType,
    projectLocation: i.projectLocation,
    floorsOrCapacity: i.floorsOrCapacity ?? undefined,
    details: i.details,
    status: i.status as InquiryStatus,
    assignedTeam: i.assignedTeam ?? undefined,
    adminNotes: i.adminNotes ?? undefined,
    createdAt: i.createdAt.toISOString(),
    isReadByAdmin: i.isReadByAdmin,
  };
}

export function serializeBanner(b: PrismaBanner): PromoBanner {
  return {
    id: b.id,
    tag: b.tag,
    title: b.title,
    subtitle: b.subtitle,
    ctaText: b.ctaText,
    ctaLink: b.ctaLink,
    image: b.image,
    active: b.active,
    position: b.position as PromoBanner["position"],
  };
}

export function serializeGallery(g: PrismaGallery): GalleryItem {
  return {
    id: g.id,
    title: g.title,
    category: g.category as GalleryItem["category"],
    caption: g.caption,
    image: g.image,
  };
}

export function serializePopup(p: PrismaPopup): ChristmasPopupConfig {
  return {
    enabled: p.enabled,
    showOverlayText: p.showOverlayText,
    badgeText: p.badgeText,
    title: p.title,
    highlightText: p.highlightText,
    subtitle: p.subtitle,
    ctaText: p.ctaText,
    ctaLink: p.ctaLink,
    endDate: p.endDate,
    showCountdown: p.showCountdown,
    bannerImage: p.bannerImage,
  };
}

export function serializeSiteSettings(s: PrismaSettings): SiteContent {
  return {
    announcementEnabled: s.announcementEnabled,
    announcementText: s.announcementText,
    announcementCta: s.announcementCta,
    announcementLink: s.announcementLink,
    heroBadge: s.heroBadge,
    heroTitle: s.heroTitle,
    heroHighlight: s.heroHighlight,
    heroSubtitle: s.heroSubtitle,
    heroPrimaryCta: s.heroPrimaryCta,
    heroSecondaryCta: s.heroSecondaryCta,
    heroVideo: s.heroVideo,
    heroImage: s.heroImage,
    shopIntroTitle: s.shopIntroTitle,
    shopIntroBody: s.shopIntroBody,
    storeName: s.storeName,
    tagline: s.tagline,
    whatsappNumber: s.whatsappNumber,
    secondaryPhone: s.secondaryPhone,
    servicePhone: s.servicePhone,
    altMobile: s.altMobile,
    email: s.email,
    address: s.address,
    openingHours: s.openingHours,
    deliveryRates: safeParseJson(s.deliveryRatesJson, INITIAL_SITE_CONTENT.deliveryRates),
    bankDetails: safeParseJson(s.bankDetailsJson, INITIAL_SITE_CONTENT.bankDetails),
  };
}
