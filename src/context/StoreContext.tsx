"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CartItem,
  Category,
  ChristmasPopupConfig,
  GalleryItem,
  InquiryStatus,
  OfferDeal,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  PromoBanner,
  ServiceInquiry,
  SiteContent,
} from "@/lib/types";
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_INQUIRIES,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SITE_CONTENT,
} from "@/lib/seed-data";
import { slugify } from "@/lib/utils";

const STORAGE_KEY = "hands_holding_platform_v2";

interface PersistedState {
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  inquiries: ServiceInquiry[];
  christmasPopup: ChristmasPopupConfig;
  offers: OfferDeal[];
  banners: PromoBanner[];
  gallery: GalleryItem[];
  siteContent: SiteContent;
}

interface ToastState {
  id: number;
  message: string;
  type: "success" | "info" | "error";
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
  items: Order["items"];
  subtotalLKR: number;
  discountLKR: number;
  promoCode?: string;
  deliveryFeeLKR: number;
  totalLKR: number;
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
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  inquiries: ServiceInquiry[];
  christmasPopup: ChristmasPopupConfig;
  offers: OfferDeal[];
  banners: PromoBanner[];
  gallery: GalleryItem[];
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

  // Cart & Promo
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  appliedPromoCode: string;
  applyPromoCode: (code: string) => { ok: boolean; message: string; offer?: OfferDeal };
  removePromoCode: () => void;
  getPromoDiscount: (subtotal: number, deliveryFee: number) => { discount: number; freeDelivery: boolean; offer?: OfferDeal };

