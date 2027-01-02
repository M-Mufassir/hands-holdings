import type {
  Category as PrismaCategory,
  Product as PrismaProduct,
  Order as PrismaOrder,
  OrderItem as PrismaOrderItem,
  Customer as PrismaCustomer,
  Invoice as PrismaInvoice,
  InvoiceItem as PrismaInvoiceItem,
  ServiceInquiry as PrismaInquiry,
  PromoBanner as PrismaBanner,
  GalleryItem as PrismaGallery,
  OfferPopupConfig as PrismaPopup,
  OfferCampaign as PrismaOfferCampaign,
  SiteSettings as PrismaSettings,
  ApprovalRequest as PrismaApproval,
  CustomerReview as PrismaReview,
} from "@prisma/client";
import type {
  ApprovalActionType,
  ApprovalRequest,
  ApprovalStatus,
  Category,
  Customer,
  CustomerReview,
  DeliveryMethod,
  GalleryItem,
  HomepageDepartmentCard,
  InquiryStatus,
  Invoice,
  MarqueeBrand,
  OfferCampaign,
  OfferCampaignStatus,
  OfferPopupConfig,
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
  ReviewSource,
  ReviewStatus,
  ServiceInquiry,
  ServiceType,
  SiteContent,
} from "./types";
import {
  INITIAL_BRAND_MARQUEE,
  INITIAL_HOMEPAGE_DEPARTMENTS,
  INITIAL_PAGE_COPY,
  INITIAL_SITE_CONTENT,
} from "./seed-data";

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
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
    parentId: c.parentId ?? null,
    iconKey: c.iconKey || "cpu",
    sortOrder: c.sortOrder,
    description: c.description,
    shortTag: c.shortTag,
    image: c.image,
    featured: c.featured,
  };
}

