export type ProductStatus = "active" | "draft" | "out_of_stock";
export type ProductAvailability = "in_stock" | "low_stock" | "pre_order";

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortTag: string;
  image: string;
  featured: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  categorySlug: string;
  brand: string;
  priceLKR: number;
  compareAtLKR?: number;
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
  | "pending"
  | "confirmed"
  | "packed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "COD" | "BANK_TRANSFER" | "CARD";
export type PaymentStatus = "pending" | "paid" | "slip_uploaded";
export type DeliveryMethod = "delivery" | "pickup";

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  priceLKR: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  source: "storefront" | "whatsapp" | "express";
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
  orderStatus: OrderStatus;
  items: OrderItem[];
  subtotalLKR: number;
  discountLKR: number;
  promoCode?: string;
  deliveryFeeLKR: number;
  totalLKR: number;
  createdAt: string;
  isReadByAdmin: boolean;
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

export interface ChristmasPopupConfig {
  enabled: boolean;
  badgeText: string;
  title: string;
  highlightText: string;
  subtitle: string;
  promoCode: string;
  discountPercent: number;
  ctaText: string;
  ctaLink: string;
  endDate: string;
  theme: "emerald_gold" | "crimson_festive" | "midnight_luxury";
  bannerImage: string;
  featuredPerks: string[];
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
}

export interface DeliveryRates {
  negombo: number;
  colombo: number;
  islandWide: number;
  freeThreshold: number;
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
  heroImage: string;
  shopIntroTitle: string;
  shopIntroBody: string;
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  secondaryPhone: string;
  servicePhone: string;
  altMobile: string;
  email: string;
  address: string;
  openingHours: string;
  deliveryRates: DeliveryRates;
  bankDetails: {
    bankName: string;
    branch: string;
    accountName: string;
    accountNumber: string;
  };
}
