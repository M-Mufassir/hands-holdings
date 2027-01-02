export type ProductStatus = "active" | "draft" | "out_of_stock";
export type ProductAvailability = "in_stock" | "low_stock" | "pre_order";
export type AdminRole = "SUPER_ADMIN" | "ADMIN";

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  iconKey?: string;
  sortOrder?: number;
  description: string;
  shortTag: string;
  image: string;
  featured: boolean;
}

export interface Product {
  id: string;
  itemCode: string;
  sku: string;
  name: string;
  slug: string;
  categorySlug: string;
  brand: string;
  priceLKR: number;
  compareAtLKR?: number;
  priceOnRequest?: boolean;
  stock: number;
  status: ProductStatus;
  availability: ProductAvailability;
  badge?: string;
  featured: boolean;
  christmasDeal: boolean;
  warranty: string;
  shortDescription: string;
  description: string;
  images: string[];
  specs: ProductSpec[];
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | "quote_requested"
  | "quote_sent"
  | "pending"
  | "confirmed"
  | "packed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "COD" | "BANK_TRANSFER" | "CARD";
export type PaymentStatus = "awaiting_quote" | "pending" | "paid" | "slip_uploaded" | "partial";
export type DeliveryMethod = "delivery" | "pickup";

export interface OrderItem {
  productId: string;
  itemCode?: string;
  sku: string;
  name: string;
  image: string;
  priceLKR: number;
  priceOnRequest?: boolean;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  source: "storefront" | "whatsapp" | "express";
  customerId?: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  district: string;
  deliveryMethod: DeliveryMethod;
  deliveryDate?: string;
  deliveryNotes?: string;
  courier?: string;
  trackingNumber?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReceiptUrl?: string;
  isPriceRequest?: boolean;
  orderStatus: OrderStatus;
  items: OrderItem[];
  subtotalLKR: number;
  discountLKR: number;
  promoCode?: string;
  deliveryFeeLKR: number;
  totalLKR: number;
  invoiceId?: string;
  invoiceNumber?: string;
  customerOrderCount?: number;
  createdAt: string;
  isReadByAdmin: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  normalizedPhone: string;
  email?: string;
  address: string;
  city: string;
  district: string;
  notes?: string;
  totalOrders: number;
  totalSpentLKR: number;
  lastOrderAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  id?: string;
  productId?: string;
  itemCode: string;
  sku: string;
  name: string;
  quantity: number;
  originalPriceLKR?: number;
  unitPriceLKR: number;
  totalLKR: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId?: string;
  orderNumber?: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress: string;
  district: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReceiptUrl?: string;
  subtotalLKR: number;
  discountType: "fixed" | "percent";
  discountValue: number;
  discountLKR: number;
  deliveryFeeLKR: number;
  totalLKR: number;
  notes?: string;
  issuedBy?: string;
  items: InvoiceItem[];
  createdAt: string;
  updatedAt: string;
}

export type ServiceType =
  | "ELEVATOR"
  | "ESCALATOR"
  | "TRAVELATOR"
  | "DUMBWAITER"
  | "HYDRAULIC_PLATFORM"
  | "CAR_PARKING"
  | "COMMERCIAL_AC"
  | "RESIDENTIAL_AC"
  | "GENERAL_INQUIRY";

export type RequestType =
  | "NEW_INSTALL"
  | "MODERNIZATION"
  | "MAINTENANCE"
  | "URGENT_REPAIR"
  | "CONSULTATION";

export type InquiryStatus =
  | "new"
  | "site_visit"
  | "quoted"
  | "approved"
  | "completed";

export interface ServiceInquiry {
  id: string;
  ticketNumber: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  region: "Sri Lanka" | "Maldives" | "U.A.E";
  serviceType: ServiceType;
  requestType: RequestType;
  projectLocation: string;
  floorsOrCapacity?: string;
  details: string;
  status: InquiryStatus;
  assignedTeam?: string;
  adminNotes?: string;
  createdAt: string;
  isReadByAdmin: boolean;
}

export interface OfferPopupConfig {
  enabled: boolean;
  showOverlayText: boolean;
  badgeText: string;
  title: string;
  highlightText: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  endDate: string;
  showCountdown: boolean;
  bannerImage: string;
}

// Backward-compatible alias
export type ChristmasPopupConfig = OfferPopupConfig;

export type OfferCampaignStatus = "active" | "paused" | "draft";

export interface OfferCampaign {
  id: string;
  name: string;
  status: OfferCampaignStatus;
  showOverlayText: boolean;
  badgeText: string;
  title: string;
  highlightText: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  endDate: string;
  showCountdown: boolean;
  bannerImage: string;
  productIds: string[];
  lastUsedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfferDeal {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  discountType: "percentage" | "fixed" | "free_delivery";
  discountValue: number;
  minOrderLKR: number;
  badge: string;
  validUntil: string;
  active: boolean;
  accentColor: "crimson" | "emerald" | "obsidian" | "amber";
  bannerImage?: string;
}

export interface PromoBanner {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  active: boolean;
  position: "hero" | "mid_page";
}

export interface GalleryItem {
  id: string;
  title: string;
  category: "Showroom & Arrivals" | "Lighting & Cooling" | "Tools & Robotics" | "Engineering & AC";
  caption: string;
  image: string;
  /** Tile shape in the masonry gallery. "auto" keeps the image's natural proportion. */
  layout?: "auto" | "tall" | "wide" | "square";
}

export type BrandIconKey =
  | "arduino"
  | "esp32"
  | "raspberry"
  | "chip"
  | "sharp"
  | "led"
  | "solar"
  | "fan"
  | "welder"
  | "bolt"
  | "meter"
  | "sensor";

export interface MarqueeBrand {
  id: string;
  name: string;
  category: string;
  iconKey: BrandIconKey;
  customIconUrl?: string;
  accentColor: string;
  active: boolean;
}

export interface DeliveryRates {
  negombo: number;
  colombo: number;
  islandWide: number;
  freeThreshold: number;
  freeDeliveryEnabled?: boolean;
}

export interface SocialChannel {
  enabled: boolean;
  label: string;
  handle: string;
  subtitle: string;
  url: string;
}

export interface SocialLinksConfig {
  heading: string;
  subheading: string;
  facebook: SocialChannel;
  instagram: SocialChannel;
  whatsapp: {
    enabled: boolean;
    label: string;
    handle: string;
    subtitle: string;
  };
  tiktok: SocialChannel;
}

export interface InvoiceTemplateConfig {
  documentTitle: string;
  taglineLine1: string;
  taglineLine2: string;
  defaultSalesPerson: string;
  termsLine1: string;
  termsLine2: string;
  footerNote: string;
}

export interface MapCoordsConfig {
  lat: number;
  lng: number;
  plusCode: string;
}

export type BadgeColorTone = "crimson" | "obsidian" | "amber" | "indigo" | "emerald" | "violet";

export interface ProductBadgeOption {
  id: string;
  label: string;
  tone: BadgeColorTone;
  active: boolean;
}

export interface ProductSettingsConfig {
  badges: ProductBadgeOption[];
  warrantyPresets: string[];
  defaultWarranty: string;
  defaultSkuPrefix: string;
  defaultStock: number;
  defaultStatus: ProductStatus;
  defaultPriceOnRequest?: boolean;
  lowStockThreshold: number;
  brandPresets: string[];
}

export type DepartmentColorTheme =
  | "crimson-ember"
  | "cyber-cyan"
  | "royal-violet"
  | "amber-solar"
  | "emerald-volt"
  | "cobalt-tech"
  | "rose-plasma"
  | "teal-matrix";

export interface HomepageDepartmentCard {
  id: string;
  categorySlug: string;
  title: string;
  shortTag: string;
  description: string;
  colorTheme: DepartmentColorTheme;
  size: "wide" | "compact";
  redirectUrl: string;
  active: boolean;
  sortOrder: number;
}

export interface PageCopyConfig {
  homeClosingLine: string;
  shopBadge: string;
  shopTitle: string;
  shopSubtitle: string;
  servicesBadge: string;
  servicesTitle: string;
  servicesSubtitle: string;
  servicesAcIntro: string;
  servicesElevatorIntro: string;
  galleryBadge: string;
  galleryTitle: string;
  gallerySubtitle: string;
  aboutBadge: string;
  aboutTitle: string;
  aboutIntro: string;
  aboutCategoriesBanner: string;
  aboutWhyChooseIntro: string;
  aboutTechPillarIntro: string;
  contactBadge: string;
  contactTitle: string;
  contactSubtitle: string;
}

export interface SiteContent {
  announcementEnabled: boolean;
  announcementText: string;
  announcementCta: string;
  announcementLink: string;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroVideo: string;
  heroImage: string;
  logoUrl: string;
  shopIntroTitle: string;
  shopIntroBody: string;
  storeName: string;
  tagline: string;
  whatsappNumber: string; // Internal Orders Redirect WhatsApp (hidden publicly)
  serviceWhatsappNumber: string; // Services WhatsApp (072 204 2204 -> 94722042204)
  secondaryPhone: string; // Hotline (031 22 85288)
  servicePhone: string;
  altMobile: string;
  email: string;
  salesEmail: string;
  websiteUrl: string;
  footerAbout: string;
  address: string;
  openingHours: string;
  deliveryRates: DeliveryRates;
  bankDetails: {
    bankName: string;
    branch: string;
    accountName: string;
    accountNumber: string;
  };
  brandMarquee: MarqueeBrand[];
  socialLinks: SocialLinksConfig;
  invoiceConfig: InvoiceTemplateConfig;
  mapCoords: MapCoordsConfig;
  productSettings: ProductSettingsConfig;
  homepageDepartments: HomepageDepartmentCard[];
  pageCopy: PageCopyConfig;
}

export type ApprovalActionType =
  | "OFFER_POPUP"
  | "OFFER_PRODUCT"
  | "OFFER_CAMPAIGN_CREATE"
  | "OFFER_CAMPAIGN_UPDATE"
  | "OFFER_CAMPAIGN_ACTIVATE"
  | "OFFER_CAMPAIGN_PAUSE"
  | "OFFER_CAMPAIGN_DELETE"
  | "LOGO_BRANDING"
  | "SITE_SETTINGS"
  | "HERO_CONTENT"
  | "BRAND_MARQUEE"
  | "HOMEPAGE_DEPARTMENTS"
  | "PROMO_BANNER_CREATE"
  | "PROMO_BANNER_UPDATE"
  | "PROMO_BANNER_DELETE"
  | "INVOICE_PRICE_OVERRIDE";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ApprovalRequest {
  id: string;
  requestNumber: string;
  actionType: ApprovalActionType;
  targetEntity: string;
  summary: string;
  payload: Record<string, unknown>;
  previous?: Record<string, unknown> | null;
  status: ApprovalStatus;
  requestedBy: string;
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface AdminAccountInfo {
  id: string;
  username: string;
  role: AdminRole;
  createdAt: string;
}

export type ReviewSource = "google" | "website";
export type ReviewStatus = "approved" | "pending" | "rejected";

export interface CustomerReview {
  id: string;
  authorName: string;
  authorRole: string;
  rating: number;
  comment: string;
  source: ReviewSource;
  status: ReviewStatus;
  featured: boolean;
  reviewedBy?: string;
  createdAt: string;
}

export type LaunchStatus = "locked" | "ceremony_ready" | "live";

export type LaunchRibbonTheme =
  | "champagne-gold"
  | "royal-crimson-gold"
  | "pearl-gold";

export interface LaunchConfig {
  status: LaunchStatus;
  eventBadge: string;
  invitationHeading: string;
  invitationSubheading: string;
  launchDateISO: string;
  launchDateLabel: string;
  venueLabel: string;
  chiefGuestName: string;
  chiefGuestTitle: string;
  chiefGuestDescription: string;
  welcomeMessage: string;
  ribbonTheme: LaunchRibbonTheme;
  soundEnabled: boolean;
  stageOnlyMode: boolean;
  stageKey: string;
  ceremonyEpoch?: string;
  ceremonyCutCount?: number;
  launchedAt?: string;
  launchedBy?: string;
  engagementRailEnabled: boolean;
  launchWeekBannerEnabled: boolean;
  launchWeekBadge: string;
  launchWeekTitle: string;
  launchWeekMessage: string;
}

export interface PublicLaunchConfig extends Omit<LaunchConfig, "stageKey"> {
  canCutRibbon: boolean;
}

export type PageCommentKind = "comment" | "suggestion" | "wish";

export interface PageCommentItem {
  id: string;
  pageKey: string;
  authorName: string;
  kind: PageCommentKind;
  message: string;
  createdAt: string;
}