export function serializeProduct(p: PrismaProduct): Product {
  return {
    id: p.id,
    itemCode: p.itemCode || "",
    sku: p.sku,
    name: p.name,
    slug: p.slug,
    categorySlug: p.categorySlug,
    brand: p.brand,
    priceLKR: p.priceLKR,
    compareAtLKR: p.compareAtLKR ?? undefined,
    priceOnRequest: Boolean(p.priceOnRequest),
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

export function serializeCustomer(c: PrismaCustomer): Customer {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    normalizedPhone: c.normalizedPhone,
    email: c.email ?? undefined,
    address: c.address,
    city: c.city,
    district: c.district,
    notes: c.notes ?? undefined,
    totalOrders: c.totalOrders,
    totalSpentLKR: c.totalSpentLKR,
    lastOrderAt: c.lastOrderAt ? c.lastOrderAt.toISOString() : undefined,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

export function serializeOrder(
  o: PrismaOrder & {
    items: PrismaOrderItem[];
    invoice?: { id: string; invoiceNumber: string } | null;
    customer?: { totalOrders: number } | null;
  }
): Order {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    source: o.source as Order["source"],
    customerId: o.customerId ?? undefined,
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
    paymentReceiptUrl: o.paymentReceiptUrl ?? undefined,
    isPriceRequest: Boolean(o.isPriceRequest),
    orderStatus: o.orderStatus as OrderStatus,
    items: o.items.map((i) => ({
      productId: i.productId,
      itemCode: i.itemCode || "",
      sku: i.sku,
      name: i.name,
      image: i.image,
      priceLKR: i.priceLKR,
      priceOnRequest: Boolean(i.priceOnRequest),
      quantity: i.quantity,
    })),
    subtotalLKR: o.subtotalLKR,
    discountLKR: o.discountLKR,
    promoCode: o.promoCode ?? undefined,
    deliveryFeeLKR: o.deliveryFeeLKR,
    totalLKR: o.totalLKR,
    invoiceId: o.invoice?.id ?? undefined,
    invoiceNumber: o.invoice?.invoiceNumber ?? undefined,
    customerOrderCount: o.customer?.totalOrders ?? undefined,
    createdAt: o.createdAt.toISOString(),
    isReadByAdmin: o.isReadByAdmin,
  };
}

export function serializeInvoice(
  inv: PrismaInvoice & {
    items: PrismaInvoiceItem[];
    order?: { orderNumber: string } | null;
  }
): Invoice {
  return {
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    orderId: inv.orderId ?? undefined,
    orderNumber: inv.order?.orderNumber ?? undefined,
    customerId: inv.customerId ?? undefined,
    customerName: inv.customerName,
    customerPhone: inv.customerPhone,
    customerEmail: inv.customerEmail ?? undefined,
    customerAddress: inv.customerAddress,
    district: inv.district,
    deliveryMethod: inv.deliveryMethod as DeliveryMethod,
    paymentMethod: inv.paymentMethod as PaymentMethod,
    paymentStatus: inv.paymentStatus as PaymentStatus,
    paymentReceiptUrl: inv.paymentReceiptUrl ?? undefined,
    subtotalLKR: inv.subtotalLKR,
    discountType: inv.discountType === "percent" ? "percent" : "fixed",
    discountValue: inv.discountValue,
    discountLKR: inv.discountLKR,
    deliveryFeeLKR: inv.deliveryFeeLKR,
    totalLKR: inv.totalLKR,
    notes: inv.notes ?? undefined,
    issuedBy: inv.issuedBy ?? undefined,
    items: inv.items.map((item) => ({
      id: item.id,
      productId: item.productId ?? undefined,
      itemCode: item.itemCode,
      sku: item.sku,
      name: item.name,
      quantity: item.quantity,
      originalPriceLKR: item.originalPriceLKR ?? undefined,
      unitPriceLKR: item.unitPriceLKR,
      totalLKR: item.totalLKR,
    })),
    createdAt: inv.createdAt.toISOString(),
    updatedAt: inv.updatedAt.toISOString(),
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
    layout: (["tall", "wide", "square"].includes(g.layout) ? g.layout : "auto") as GalleryItem["layout"],
  };
}

export function serializePopup(p: PrismaPopup): OfferPopupConfig {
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

export function serializeOfferCampaign(c: PrismaOfferCampaign): OfferCampaign {
  const status: OfferCampaignStatus =
    c.status === "active" || c.status === "draft" ? c.status : "paused";
  return {
    id: c.id,
    name: c.name,
    status,
    showOverlayText: c.showOverlayText,
    badgeText: c.badgeText,
    title: c.title,
    highlightText: c.highlightText,
    subtitle: c.subtitle,
    ctaText: c.ctaText,
    ctaLink: c.ctaLink,
    endDate: c.endDate,
    showCountdown: c.showCountdown,
    bannerImage: c.bannerImage,
    productIds: safeParseJson<string[]>(c.productIdsJson, []),
    lastUsedAt: c.lastUsedAt ? c.lastUsedAt.toISOString() : undefined,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

export function serializeSiteSettings(s: PrismaSettings): SiteContent {
  const parsedBrands = safeParseJson<MarqueeBrand[]>(s.brandMarqueeJson, []);
  const rawSocial = safeParseJson<Partial<SiteContent["socialLinks"]>>(s.socialLinksJson, {});
  const rawInvoice = safeParseJson<Partial<SiteContent["invoiceConfig"]>>(s.invoiceConfigJson, {});
  const rawCoords = safeParseJson<Partial<SiteContent["mapCoords"]>>(s.mapCoordsJson, {});
  const rawProdSettings = safeParseJson<Partial<SiteContent["productSettings"]>>(
    s.productSettingsJson,
    {}
  );
  const parsedDepartments = safeParseJson<HomepageDepartmentCard[]>(
    s.homepageDepartmentsJson,
    []
  );
  const rawPageCopy = safeParseJson<Partial<SiteContent["pageCopy"]>>(
    (s as PrismaSettings & { pageCopyJson?: string }).pageCopyJson,
    {}
  );
  const pageCopy: SiteContent["pageCopy"] = {
    ...INITIAL_PAGE_COPY,
    ...Object.fromEntries(
      Object.entries(rawPageCopy).filter(([, v]) => typeof v === "string" && v.trim().length > 0)
    ),
  };

  const socialLinks: SiteContent["socialLinks"] = {
    heading: rawSocial.heading || INITIAL_SITE_CONTENT.socialLinks.heading,
    subheading: rawSocial.subheading || INITIAL_SITE_CONTENT.socialLinks.subheading,
    facebook: { ...INITIAL_SITE_CONTENT.socialLinks.facebook, ...(rawSocial.facebook || {}) },
    instagram: { ...INITIAL_SITE_CONTENT.socialLinks.instagram, ...(rawSocial.instagram || {}) },
    whatsapp: { ...INITIAL_SITE_CONTENT.socialLinks.whatsapp, ...(rawSocial.whatsapp || {}) },
    tiktok: { ...INITIAL_SITE_CONTENT.socialLinks.tiktok, ...(rawSocial.tiktok || {}) },
  };

  const invoiceConfig: SiteContent["invoiceConfig"] = {
    ...INITIAL_SITE_CONTENT.invoiceConfig,
    ...rawInvoice,
  };

  const mapCoords: SiteContent["mapCoords"] = {
    lat:
      typeof rawCoords.lat === "number" && Number.isFinite(rawCoords.lat)
        ? rawCoords.lat
        : INITIAL_SITE_CONTENT.mapCoords.lat,
    lng:
      typeof rawCoords.lng === "number" && Number.isFinite(rawCoords.lng)
        ? rawCoords.lng
        : INITIAL_SITE_CONTENT.mapCoords.lng,
    plusCode: rawCoords.plusCode || INITIAL_SITE_CONTENT.mapCoords.plusCode,
  };

  const productSettings: SiteContent["productSettings"] = {
    ...INITIAL_SITE_CONTENT.productSettings,
    ...rawProdSettings,
    badges:
      Array.isArray(rawProdSettings.badges) && rawProdSettings.badges.length > 0
        ? rawProdSettings.badges
        : INITIAL_SITE_CONTENT.productSettings.badges,
    warrantyPresets:
      Array.isArray(rawProdSettings.warrantyPresets) && rawProdSettings.warrantyPresets.length > 0
        ? rawProdSettings.warrantyPresets
        : INITIAL_SITE_CONTENT.productSettings.warrantyPresets,
    brandPresets:
      Array.isArray(rawProdSettings.brandPresets) && rawProdSettings.brandPresets.length > 0
        ? rawProdSettings.brandPresets
        : INITIAL_SITE_CONTENT.productSettings.brandPresets,
  };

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
    logoUrl: s.logoUrl || "",
    shopIntroTitle: s.shopIntroTitle,
    shopIntroBody: s.shopIntroBody,
    storeName: s.storeName,
    tagline: s.tagline,
    whatsappNumber: s.whatsappNumber,
    serviceWhatsappNumber: s.serviceWhatsappNumber || INITIAL_SITE_CONTENT.serviceWhatsappNumber,
    secondaryPhone: s.secondaryPhone,
    servicePhone: s.servicePhone,
    altMobile: s.altMobile,
    email: s.email,
    salesEmail: s.salesEmail || INITIAL_SITE_CONTENT.salesEmail,
    websiteUrl: s.websiteUrl || INITIAL_SITE_CONTENT.websiteUrl,
    footerAbout: s.footerAbout || INITIAL_SITE_CONTENT.footerAbout,
    address: s.address,
    openingHours: s.openingHours,
    deliveryRates: safeParseJson(s.deliveryRatesJson, INITIAL_SITE_CONTENT.deliveryRates),
    bankDetails: safeParseJson(s.bankDetailsJson, INITIAL_SITE_CONTENT.bankDetails),
    brandMarquee: parsedBrands.length > 0 ? parsedBrands : INITIAL_BRAND_MARQUEE,
    socialLinks,
    invoiceConfig,
    mapCoords,
    productSettings,
    homepageDepartments:
      parsedDepartments.length > 0 ? parsedDepartments : INITIAL_HOMEPAGE_DEPARTMENTS,
    pageCopy,
  };
}

export function serializeApproval(a: PrismaApproval): ApprovalRequest {
  return {
    id: a.id,
    requestNumber: a.requestNumber,
    actionType: a.actionType as ApprovalActionType,
    targetEntity: a.targetEntity,
    summary: a.summary,
    payload: safeParseJson<Record<string, unknown>>(a.payloadJson, {}),
    previous: a.previousJson ? safeParseJson<Record<string, unknown>>(a.previousJson, {}) : null,
    status: a.status as ApprovalStatus,
    requestedBy: a.requestedBy,
    reviewedBy: a.reviewedBy ?? undefined,
    reviewNote: a.reviewNote ?? undefined,
    createdAt: a.createdAt.toISOString(),
    reviewedAt: a.reviewedAt ? a.reviewedAt.toISOString() : undefined,
  };
}

export function serializeReview(r: PrismaReview): CustomerReview {
  return {
    id: r.id,
    authorName: r.authorName,
    authorRole: r.authorRole || "Verified Customer",
    rating: Math.min(5, Math.max(1, r.rating || 5)),
    comment: r.comment,
    source: (r.source === "google" ? "google" : "website") as ReviewSource,
    status: (r.status === "approved" || r.status === "rejected"
      ? r.status
      : "pending") as ReviewStatus,
    featured: Boolean(r.featured),
    reviewedBy: r.reviewedBy ?? undefined,
    createdAt: r.createdAt.toISOString(),
  };
}
