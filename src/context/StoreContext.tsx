"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { prepareImageForUpload } from "@/lib/client-image-prep";
import {
  AdminAccountInfo,
  AdminRole,
  ApprovalRequest,
  CartItem,
  Category,
  ChristmasPopupConfig,
  Customer,
  CustomerReview,
  GalleryItem,
  Invoice,
  InvoiceItem,
  OfferCampaign,
  OfferDeal,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductSettingsConfig,
  PromoBanner,
  ServiceInquiry,
  SiteContent,
} from "@/lib/types";
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SITE_CONTENT,
} from "@/lib/seed-data";

const CART_STORAGE_KEY = "hh_customer_cart_v1";

interface ToastState {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

export interface UploadResult {
  url: string;
  kind: "image" | "video";
  storage?: "cloudinary" | "local";
  galleryItem?: GalleryItem | null;
  originalBytes: number;
  optimizedBytes: number;
  savingsPercent: number;
}

export interface UploadMediaOptions {
  addToGallery?: boolean;
  galleryTitle?: string;
  galleryCategory?: GalleryItem["category"];
  galleryCaption?: string;
}

interface CreateOrderInput {
  source: "storefront" | "whatsapp" | "express";
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  district: string;
  deliveryMethod: "delivery" | "pickup";
  deliveryDate?: string;
  deliveryNotes?: string;
  paymentMethod: "COD" | "BANK_TRANSFER" | "CARD";
  paymentStatus?: PaymentStatus;
  paymentReceiptUrl?: string;
  isPriceRequest?: boolean;
  items: Order["items"];
  subtotalLKR: number;
  discountLKR: number;
  promoCode?: string;
  deliveryFeeLKR: number;
  totalLKR: number;
}

export interface SubmitOrderResult {
  ok: boolean;
  order?: Order;
  invoice?: Invoice;
  isExistingCustomer?: boolean;
  error?: string;
}

export interface InvoiceMutationInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress: string;
  district: string;
  deliveryMethod: "delivery" | "pickup";
  paymentMethod: "COD" | "BANK_TRANSFER" | "CARD";
  paymentStatus: PaymentStatus;
  paymentReceiptUrl?: string;
  discountType: "fixed" | "percent";
  discountValue: number;
  deliveryFeeLKR: number;
  notes?: string;
  unpaidReason?: string;
  items: InvoiceItem[];
}

interface CreateInquiryInput {
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  region: "Sri Lanka" | "Maldives" | "U.A.E";
  serviceType: ServiceInquiry["serviceType"];
  requestType: ServiceInquiry["requestType"];
  projectLocation: string;
  floorsOrCapacity?: string;
  details: string;
}

interface StoreContextValue {
  hydrated: boolean;
  adminUser: { username: string; role: AdminRole } | null;
  systemStatus: { database: string; storage: string; region: string } | null;
  isSuperAdmin: boolean;
  adminUsers: AdminAccountInfo[];
  approvals: ApprovalRequest[];
  pendingApprovalsCount: number;
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  invoices: Invoice[];
  customers: Customer[];
  inquiries: ServiceInquiry[];
  christmasPopup: ChristmasPopupConfig;
  offerCampaigns: OfferCampaign[];
  activeOfferCampaign: OfferCampaign | null;
  lastUsedOfferCampaign: OfferCampaign | null;
  offers: OfferDeal[];
  banners: PromoBanner[];
  gallery: GalleryItem[];
  reviews: CustomerReview[];
  pendingReviewsCount: number;
  siteContent: SiteContent;

  // UI overlays
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  christmasModalOpen: boolean;
  setChristmasModalOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  toast: ToastState | null;
  showToast: (message: string, type?: "success" | "info" | "error") => void;

  // Sync & Media Upload
  refreshStorefront: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  uploadMedia: (
    file: File,
    folder?: string,
    options?: UploadMediaOptions
  ) => Promise<UploadResult | null>;
  uploadPaymentReceipt: (file: File) => Promise<{ url: string; kind: "image" | "pdf" } | null>;

  // Cart
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartHasPriceOnRequest: boolean;

  // Orders, Invoices, Customers & Inquiries
  submitOrder: (input: CreateOrderInput) => Promise<SubmitOrderResult>;
  createOrder: (input: CreateOrderInput) => Order;
  sendOrderQuote: (
    orderId: string,
    payload: {
      items: {
        productId?: string;
        itemCode?: string;
        sku?: string;
        name: string;
        image?: string;
        quantity: number;
        unitPriceLKR: number;
      }[];
      discountType?: "fixed" | "percent";
      discountValue?: number;
      deliveryFeeLKR?: number;
      notes?: string;
    }
  ) => Promise<{ ok: boolean; order?: Order; invoice?: Invoice; error?: string }>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderPaymentStatus: (orderId: string, status: PaymentStatus) => void;
  updateOrderDelivery: (
    orderId: string,
    patch: { courier?: string; trackingNumber?: string; deliveryDate?: string; deliveryNotes?: string }
  ) => void;
  markOrderRead: (orderId: string) => void;
  markAllOrdersRead: () => void;
  unreadOrdersCount: number;

  createInvoice: (input: InvoiceMutationInput) => Promise<Invoice | null>;
  updateInvoice: (id: string, patch: Partial<InvoiceMutationInput>) => Promise<Invoice | null>;
  requestInvoicePriceOverride: (
    invoiceId: string,
    payload: {
      itemId?: string;
      itemCode?: string;
      itemName?: string;
      requestedPriceLKR: number;
      reason?: string;
    }
  ) => Promise<{ ok: boolean; pendingApproval?: boolean; invoice?: Invoice; error?: string }>;
  deleteInvoice: (id: string) => Promise<boolean>;