  // Orders & Inquiries
  createOrder: (input: CreateOrderInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderPaymentStatus: (orderId: string, status: PaymentStatus) => void;
  updateOrderDelivery: (
    orderId: string,
    patch: { courier?: string; trackingNumber?: string; deliveryDate?: string; deliveryNotes?: string }
  ) => void;
  markOrderRead: (orderId: string) => void;
  markAllOrdersRead: () => void;
  unreadOrdersCount: number;

  createInquiry: (input: CreateInquiryInput) => ServiceInquiry;
  updateInquiry: (
    id: string,
    patch: Partial<Pick<ServiceInquiry, "status" | "assignedTeam" | "adminNotes" | "isReadByAdmin">>
  ) => void;
  unreadInquiriesCount: number;

  // Admin Products CRUD
  addProduct: (product: Omit<Product, "id" | "createdAt" | "slug"> & { slug?: string }) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  duplicateProduct: (id: string) => Product | null;

  // Admin Content, Offers, Banners, Gallery
  updateSiteContent: (patch: Partial<SiteContent>) => void;
  updateChristmasPopup: (patch: Partial<ChristmasPopupConfig>) => void;
  addOffer: (offer: Omit<OfferDeal, "id">) => void;
  updateOffer: (id: string, patch: Partial<OfferDeal>) => void;
  deleteOffer: (id: string) => void;
  addBanner: (banner: Omit<PromoBanner, "id">) => void;
  updateBanner: (id: string, patch: Partial<PromoBanner>) => void;
  deleteBanner: (id: string) => void;
  addGalleryItem: (item: Omit<GalleryItem, "id">) => void;
  deleteGalleryItem: (id: string) => void;

  // Reset
  resetStoreData: () => void;
}

const defaultPersistedState: PersistedState = {
  categories: INITIAL_CATEGORIES,
  products: INITIAL_PRODUCTS,
  cart: [],
  orders: INITIAL_ORDERS,
  inquiries: INITIAL_INQUIRIES,
  christmasPopup: INITIAL_CHRISTMAS_POPUP,
  offers: INITIAL_OFFERS,
  banners: INITIAL_BANNERS,
  gallery: INITIAL_GALLERY,
  siteContent: INITIAL_SITE_CONTENT,
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(defaultPersistedState);
  const [hydrated, setHydrated] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [christmasModalOpen, setChristmasModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>("");
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, type: "success" | "info" | "error" = "success") => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  }, []);

  // Load persisted state on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState({
          categories: parsed.categories?.length ? parsed.categories : INITIAL_CATEGORIES,
          products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
          cart: Array.isArray(parsed.cart) ? parsed.cart : [],
          orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_ORDERS,
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : INITIAL_INQUIRIES,
          christmasPopup: parsed.christmasPopup
            ? { ...INITIAL_CHRISTMAS_POPUP, ...parsed.christmasPopup }
            : INITIAL_CHRISTMAS_POPUP,
          offers: Array.isArray(parsed.offers) ? parsed.offers : INITIAL_OFFERS,
          banners: Array.isArray(parsed.banners) ? parsed.banners : INITIAL_BANNERS,
          gallery: Array.isArray(parsed.gallery) ? parsed.gallery : INITIAL_GALLERY,
          siteContent: parsed.siteContent
            ? {
                ...INITIAL_SITE_CONTENT,
                ...parsed.siteContent,
                deliveryRates: {
                  ...INITIAL_SITE_CONTENT.deliveryRates,
                  ...(parsed.siteContent.deliveryRates || {}),
                },
                bankDetails: {
                  ...INITIAL_SITE_CONTENT.bankDetails,
                  ...(parsed.siteContent.bankDetails || {}),
                },
              }
            : INITIAL_SITE_CONTENT,
        });
      }
    } catch {
      // Fallback to default state
    }
    setHydrated(true);
  }, []);

  // Persist state on change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Multi-tab real-time sync between Admin and Storefront
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as PersistedState;
          setState(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(
    () =>
      state.cart.reduce((sum, item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        return sum + (prod ? prod.priceLKR * item.quantity : 0);
      }, 0),
    [state.cart, state.products]
  );

  const addToCart = useCallback(
    (productId: string, quantity = 1, openDrawer = true) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      setState((prev) => {
        const existing = prev.cart.find((c) => c.productId === productId);
        const nextCart = existing
          ? prev.cart.map((c) =>
              c.productId === productId ? { ...c, quantity: c.quantity + quantity } : c
            )
          : [...prev.cart, { productId, quantity }];
        return { ...prev, cart: nextCart };
      });
      showToast(`Added "${product.name}" to cart`);
      if (openDrawer) setCartOpen(true);
    },
    [state.products, showToast]
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        quantity <= 0
          ? prev.cart.filter((c) => c.productId !== productId)
          : prev.cart.map((c) => (c.productId === productId ? { ...c, quantity } : c)),
    }));
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
    setAppliedPromoCode("");
  }, []);

  const applyPromoCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: "Please enter a promo code." };
      }
      const offer = state.offers.find(
        (o) => o.active && o.code.trim().toUpperCase() === normalized
      );
      if (!offer) {
        // Also check Christmas popup code dynamically
        if (
          state.christmasPopup.enabled &&
          state.christmasPopup.promoCode.trim().toUpperCase() === normalized
        ) {
          setAppliedPromoCode(normalized);
          showToast(`Christmas offer ${normalized} applied!`);
          return {
            ok: true,
            message: `${state.christmasPopup.discountPercent}% Christmas discount applied!`,
          };
        }
        return { ok: false, message: "Invalid or expired promo code." };
      }
      setAppliedPromoCode(normalized);
      showToast(`Promo code ${normalized} applied!`);
      return { ok: true, message: `${offer.title} applied!`, offer };
    },
    [state.offers, state.christmasPopup, showToast]
  );

  const removePromoCode = useCallback(() => {
    setAppliedPromoCode("");
  }, []);

  const getPromoDiscount = useCallback(
    (subtotal: number, deliveryFee: number) => {
      if (!appliedPromoCode) return { discount: 0, freeDelivery: false };
      const code = appliedPromoCode.trim().toUpperCase();
      const offer = state.offers.find((o) => o.active && o.code.trim().toUpperCase() === code);
      if (offer) {
        if (subtotal < offer.minOrderLKR) {
          return { discount: 0, freeDelivery: false, offer };
        }
        if (offer.discountType === "percentage") {
          return {
            discount: Math.round((subtotal * offer.discountValue) / 100),
            freeDelivery: false,
            offer,
          };
        }
        if (offer.discountType === "fixed") {
          return {
            discount: Math.min(subtotal, offer.discountValue),
            freeDelivery: false,
            offer,
          };
        }
        if (offer.discountType === "free_delivery") {
          return {
            discount: 0,
            freeDelivery: deliveryFee > 0,
            offer,
          };
        }
      }
      if (
        state.christmasPopup.enabled &&
        state.christmasPopup.promoCode.trim().toUpperCase() === code
      ) {
        return {
          discount: Math.round((subtotal * state.christmasPopup.discountPercent) / 100),
          freeDelivery: false,
        };
      }
      return { discount: 0, freeDelivery: false };
    },
    [appliedPromoCode, state.offers, state.christmasPopup]
  );

  const createOrder = useCallback(
    (input: CreateOrderInput): Order => {
      const nextNum = 1043 + state.orders.length;
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `HH-2026-${nextNum}`,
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
            ? "Hands Holding Fleet"
            : "PromptXpress",
        paymentMethod: input.paymentMethod,
        paymentStatus:
          input.paymentStatus ||
          (input.paymentMethod === "CARD" ? "paid" : "pending"),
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

      setState((prev) => {
        // Deduct ordered stock
        const updatedProducts = prev.products.map((prod) => {
          const orderedItem = input.items.find((i) => i.productId === prod.id);
          if (!orderedItem) return prod;
          const nextStock = Math.max(0, prod.stock - orderedItem.quantity);
          return {
            ...prod,
            stock: nextStock,
            availability:
              nextStock === 0
                ? ("pre_order" as const)
                : nextStock <= 5
                ? ("low_stock" as const)
                : ("in_stock" as const),
          };
        });
        return {
          ...prev,
          products: updatedProducts,
          orders: [newOrder, ...prev.orders],
        };
      });

      showToast(`Order ${newOrder.orderNumber} sent to Hands Holding!`);
      return newOrder;
    },
    [state.orders.length, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, orderStatus: status, isReadByAdmin: true } : o
        ),
      }));
      showToast(`Order status updated to ${status.replace(/_/g, " ")}`);
    },
    [showToast]
  );

  const updateOrderPaymentStatus = useCallback(
    (orderId: string, paymentStatus: PaymentStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, paymentStatus, isReadByAdmin: true } : o
        ),
      }));
      showToast("Payment status updated");
    },
    [showToast]
  );

  const updateOrderDelivery = useCallback(
    (
      orderId: string,
      patch: { courier?: string; trackingNumber?: string; deliveryDate?: string; deliveryNotes?: string }
    ) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, ...patch, isReadByAdmin: true } : o
        ),
      }));
      showToast("Delivery dispatch details saved");
    },
    [showToast]
  );

  const markOrderRead = useCallback((orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, isReadByAdmin: true } : o)),
    }));
  }, []);

  const markAllOrdersRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => ({ ...o, isReadByAdmin: true })),
    }));
  }, []);

  const createInquiry = useCallback(
    (input: CreateInquiryInput): ServiceInquiry => {
      const nextNum = 313 + state.inquiries.length;
      const newInquiry: ServiceInquiry = {
        id: `inq-${Date.now()}`,
        ticketNumber: `ENG-2026-${nextNum}`,
        ...input,
        status: "new",
        createdAt: new Date().toISOString(),
        isReadByAdmin: false,
      };
      setState((prev) => ({
        ...prev,
        inquiries: [newInquiry, ...prev.inquiries],
      }));
      showToast(`Request ${newInquiry.ticketNumber} submitted to Engineering Desk!`);
      return newInquiry;
    },
    [state.inquiries.length, showToast]
  );

  const updateInquiry = useCallback(
    (
      id: string,
      patch: Partial<Pick<ServiceInquiry, "status" | "assignedTeam" | "adminNotes" | "isReadByAdmin">>
    ) => {
      setState((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inq) =>
          inq.id === id ? { ...inq, ...patch, isReadByAdmin: true } : inq
        ),
      }));
      showToast("Service lead updated");
    },
    [showToast]
  );

  const addProduct = useCallback(
    (input: Omit<Product, "id" | "createdAt" | "slug"> & { slug?: string }): Product => {
      const created: Product = {
        ...input,
        id: `prod-${Date.now()}`,
        slug: input.slug || `${slugify(input.name)}-${Date.now().toString().slice(-4)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, products: [created, ...prev.products] }));
      showToast(`Product "${created.name}" published to storefront`);
      return created;
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
      showToast("Product updated live on storefront");
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        cart: prev.cart.filter((c) => c.productId !== id),
      }));
      showToast("Product removed from catalog", "info");
    },
    [showToast]
  );

  const duplicateProduct = useCallback(
    (id: string): Product | null => {
      const target = state.products.find((p) => p.id === id);
      if (!target) return null;
      const copy: Product = {
        ...target,
        id: `prod-${Date.now()}`,
        name: `${target.name} (Copy)`,
        sku: `${target.sku}-CPY`,
        slug: `${target.slug}-${Date.now().toString().slice(-4)}`,
        status: "draft",
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, products: [copy, ...prev.products] }));
      showToast("Product duplicated as Draft");
      return copy;
    },
    [state.products, showToast]
  );

  const updateSiteContent = useCallback(
    (patch: Partial<SiteContent>) => {
      setState((prev) => ({
        ...prev,
        siteContent: { ...prev.siteContent, ...patch },
      }));
      showToast("Storefront content & settings published!");
    },
    [showToast]
  );

  const updateChristmasPopup = useCallback(
    (patch: Partial<ChristmasPopupConfig>) => {
      setState((prev) => ({
        ...prev,
        christmasPopup: { ...prev.christmasPopup, ...patch },
      }));
      showToast("Christmas Offer Popup updated!");
    },
    [showToast]
  );

  const addOffer = useCallback(
    (offer: Omit<OfferDeal, "id">) => {
      setState((prev) => ({
        ...prev,
        offers: [{ ...offer, id: `offer-${Date.now()}` }, ...prev.offers],
      }));
      showToast(`Offer "${offer.code}" created!`);
    },
    [showToast]
  );

  const updateOffer = useCallback(
    (id: string, patch: Partial<OfferDeal>) => {
      setState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) => (o.id === id ? { ...o, ...patch } : o)),
      }));
      showToast("Offer updated!");
    },
    [showToast]
  );

  const deleteOffer = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        offers: prev.offers.filter((o) => o.id !== id),
      }));
      showToast("Offer deleted", "info");
    },
    [showToast]
  );

  const addBanner = useCallback(
    (banner: Omit<PromoBanner, "id">) => {
      setState((prev) => ({
        ...prev,
        banners: [{ ...banner, id: `ban-${Date.now()}` }, ...prev.banners],
      }));
      showToast("Banner added to storefront!");
    },
    [showToast]
  );

  const updateBanner = useCallback(
    (id: string, patch: Partial<PromoBanner>) => {
      setState((prev) => ({
        ...prev,
        banners: prev.banners.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      }));
      showToast("Banner updated!");
    },
    [showToast]
  );

  const deleteBanner = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        banners: prev.banners.filter((b) => b.id !== id),
      }));
      showToast("Banner deleted", "info");
    },
    [showToast]
  );

  const addGalleryItem = useCallback(
    (item: Omit<GalleryItem, "id">) => {
      setState((prev) => ({
        ...prev,
        gallery: [{ ...item, id: `gal-${Date.now()}` }, ...prev.gallery],
      }));
      showToast("Added to Gallery!");
    },
    [showToast]
  );

  const deleteGalleryItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => g.id !== id),
      }));
      showToast("Removed from Gallery", "info");
    },
    [showToast]
  );

  const resetStoreData = useCallback(() => {
    setState(defaultPersistedState);
    localStorage.removeItem(STORAGE_KEY);
    setAppliedPromoCode("");
    showToast("Storefront & Admin reset to factory defaults", "info");
  }, [showToast]);

  const unreadOrdersCount = useMemo(
    () => state.orders.filter((o) => !o.isReadByAdmin).length,
    [state.orders]
  );

  const unreadInquiriesCount = useMemo(
    () => state.inquiries.filter((i) => !i.isReadByAdmin).length,
    [state.inquiries]
  );

  const value: StoreContextValue = {
    hydrated,
    ...state,
    cartOpen,
    setCartOpen,
    christmasModalOpen,
    setChristmasModalOpen,
    quickViewProduct,
    setQuickViewProduct,
    toast,
    showToast,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    appliedPromoCode,
    applyPromoCode,
    removePromoCode,
    getPromoDiscount,
    createOrder,
    updateOrderStatus,
    updateOrderPaymentStatus,
    updateOrderDelivery,
    markOrderRead,
    markAllOrdersRead,
    unreadOrdersCount,
    createInquiry,
    updateInquiry,
    unreadInquiriesCount,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    updateSiteContent,
    updateChristmasPopup,
    addOffer,
    updateOffer,
    deleteOffer,
    addBanner,
    updateBanner,
    deleteBanner,
    addGalleryItem,
    deleteGalleryItem,
    resetStoreData,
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