  saveCustomer: (input: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    city?: string;
    district?: string;
    notes?: string;
  }) => Promise<Customer | null>;
  updateCustomer: (id: string, patch: Partial<Customer>) => Promise<Customer | null>;
  deleteCustomer: (id: string) => Promise<boolean>;
  lookupCustomerByPhone: (
    phone: string
  ) => Promise<{ exists: boolean; customer: Customer | null; orders: Order[]; invoices: Invoice[] }>;

  createInquiry: (input: CreateInquiryInput) => ServiceInquiry;
  updateInquiry: (
    id: string,
    patch: Partial<Pick<ServiceInquiry, "status" | "assignedTeam" | "adminNotes" | "isReadByAdmin">>
  ) => void;
  unreadInquiriesCount: number;

  // Admin Products & Categories CRUD
  addProduct: (product: Omit<Product, "id" | "createdAt" | "slug"> & { slug?: string }) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  bulkUpdateProductPricing: (priceOnRequest: boolean, productIds?: string[]) => Promise<boolean>;
  updateOfferProduct: (id: string, patch: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => void;
  duplicateProduct: (id: string) => void;
  addCategory: (input: {
    name: string;
    slug?: string;
    parentId?: string | null;
    iconKey?: string;
    description?: string;
    shortTag?: string;
    image?: string;
    featured?: boolean;
    sortOrder?: number;
  }) => Promise<{ ok: boolean; error?: string; category?: Category }>;
  updateCategory: (
    id: string,
    patch: Partial<Category>
  ) => Promise<{ ok: boolean; error?: string; category?: Category }>;
  deleteCategory: (
    id: string,
    reassignToSlug?: string
  ) => Promise<{ ok: boolean; error?: string; reassignedProducts?: number }>;
  updateProductSettings: (settings: ProductSettingsConfig) => Promise<boolean>;

  // Admin Content, Popup, Offer Campaigns, Banners, Gallery (RBAC-aware: ADMIN -> Approval Queue, SUPER_ADMIN -> Live)
  updateSiteContent: (patch: Partial<SiteContent>) => Promise<void>;
  updateChristmasPopup: (patch: Partial<ChristmasPopupConfig>) => Promise<void>;
  createOfferCampaign: (
    input: Partial<Omit<OfferCampaign, "id" | "createdAt" | "updatedAt">> & { title: string }
  ) => Promise<{ ok: boolean; pendingApproval?: boolean; campaign?: OfferCampaign }>;
  updateOfferCampaign: (
    id: string,
    patch: Partial<Omit<OfferCampaign, "id" | "createdAt" | "updatedAt">>
  ) => Promise<{ ok: boolean; pendingApproval?: boolean; campaign?: OfferCampaign }>;
  activateOfferCampaign: (id: string) => Promise<{ ok: boolean; pendingApproval?: boolean }>;
  pauseOfferCampaign: (id: string) => Promise<{ ok: boolean; pendingApproval?: boolean }>;
  pauseAllOffers: () => Promise<{ ok: boolean; pendingApproval?: boolean }>;
  deleteOfferCampaign: (id: string) => Promise<{ ok: boolean; pendingApproval?: boolean }>;
  addBanner: (banner: Omit<PromoBanner, "id">) => Promise<void>;
  updateBanner: (id: string, patch: Partial<PromoBanner>) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  addGalleryItem: (item: Omit<GalleryItem, "id">) => Promise<void>;
  updateGalleryItem: (id: string, patch: Partial<Omit<GalleryItem, "id">>) => Promise<void>;
  deleteGalleryItem: (id: string) => void;

  // Customer Reviews (Public submit -> Pending; Admin approve/reject/add/delete)
  submitPublicReview: (input: {
    authorName: string;
    authorRole?: string;
    rating: number;
    comment: string;
  }) => Promise<{ ok: boolean; error?: string; message?: string }>;
  addAdminReview: (input: {
    authorName: string;
    authorRole?: string;
    rating: number;
    comment: string;
    source?: "google" | "website";
    featured?: boolean;
  }) => Promise<boolean>;
  updateReview: (
    id: string,
    patch: Partial<
      Pick<
        CustomerReview,
        "authorName" | "authorRole" | "rating" | "comment" | "source" | "status" | "featured"
      >
    >
  ) => Promise<boolean>;
  deleteReview: (id: string) => Promise<boolean>;

  // Approvals & Admin Team (Super Admin)
  approveRequest: (id: string, reviewNote?: string) => Promise<boolean>;
  rejectRequest: (id: string, reviewNote?: string) => Promise<boolean>;
  withdrawApproval: (id: string) => Promise<boolean>;
  createAdminAccount: (input: {
    username: string;
    password: string;
    role: AdminRole;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") && pathname !== "/admin/login";

  const [hydrated, setHydrated] = useState(false);
  const [adminUser, setAdminUser] = useState<{ username: string; role: AdminRole } | null>(null);
  const [systemStatus, setSystemStatus] = useState<{
    database: string;
    storage: string;
    region: string;
  } | null>(null);
  const [adminUsers, setAdminUsers] = useState<AdminAccountInfo[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);

  const storefrontLoadedRef = useRef(false);
  const adminLoadedRef = useRef(false);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inquiries, setInquiries] = useState<ServiceInquiry[]>([]);
  const [christmasPopup, setChristmasPopup] =
    useState<ChristmasPopupConfig>(INITIAL_CHRISTMAS_POPUP);
  const [offerCampaigns, setOfferCampaigns] = useState<OfferCampaign[]>([]);
  const [offers] = useState<OfferDeal[]>(INITIAL_OFFERS);
  const [banners, setBanners] = useState<PromoBanner[]>(INITIAL_BANNERS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [siteContent, setSiteContent] = useState<SiteContent>(INITIAL_SITE_CONTENT);

  const [cartOpen, setCartOpen] = useState(false);
  const [christmasModalOpen, setChristmasModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const isSuperAdmin = adminUser?.role === "SUPER_ADMIN";

  const showToast = useCallback(
    (message: string, type: "success" | "info" | "error" = "success") => {
      const id = Date.now();
      setToast({ id, message, type });
      setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 4200);
    },
    []
  );

  // Hydrate customer cart from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  // Fetch public storefront data (uses Vercel Edge CDN cache — 60s s-maxage / 5m SWR)
  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch("/api/storefront");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.banners)) setBanners(data.banners);
      if (Array.isArray(data.gallery)) setGallery(data.gallery);
      if (Array.isArray(data.reviews)) setReviews(data.reviews);
      if (data.christmasPopup) setChristmasPopup(data.christmasPopup);
      if (Array.isArray(data.offerCampaigns)) setOfferCampaigns(data.offerCampaigns);
      if (data.siteContent) setSiteContent(data.siteContent);
      storefrontLoadedRef.current = true;
    } catch {
      // fallback to initial data
    } finally {
      setHydrated(true);
    }
  }, []);

  // Fetch authenticated Admin dataset (always live, never CDN cached)
  const refreshAdminData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/bootstrap", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) setAdminUser(data.user);
      if (data.systemStatus) setSystemStatus(data.systemStatus);
      if (Array.isArray(data.adminUsers)) setAdminUsers(data.adminUsers);
      if (Array.isArray(data.approvals)) setApprovals(data.approvals);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.orders)) setOrders(data.orders);
      if (Array.isArray(data.invoices)) setInvoices(data.invoices);
      if (Array.isArray(data.customers)) setCustomers(data.customers);
      if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
      if (Array.isArray(data.banners)) setBanners(data.banners);
      if (Array.isArray(data.gallery)) setGallery(data.gallery);
      if (Array.isArray(data.reviews)) setReviews(data.reviews);
      if (data.christmasPopup) setChristmasPopup(data.christmasPopup);
      if (Array.isArray(data.offerCampaigns)) setOfferCampaigns(data.offerCampaigns);
      if (data.siteContent) setSiteContent(data.siteContent);
      adminLoadedRef.current = true;
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  // Fetch once per session instead of re-querying Turso/Vercel on every client-side route click
  useEffect(() => {
    if (pathname === "/admin/login") {
      adminLoadedRef.current = false;
      setHydrated(true);
      return;
    }
    if (isAdminRoute) {
      if (!adminLoadedRef.current) {
        refreshAdminData();
      }
    } else if (!storefrontLoadedRef.current) {
      refreshStorefront();
    }
  }, [isAdminRoute, pathname, refreshAdminData, refreshStorefront]);

  const mergeGalleryItems = useCallback((items: GalleryItem[]) => {
    if (!items || items.length === 0) return;
    setGallery((prev) => {
      const next = [...prev];
      for (const incoming of items) {
        const idx = next.findIndex((g) => g.id === incoming.id || g.image === incoming.image);
        if (idx >= 0) next[idx] = incoming;
        else next.unshift(incoming);
      }
      return next;
    });
  }, []);

  // Optimized Media Upload (Browser pre-downscale + Backend Sharp WebP + Cloudinary)
  const uploadMedia = useCallback(
    async (
      file: File,
      folder = "general",
      options?: UploadMediaOptions
    ): Promise<UploadResult | null> => {
      try {
        showToast(
          file.type.startsWith("video/")
            ? "Optimizing & uploading video (please wait)..."
            : "Compressing to WebP & uploading to Cloudinary...",
          "info"
        );
        const preparedFile = await prepareImageForUpload(file, folder);
        const fd = new FormData();
        fd.append("file", preparedFile);
        fd.append("folder", folder);
        if (options?.addToGallery) fd.append("addToGallery", "true");
        if (options?.galleryTitle) fd.append("galleryTitle", options.galleryTitle);
        if (options?.galleryCategory) fd.append("galleryCategory", options.galleryCategory);
        if (options?.galleryCaption) fd.append("galleryCaption", options.galleryCaption);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Upload failed.", "error");
          return null;
        }
        if (data.galleryItem) {
          mergeGalleryItems([data.galleryItem as GalleryItem]);
        }
        const kb = Math.max(1, Math.round((data.optimizedBytes || 0) / 1024));
        const dest = data.storage === "cloudinary" ? "Cloudinary" : "Server";
        showToast(
          `Optimized ${data.kind === "video" ? "MP4" : "WebP"} saved to ${dest} (${kb} KB, ${
            data.savingsPercent
          }% smaller)!`
        );
        return data as UploadResult;
      } catch {
        showToast("Upload failed. Please try again.", "error");
        return null;
      }
    },
    [showToast, mergeGalleryItems]
  );

  const uploadPaymentReceipt = useCallback(
    async (file: File): Promise<{ url: string; kind: "image" | "pdf" } | null> => {
      try {
        showToast("Compressing & uploading payment receipt...", "info");
        const preparedFile = await prepareImageForUpload(file, "receipts");
        const fd = new FormData();
        fd.append("file", preparedFile);
        const res = await fetch("/api/receipts/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Receipt upload failed.", "error");
          return null;
        }
        showToast("Payment receipt uploaded successfully!");
        return { url: data.url, kind: data.kind };
      } catch {
        showToast("Network error uploading payment receipt.", "error");
        return null;
      }
    },
    [showToast]
  );

  // Cart helpers
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartHasPriceOnRequest = useMemo(
    () =>
      cart.some((item) => {
        const prod = products.find((p) => p.id === item.productId);
        return Boolean(prod?.priceOnRequest);
      }),
    [cart, products]
  );
  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return sum + (prod ? prod.priceLKR * item.quantity : 0);
      }, 0),
    [cart, products]
  );

  const addToCart = useCallback(
    (productId: string, quantity = 1, openDrawer = true) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      setCart((prev) => {
        const existing = prev.find((c) => c.productId === productId);
        return existing
          ? prev.map((c) =>
              c.productId === productId ? { ...c, quantity: c.quantity + quantity } : c
            )
          : [...prev, { productId, quantity }];
      });
      showToast(`Added "${product.name}" to cart`);
      if (openDrawer) setCartOpen(true);
    },
    [products, showToast]
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    setCart((prev) =>
      quantity <= 0
        ? prev.filter((c) => c.productId !== productId)
        : prev.map((c) => (c.productId === productId ? { ...c, quantity } : c))
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Orders (Public POST — returns real DB Order + Auto-Generated Invoice PDF Ref)
  const submitOrder = useCallback(
    async (input: CreateOrderInput): Promise<SubmitOrderResult> => {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not place order.", "error");
          return { ok: false, error: data.error || "Could not place order." };
        }

        if (data.order) {
          setOrders((prev) => [data.order, ...prev]);
        }
        if (data.invoice) {
          setInvoices((prev) => [data.invoice, ...prev]);
        }
        if (data.customer) {
          setCustomers((prev) => {
            const exists = prev.some((c) => c.id === data.customer.id);
            return exists
              ? prev.map((c) => (c.id === data.customer.id ? data.customer : c))
              : [data.customer, ...prev];
          });
        }

        setProducts((prev) =>
          prev.map((prod) => {
            const orderedItem = input.items.find((i) => i.productId === prod.id);
            if (!orderedItem) return prod;
            const nextStock = Math.max(0, prod.stock - orderedItem.quantity);
            return {
              ...prod,
              stock: nextStock,
              availability:
                nextStock === 0 ? "pre_order" : nextStock <= 5 ? "low_stock" : "in_stock",
            };
          })
        );

        showToast(`Order ${data.order.orderNumber} placed & Invoice generated!`);
        return {
          ok: true,
          order: data.order,
          invoice: data.invoice,
          isExistingCustomer: Boolean(data.isExistingCustomer),
        };
      } catch {
        showToast("Network error placing order. Please try again.", "error");
        return { ok: false, error: "Network error placing order." };
      }
    },
    [showToast]
  );

  // Backward-compatible fire-and-forget wrapper
  const createOrder = useCallback(
    (input: CreateOrderInput): Order => {
      const tempOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `HH-2026-${Math.floor(1100 + Math.random() * 8800)}`,
        source: input.source,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email,
        address: input.address,
        city: input.city,
        district: input.district,
        deliveryMethod: input.deliveryMethod,
        deliveryDate: input.deliveryDate,
        deliveryNotes: input.deliveryNotes,
        courier:
          input.deliveryMethod === "pickup"
            ? "Store Pickup"
            : input.district.toLowerCase().includes("negombo")
            ? "Hands Holding Negombo Fleet"
            : "PromptXpress Courier",
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentReceiptUrl ? "slip_uploaded" : input.paymentStatus || "pending",
        paymentReceiptUrl: input.paymentReceiptUrl,
        orderStatus: "pending",
        items: input.items,
        subtotalLKR: input.subtotalLKR,
        discountLKR: input.discountLKR,
        promoCode: input.promoCode,
        deliveryFeeLKR: input.deliveryFeeLKR,
        totalLKR: input.totalLKR,
        createdAt: new Date().toISOString(),
        isReadByAdmin: false,
      };
      submitOrder(input).catch(() => {});
      return tempOrder;
    },
    [submitOrder]
  );

  // Admin Order Mutations
  const patchOrder = useCallback(
    async (orderId: string, body: Record<string, unknown>, toastMsg?: string) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...body, isReadByAdmin: true } : o))
      );
      try {
        const res = await fetch(`/api/admin/orders/${orderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.order) {
            setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
          }
          if (toastMsg) showToast(toastMsg);
        } else {
          showToast("Failed to save order update.", "error");
        }
      } catch {
        showToast("Network error saving order.", "error");
      }
    },
    [showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, orderStatus: OrderStatus) => {
      patchOrder(
        orderId,
        { orderStatus },
        `Order status updated to ${orderStatus.replace(/_/g, " ")}`
      );
    },
    [patchOrder]
  );

  const updateOrderPaymentStatus = useCallback(
    (orderId: string, paymentStatus: PaymentStatus) => {
      patchOrder(orderId, { paymentStatus }, "Payment status updated & synced to Invoice");
      setInvoices((prev) =>
        prev.map((inv) => (inv.orderId === orderId ? { ...inv, paymentStatus } : inv))
      );
    },
    [patchOrder]
  );

  // Admin Billing / Invoices CRUD
  const createInvoice = useCallback(
    async (input: InvoiceMutationInput): Promise<Invoice | null> => {
      try {
        const res = await fetch("/api/admin/invoices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to create invoice.", "error");
          return null;
        }
        if (data.invoice) {
          setInvoices((prev) => [data.invoice, ...prev]);
          showToast(`Invoice ${data.invoice.invoiceNumber} created & saved!`);
          refreshAdminData().catch(() => {});
          return data.invoice as Invoice;
        }
        return null;
      } catch {
        showToast("Network error creating invoice.", "error");
        return null;
      }
    },
    [showToast, refreshAdminData]
  );

  const updateInvoice = useCallback(
    async (id: string, patch: Partial<InvoiceMutationInput>): Promise<Invoice | null> => {
      try {
        const res = await fetch(`/api/admin/invoices/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to update invoice.", "error");
          return null;
        }
        if (data.invoice) {
          const updatedInv = data.invoice as Invoice;
          setInvoices((prev) => prev.map((inv) => (inv.id === id ? updatedInv : inv)));
          if (updatedInv.orderId) {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === updatedInv.orderId
                  ? {
                      ...o,
                      paymentStatus: updatedInv.paymentStatus,
                      subtotalLKR: updatedInv.subtotalLKR,
                      discountLKR: updatedInv.discountLKR,
                      deliveryFeeLKR: updatedInv.deliveryFeeLKR,
                      totalLKR: updatedInv.totalLKR,
                    }
                  : o
              )
            );
          }
          showToast(`Invoice ${updatedInv.invoiceNumber} saved!`);
          return updatedInv;
        }
        return null;
      } catch {
        showToast("Network error updating invoice.", "error");
        return null;
      }
    },
    [showToast]
  );

  const requestInvoicePriceOverride = useCallback(
    async (
      invoiceId: string,
      payload: {
        itemId?: string;
        itemCode?: string;
        itemName?: string;
        requestedPriceLKR: number;
        reason?: string;
      }
    ): Promise<{ ok: boolean; pendingApproval?: boolean; invoice?: Invoice; error?: string }> => {
      try {
        const res = await fetch(`/api/admin/invoices/${invoiceId}/price-override`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Price override sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return { ok: true, pendingApproval: true };
        }
        if (res.ok && data.invoice) {
          const updatedInv = data.invoice as Invoice;
          setInvoices((prev) => prev.map((inv) => (inv.id === invoiceId ? updatedInv : inv)));
          if (updatedInv.orderId) {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === updatedInv.orderId
                  ? {
                      ...o,
                      subtotalLKR: updatedInv.subtotalLKR,
                      discountLKR: updatedInv.discountLKR,
                      totalLKR: updatedInv.totalLKR,
                    }
                  : o
              )
            );
          }
          showToast("Approved price override applied to invoice!");
          return { ok: true, invoice: updatedInv };
        }
        showToast(data.error || "Failed to process price override.", "error");
        return { ok: false, error: data.error || "Failed to process price override." };
      } catch {
        showToast("Network error requesting price override.", "error");
        return { ok: false, error: "Network error." };
      }
    },
    [showToast]
  );

  const deleteInvoice = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/invoices/${id}`, { method: "DELETE" });
        if (!res.ok) {
          showToast("Failed to delete invoice.", "error");
          return false;
        }
        setInvoices((prev) => prev.filter((inv) => inv.id !== id));
        showToast("Invoice deleted.", "info");
        return true;
      } catch {
        showToast("Network error deleting invoice.", "error");
        return false;
      }
    },
    [showToast]
  );

  // Admin Customers CRM CRUD
  const saveCustomer = useCallback(
    async (input: {
      name: string;
      phone: string;
      email?: string;
      address?: string;
      city?: string;
      district?: string;
      notes?: string;
    }): Promise<Customer | null> => {
      try {
        const res = await fetch("/api/admin/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to save customer.", "error");
          return null;
        }
        if (data.customer) {
          const saved = data.customer as Customer;
          setCustomers((prev) => {
            const exists = prev.some((c) => c.id === saved.id);
            return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev];
          });
          showToast(data.existed ? "Existing customer profile updated!" : "New customer saved safely!");
          return saved;
        }
        return null;
      } catch {
        showToast("Network error saving customer.", "error");
        return null;
      }
    },
    [showToast]
  );

  const updateCustomer = useCallback(
    async (id: string, patch: Partial<Customer>): Promise<Customer | null> => {
      try {
        const res = await fetch(`/api/admin/customers/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to update customer.", "error");
          return null;
        }
        if (data.customer) {
          const updated = data.customer as Customer;
          setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
          showToast("Customer details updated!");
          return updated;
        }
        return null;
      } catch {
        showToast("Network error updating customer.", "error");
        return null;
      }
    },
    [showToast]
  );

  const deleteCustomer = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/customers/${id}`, { method: "DELETE" });
        if (!res.ok) {
          showToast("Failed to delete customer.", "error");
          return false;
        }
        setCustomers((prev) => prev.filter((c) => c.id !== id));
        showToast("Customer removed.", "info");
        return true;
      } catch {
        showToast("Network error removing customer.", "error");
        return false;
      }
    },
    [showToast]
  );

  const lookupCustomerByPhone = useCallback(async (phone: string) => {
    try {
      const res = await fetch(`/api/admin/customers/lookup?phone=${encodeURIComponent(phone)}`, {
        cache: "no-store",
      });
      if (!res.ok) return { exists: false, customer: null, orders: [], invoices: [] };
      return (await res.json()) as {
        exists: boolean;
        customer: Customer | null;
        orders: Order[];
        invoices: Invoice[];
      };
    } catch {
      return { exists: false, customer: null, orders: [], invoices: [] };
    }
  }, []);

  const updateOrderDelivery = useCallback(
    (
      orderId: string,
      patch: {
        courier?: string;
        trackingNumber?: string;
        deliveryDate?: string;
        deliveryNotes?: string;
      }
    ) => {
      patchOrder(orderId, patch, "Delivery dispatch details saved");
    },
    [patchOrder]
  );

  const markOrderRead = useCallback(
    (orderId: string) => {
      patchOrder(orderId, { isReadByAdmin: true });
    },
    [patchOrder]
  );

  const markAllOrdersRead = useCallback(() => {
    setOrders((prev) => prev.map((o) => ({ ...o, isReadByAdmin: true })));
    fetch("/api/admin/orders/mark-all-read", { method: "POST" }).catch(() => {});
  }, []);

  // Service Inquiries
  const createInquiry = useCallback(
    (input: CreateInquiryInput): ServiceInquiry => {
      const tempInquiry: ServiceInquiry = {
        id: `inq-${Date.now()}`,
        ticketNumber: `SRV-2026-${Math.floor(400 + Math.random() * 590)}`,
        ...input,
        status: "new",
        createdAt: new Date().toISOString(),
        isReadByAdmin: false,
      };

      fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
        .then(async (res) => {
          if (res.ok) {
            const data = await res.json();
            if (data.inquiry) {
              setInquiries((prev) => [data.inquiry, ...prev]);
            }
          }
        })
        .catch(() => {});

      showToast(`Request ${tempInquiry.ticketNumber} submitted to Service Desk!`);
      return tempInquiry;
    },
    [showToast]
  );

  const updateInquiry = useCallback(
    async (
      id: string,
      patch: Partial<
        Pick<ServiceInquiry, "status" | "assignedTeam" | "adminNotes" | "isReadByAdmin">
      >
    ) => {
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? { ...inq, ...patch, isReadByAdmin: true } : inq))
      );
      try {
        const res = await fetch(`/api/admin/inquiries/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.inquiry) {
            setInquiries((prev) => prev.map((i) => (i.id === id ? data.inquiry : i)));
          }
          showToast("Service lead saved to database");
        }
      } catch {
        showToast("Error saving lead", "error");
      }
    },
    [showToast]
  );

  // Admin Products CRUD (direct for both ADMIN & SUPER_ADMIN)
  const addProduct = useCallback(
    async (input: Omit<Product, "id" | "createdAt" | "slug"> & { slug?: string }) => {
      try {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to add product.", "error");
          return;
        }
        setProducts((prev) => [data.product, ...prev]);
        if (Array.isArray(data.syncedGalleryItems) && data.syncedGalleryItems.length > 0) {
          mergeGalleryItems(data.syncedGalleryItems as GalleryItem[]);
        }
        showToast(`Product "${data.product.name}" saved & synced to Gallery`);
      } catch {
        showToast("Error creating product.", "error");
      }
    },
    [showToast, mergeGalleryItems]
  );

  const updateProduct = useCallback(
    async (id: string, patch: Partial<Product>) => {
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Submitted for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return;
        }
        if (res.ok && data.product) {
          setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
          if (Array.isArray(data.syncedGalleryItems) && data.syncedGalleryItems.length > 0) {
            mergeGalleryItems(data.syncedGalleryItems as GalleryItem[]);
          }
          showToast("Product saved to database");
        } else {
          showToast(data.error || "Failed to update product.", "error");
        }
      } catch {
        showToast("Error saving product.", "error");
      }
    },
    [showToast, mergeGalleryItems]
  );

  // Explicit Offer Product mutation (ADMIN -> Approval Queue, SUPER_ADMIN -> Live)
  const updateOfferProduct = useCallback(
    async (id: string, patch: Partial<Product>): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...patch, isOfferAction: true }),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Offer change sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return true;
        }
        if (res.ok && data.product) {
          setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
          showToast("Offer product updated live!");
          return true;
        }
        showToast(data.error || "Failed to update offer product.", "error");
        return false;
      } catch {
        showToast("Error updating offer product.", "error");
        return false;
      }
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      try {
        const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
        if (res.ok) showToast("Product deleted from database", "info");
      } catch {
        showToast("Error deleting product.", "error");
      }
    },
    [showToast]
  );

  const duplicateProduct = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/admin/products/${id}`, { method: "POST" });
        const data = await res.json();
        if (res.ok && data.product) {
          setProducts((prev) => [data.product, ...prev]);
          showToast("Product duplicated as Draft");
        }
      } catch {
        showToast("Error duplicating product.", "error");
      }
    },
    [showToast]
  );

  // Admin Site Content, Logo, Marquee, Settings (RBAC-aware)
  const updateSiteContent = useCallback(
    async (patch: Partial<SiteContent>) => {
      try {
        const res = await fetch("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return;
        }
        if (res.ok && data.siteContent) {
          setSiteContent(data.siteContent);
          showToast("Storefront content & settings published live!");
        } else {
          showToast(data.error || "Failed to save settings.", "error");
        }
      } catch {
        showToast("Failed to save settings.", "error");
      }
    },
    [showToast]
  );

  // Admin Category Tree CRUD (Parent -> Child -> Sub-Child)
  const addCategory = useCallback(
    async (input: {
      name: string;
      slug?: string;
      parentId?: string | null;
      description?: string;
      shortTag?: string;
      image?: string;
      featured?: boolean;
      sortOrder?: number;
    }): Promise<{ ok: boolean; error?: string; category?: Category }> => {
      try {
        const res = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to create category.", "error");
          return { ok: false, error: data.error || "Failed to create category." };
        }
        if (Array.isArray(data.categories)) setCategories(data.categories);
        showToast(`Category "${data.category?.name || input.name}" created!`);
        return { ok: true, category: data.category };
      } catch {
        showToast("Network error creating category.", "error");
        return { ok: false, error: "Network error creating category." };
      }
    },
    [showToast]
  );

  const updateCategory = useCallback(
    async (
      id: string,
      patch: Partial<Category>
    ): Promise<{ ok: boolean; error?: string; category?: Category }> => {
      try {
        const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to update category.", "error");
          return { ok: false, error: data.error || "Failed to update category." };
        }
        if (Array.isArray(data.categories)) setCategories(data.categories);
        // Refresh admin products if slug changed so product list reflects updated categorySlug
        if (patch.slug) {
          refreshAdminData();
        }
        showToast(`Category "${data.category?.name || ""}" updated!`);
        return { ok: true, category: data.category };
      } catch {
        showToast("Network error updating category.", "error");
        return { ok: false, error: "Network error updating category." };
      }
    },
    [showToast, refreshAdminData]
  );

  const deleteCategory = useCallback(
    async (
      id: string,
      reassignToSlug?: string
    ): Promise<{ ok: boolean; error?: string; reassignedProducts?: number }> => {
      try {
        const qs = reassignToSlug ? `?reassignToSlug=${encodeURIComponent(reassignToSlug)}` : "";
        const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}${qs}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to delete category.", "error");
          return { ok: false, error: data.error || "Failed to delete category." };
        }
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (data.reassignedProducts > 0) {
          refreshAdminData();
        }
        showToast(
          data.reassignedProducts > 0
            ? `Category deleted (${data.reassignedProducts} products safely moved to ${data.reassignedTo || "parent"}).`
            : "Category deleted."
        );
        return { ok: true, reassignedProducts: data.reassignedProducts };
      } catch {
        showToast("Network error deleting category.", "error");
        return { ok: false, error: "Network error deleting category." };
      }
    },
    [showToast, refreshAdminData]
  );

  const sendOrderQuote = useCallback(
    async (
      orderId: string,
      payload: {
        items: {
          productId?: string;
          itemCode?: string;
          sku?: string;
          name: string;
          image?: string;
          quantity: number;
          unitPriceLKR: number;
        }[];
        discountType?: "fixed" | "percent";
        discountValue?: number;
        deliveryFeeLKR?: number;
        notes?: string;
      }
    ): Promise<{ ok: boolean; order?: Order; invoice?: Invoice; error?: string }> => {
      try {
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/send-quote`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to send price quote.", "error");
          return { ok: false, error: data.error || "Failed to send price quote." };
        }
        if (data.order) {
          setOrders((prev) => prev.map((o) => (o.id === data.order.id ? data.order : o)));
        }
        if (data.invoice) {
          setInvoices((prev) => {
            const exists = prev.some((inv) => inv.id === data.invoice.id);
            return exists
              ? prev.map((inv) => (inv.id === data.invoice.id ? data.invoice : inv))
              : [data.invoice, ...prev];
          });
        }
        showToast(
          `Prices saved for ${data.order?.orderNumber || "order"} — official invoice ready to share on WhatsApp!`
        );
        return { ok: true, order: data.order, invoice: data.invoice };
      } catch {
        showToast("Network error saving price quote.", "error");
        return { ok: false, error: "Network error saving price quote." };
      }
    },
    [showToast]
  );

  const bulkUpdateProductPricing = useCallback(
    async (priceOnRequest: boolean, productIds?: string[]): Promise<boolean> => {
      try {
        const res = await fetch("/api/admin/products/bulk-pricing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ priceOnRequest, productIds }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to update bulk pricing mode.", "error");
          return false;
        }
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
        showToast(
          priceOnRequest
            ? "Updated products to Price on Request mode!"
            : "Updated products to Fixed Price mode!"
        );
        return true;
      } catch {
        showToast("Network error updating product pricing mode.", "error");
        return false;
      }
    },
    [showToast]
  );

  const updateProductSettings = useCallback(
    async (settings: ProductSettingsConfig): Promise<boolean> => {
      try {
        const res = await fetch("/api/admin/product-settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settings),
        });
        const data = await res.json();
        if (res.ok && data.siteContent) {
          setSiteContent(data.siteContent);
          showToast("Product settings & badges saved live!");
          return true;
        }
        showToast(data.error || "Failed to save product settings.", "error");
        return false;
      } catch {
        showToast("Network error saving product settings.", "error");
        return false;
      }
    },
    [showToast]
  );

  // Customer Reviews (Public Submission -> Admin Approval Workflow)
  const submitPublicReview = useCallback(
    async (input: {
      authorName: string;
      authorRole?: string;
      rating: number;
      comment: string;
    }): Promise<{ ok: boolean; error?: string; message?: string }> => {
      try {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not submit review.", "error");
          return { ok: false, error: data.error || "Could not submit review." };
        }
        showToast("Review submitted! It will appear live once approved by Admin.", "info");
        return { ok: true, message: data.message };
      } catch {
        showToast("Network error submitting review.", "error");
        return { ok: false, error: "Network error submitting review." };
      }
    },
    [showToast]
  );

  const addAdminReview = useCallback(
    async (input: {
      authorName: string;
      authorRole?: string;
      rating: number;
      comment: string;
      source?: "google" | "website";
      featured?: boolean;
    }): Promise<boolean> => {
      try {
        const res = await fetch("/api/admin/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...input, status: "approved" }),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
          showToast("Review published live!");
          return true;
        }
        showToast(data.error || "Failed to add review.", "error");
        return false;
      } catch {
        showToast("Network error adding review.", "error");
        return false;
      }
    },
    [showToast]
  );

  const updateReview = useCallback(
    async (
      id: string,
      patch: Partial<
        Pick<
          CustomerReview,
          "authorName" | "authorRole" | "rating" | "comment" | "source" | "status" | "featured"
        >
      >
    ): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
          if (patch.status === "approved") showToast("Review approved & published live!");
          else if (patch.status === "rejected") showToast("Review rejected.", "info");
          else showToast("Review updated.");
          return true;
        }
        showToast(data.error || "Failed to update review.", "error");
        return false;
      } catch {
        showToast("Network error updating review.", "error");
        return false;
      }
    },
    [showToast]
  );

  const deleteReview = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
          showToast("Review deleted.", "info");
          return true;
        }
        showToast(data.error || "Failed to delete review.", "error");
        return false;
      } catch {
        showToast("Network error deleting review.", "error");
        return false;
      }
    },
    [showToast]
  );

  const pendingReviewsCount = useMemo(
    () => reviews.filter((r) => r.status === "pending").length,
    [reviews]
  );

  // Offer Banner & Popup (RBAC-aware)
  const updateChristmasPopup = useCallback(
    async (patch: Partial<ChristmasPopupConfig>) => {
      try {
        const res = await fetch("/api/admin/popup", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Offer banner change sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return;
        }
        if (res.ok && data.christmasPopup) {
          setChristmasPopup(data.christmasPopup);
          showToast("Offer banner & popup published live!");
        } else {
          showToast(data.error || "Failed to save offer banner.", "error");
        }
      } catch {
        showToast("Failed to save offer banner.", "error");
      }
    },
    [showToast]
  );

  // Offer Campaigns Lifecycle (Create, Update, Activate, Pause/Hold, Delete — RBAC-aware)
  const applySyncedOfferPayload = useCallback(
    (data: {
      offerCampaigns?: OfferCampaign[];
      christmasPopup?: ChristmasPopupConfig;
      products?: Product[];
    }) => {
      if (Array.isArray(data.offerCampaigns)) setOfferCampaigns(data.offerCampaigns);
      if (data.christmasPopup) setChristmasPopup(data.christmasPopup);
      if (Array.isArray(data.products)) setProducts(data.products);
    },
    []
  );

  const createOfferCampaign = useCallback(
    async (
      input: Partial<Omit<OfferCampaign, "id" | "createdAt" | "updatedAt">> & { title: string }
    ): Promise<{ ok: boolean; pendingApproval?: boolean; campaign?: OfferCampaign }> => {
      try {
        const res = await fetch("/api/admin/offers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `New offer campaign sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return { ok: true, pendingApproval: true };
        }
        if (res.ok) {
          applySyncedOfferPayload(data);
          showToast(
            data.campaign?.status === "active"
              ? `Offer "${data.campaign.name}" created and published LIVE!`
              : `Offer "${data.campaign?.name || input.title}" saved!`
          );
          return { ok: true, campaign: data.campaign };
        }
        showToast(data.error || "Failed to create offer campaign.", "error");
        return { ok: false };
      } catch {
        showToast("Network error creating offer campaign.", "error");
        return { ok: false };
      }
    },
    [applySyncedOfferPayload, showToast]
  );

  const updateOfferCampaign = useCallback(
    async (
      id: string,
      patch: Partial<Omit<OfferCampaign, "id" | "createdAt" | "updatedAt">>
    ): Promise<{ ok: boolean; pendingApproval?: boolean; campaign?: OfferCampaign }> => {
      try {
        const res = await fetch(`/api/admin/offers/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Offer campaign update sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return { ok: true, pendingApproval: true };
        }
        if (res.ok) {
          applySyncedOfferPayload(data);
          showToast("Offer campaign saved & synced across storefront!");
          return { ok: true, campaign: data.campaign };
        }
        showToast(data.error || "Failed to update offer campaign.", "error");
        return { ok: false };
      } catch {
        showToast("Network error updating offer campaign.", "error");
        return { ok: false };
      }
    },
    [applySyncedOfferPayload, showToast]
  );

  const activateOfferCampaign = useCallback(
    async (id: string): Promise<{ ok: boolean; pendingApproval?: boolean }> => {
      try {
        const res = await fetch(`/api/admin/offers/${id}/activate`, { method: "POST" });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Offer activation sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return { ok: true, pendingApproval: true };
        }
        if (res.ok) {
          applySyncedOfferPayload(data);
          showToast(`Offer "${data.campaign?.name || ""}" is now LIVE across the website!`);
          return { ok: true };
        }
        showToast(data.error || "Failed to activate offer campaign.", "error");
        return { ok: false };
      } catch {
        showToast("Network error activating offer campaign.", "error");
        return { ok: false };
      }
    },
    [applySyncedOfferPayload, showToast]
  );

  const pauseOfferCampaign = useCallback(
    async (id: string): Promise<{ ok: boolean; pendingApproval?: boolean }> => {
      try {
        const res = await fetch(`/api/admin/offers/${id}/pause`, { method: "POST" });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Offer pause request sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return { ok: true, pendingApproval: true };
        }
        if (res.ok) {
          applySyncedOfferPayload(data);
          showToast("Offer paused / on hold — hidden across the entire storefront.", "info");
          return { ok: true };
        }
        showToast(data.error || "Failed to pause offer campaign.", "error");
        return { ok: false };
      } catch {
        showToast("Network error pausing offer campaign.", "error");
        return { ok: false };
      }
    },
    [applySyncedOfferPayload, showToast]
  );

  const pauseAllOffers = useCallback(async (): Promise<{
    ok: boolean;
    pendingApproval?: boolean;
  }> => {
    try {
      const res = await fetch("/api/admin/offers/pause-all", { method: "POST" });
      const data = await res.json();
      if (res.status === 202 && data.pendingApproval && data.approval) {
        setApprovals((prev) => [data.approval, ...prev]);
        showToast(
          `Pause-all offers request sent for Super Admin Approval (${data.approval.requestNumber})`,
          "info"
        );
        return { ok: true, pendingApproval: true };
      }
      if (res.ok) {
        applySyncedOfferPayload(data);
        showToast("All offers placed ON HOLD — storefront offers hidden globally.", "info");
        return { ok: true };
      }
      showToast(data.error || "Failed to pause offers.", "error");
      return { ok: false };
    } catch {
      showToast("Network error pausing offers.", "error");
      return { ok: false };
    }
  }, [applySyncedOfferPayload, showToast]);

  const deleteOfferCampaign = useCallback(
    async (id: string): Promise<{ ok: boolean; pendingApproval?: boolean }> => {
      try {
        const res = await fetch(`/api/admin/offers/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Offer deletion sent for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return { ok: true, pendingApproval: true };
        }
        if (res.ok) {
          applySyncedOfferPayload(data);
          showToast("Offer campaign deleted.", "info");
          return { ok: true };
        }
        showToast(data.error || "Failed to delete offer campaign.", "error");
        return { ok: false };
      } catch {
        showToast("Network error deleting offer campaign.", "error");
        return { ok: false };
      }
    },
    [applySyncedOfferPayload, showToast]
  );

  // Promo Banners (RBAC-aware)
  const addBanner = useCallback(
    async (banner: Omit<PromoBanner, "id">) => {
      try {
        const res = await fetch("/api/admin/banners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(banner),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `New banner queued for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return;
        }
        if (res.ok && data.banner) {
          setBanners((prev) => [data.banner, ...prev]);
          showToast("Banner saved & published!");
        }
      } catch {
        showToast("Error creating banner.", "error");
      }
    },
    [showToast]
  );

  const updateBanner = useCallback(
    async (id: string, patch: Partial<PromoBanner>) => {
      try {
        const res = await fetch(`/api/admin/banners/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Banner update queued for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return;
        }
        if (res.ok && data.banner) {
          setBanners((prev) => prev.map((b) => (b.id === id ? data.banner : b)));
          showToast("Banner updated!");
        }
      } catch {
        showToast("Error updating banner.", "error");
      }
    },
    [showToast]
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (res.status === 202 && data.pendingApproval && data.approval) {
          setApprovals((prev) => [data.approval, ...prev]);
          showToast(
            `Banner removal queued for Super Admin Approval (${data.approval.requestNumber})`,
            "info"
          );
          return;
        }
        if (res.ok) {
          setBanners((prev) => prev.filter((b) => b.id !== id));
          showToast("Banner deleted", "info");
        }
      } catch {
        showToast("Error deleting banner.", "error");
      }
    },
    [showToast]
  );

  const addGalleryItem = useCallback(
    async (item: Omit<GalleryItem, "id">) => {
      try {
        const res = await fetch("/api/admin/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const data = await res.json();
        if (res.ok && data.item) {
          mergeGalleryItems([data.item as GalleryItem]);
          showToast(
            data.deduplicated
              ? "Existing Gallery photo updated (single source preserved)!"
              : "Added to Gallery!"
          );
        }
      } catch {
        showToast("Error adding gallery photo.", "error");
      }
    },
    [showToast, mergeGalleryItems]
  );

  const updateGalleryItem = useCallback(
    async (id: string, patch: Partial<Omit<GalleryItem, "id">>) => {
      try {
        const res = await fetch(`/api/admin/gallery/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.ok && data.item) {
          setGallery((prev) => prev.map((g) => (g.id === id ? (data.item as GalleryItem) : g)));
          showToast("Gallery item updated!");
        } else {
          showToast(data.error || "Failed to update gallery item.", "error");
        }
      } catch {
        showToast("Error updating gallery photo.", "error");
      }
    },
    [showToast]
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      try {
        const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
        if (res.ok) showToast("Removed from Gallery", "info");
      } catch {
        showToast("Error deleting photo.", "error");
      }
    },
    [showToast]
  );

  // Approvals Actions
  const approveRequest = useCallback(
    async (id: string, reviewNote?: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/approvals/${id}/approve`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reviewNote }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to approve request.", "error");
          return false;
        }
        if (data.approval) {
          setApprovals((prev) => prev.map((a) => (a.id === id ? data.approval : a)));
        }
        if (data.siteContent) setSiteContent(data.siteContent);
        if (data.christmasPopup) setChristmasPopup(data.christmasPopup);
        if (Array.isArray(data.offerCampaigns)) setOfferCampaigns(data.offerCampaigns);
        if (Array.isArray(data.products)) setProducts(data.products);
        if (data.product) {
          setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        }
        if (data.banner) {
          setBanners((prev) => {
            const exists = prev.some((b) => b.id === data.banner.id);
            return exists
              ? prev.map((b) => (b.id === data.banner.id ? data.banner : b))
              : [data.banner, ...prev];
          });
        }
        if (data.deletedBannerId) {
          setBanners((prev) => prev.filter((b) => b.id !== data.deletedBannerId));
        }
        if (data.invoice) {
          const updatedInv = data.invoice as Invoice;
          setInvoices((prev) => prev.map((inv) => (inv.id === updatedInv.id ? updatedInv : inv)));
          if (updatedInv.orderId) {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === updatedInv.orderId
                  ? {
                      ...o,
                      subtotalLKR: updatedInv.subtotalLKR,
                      discountLKR: updatedInv.discountLKR,
                      totalLKR: updatedInv.totalLKR,
                    }
                  : o
              )
            );
          }
        }
        showToast("Request approved and applied live!");
        return true;
      } catch {
        showToast("Network error approving request.", "error");
        return false;
      }
    },
    [showToast]
  );

  const rejectRequest = useCallback(
    async (id: string, reviewNote?: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/approvals/${id}/reject`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reviewNote }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Failed to reject request.", "error");
          return false;
        }
        if (data.approval) {
          setApprovals((prev) => prev.map((a) => (a.id === id ? data.approval : a)));
        }
        showToast("Request rejected.", "info");
        return true;
      } catch {
        showToast("Network error rejecting request.", "error");
        return false;
      }
    },
    [showToast]
  );

  const withdrawApproval = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/admin/approvals/${id}`, { method: "DELETE" });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          showToast(data.error || "Unable to withdraw request.", "error");
          return false;
        }
        setApprovals((prev) => prev.filter((a) => a.id !== id));
        showToast("Approval request withdrawn.", "info");
        return true;
      } catch {
        showToast("Error withdrawing request.", "error");
        return false;
      }
    },
    [showToast]
  );

  const createAdminAccount = useCallback(
    async (input: { username: string; password: string; role: AdminRole }) => {
      try {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Failed to create account." };
        }
        if (data.user) {
          setAdminUsers((prev) => [...prev, data.user]);
        }
        showToast(`Created ${input.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"} "${input.username}"`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error creating user." };
      }
    },
    [showToast]
  );

  const unreadOrdersCount = useMemo(
    () => orders.filter((o) => !o.isReadByAdmin).length,
    [orders]
  );

  const unreadInquiriesCount = useMemo(
    () => inquiries.filter((i) => !i.isReadByAdmin).length,
    [inquiries]
  );

  const pendingApprovalsCount = useMemo(
    () => approvals.filter((a) => a.status === "pending").length,
    [approvals]
  );

  const activeOfferCampaign = useMemo(
    () => offerCampaigns.find((c) => c.status === "active") || null,
    [offerCampaigns]
  );

  const lastUsedOfferCampaign = useMemo(() => {
    const candidates = offerCampaigns
      .filter((c) => c.status !== "active")
      .sort((a, b) => {
        const ta = new Date(a.lastUsedAt || a.updatedAt).getTime();
        const tb = new Date(b.lastUsedAt || b.updatedAt).getTime();
        return tb - ta;
      });
    return candidates[0] || null;
  }, [offerCampaigns]);

  const value: StoreContextValue = {
    hydrated,
    adminUser,
    systemStatus,
    isSuperAdmin,
    adminUsers,
    approvals,
    pendingApprovalsCount,
    categories,
    products,
    cart,
    orders,
    invoices,
    customers,
    inquiries,
    christmasPopup,
    offerCampaigns,
    activeOfferCampaign,
    lastUsedOfferCampaign,
    offers,
    banners,
    gallery,
    reviews,
    pendingReviewsCount,
    siteContent,
    cartOpen,
    setCartOpen,
    christmasModalOpen,
    setChristmasModalOpen,
    quickViewProduct,
    setQuickViewProduct,
    toast,
    showToast,
    refreshStorefront,
    refreshAdminData,
    uploadMedia,
    uploadPaymentReceipt,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    cartHasPriceOnRequest,
    submitOrder,
    createOrder,
    sendOrderQuote,
    updateOrderStatus,
    updateOrderPaymentStatus,
    updateOrderDelivery,
    markOrderRead,
    markAllOrdersRead,
    unreadOrdersCount,
    createInvoice,
    updateInvoice,
    requestInvoicePriceOverride,
    deleteInvoice,
    saveCustomer,
    updateCustomer,
    deleteCustomer,
    lookupCustomerByPhone,
    createInquiry,
    updateInquiry,
    unreadInquiriesCount,
    addProduct,
    updateProduct,
    bulkUpdateProductPricing,
    updateOfferProduct,
    deleteProduct,
    duplicateProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateProductSettings,
    updateSiteContent,
    updateChristmasPopup,
    createOfferCampaign,
    updateOfferCampaign,
    activateOfferCampaign,
    pauseOfferCampaign,
    pauseAllOffers,
    deleteOfferCampaign,
    addBanner,
    updateBanner,
    deleteBanner,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    submitPublicReview,
    addAdminReview,
    updateReview,
    deleteReview,
    approveRequest,
    rejectRequest,
    withdrawApproval,
    createAdminAccount,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
