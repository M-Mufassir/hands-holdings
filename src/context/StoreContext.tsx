"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  CartItem,
  Category,
  ChristmasPopupConfig,
  GalleryItem,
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
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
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
  originalBytes: number;
  optimizedBytes: number;
  savingsPercent: number;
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
  adminUser: { username: string; role: string } | null;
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

  // Sync & Media Upload
  refreshStorefront: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  uploadMedia: (file: File, folder?: string) => Promise<UploadResult | null>;

  // Cart
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  // Orders & Inquiries (persisted to SQLite)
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

  // Admin Products CRUD (SQLite)
  addProduct: (product: Omit<Product, "id" | "createdAt" | "slug"> & { slug?: string }) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  duplicateProduct: (id: string) => void;

  // Admin Content, Popup, Banners, Gallery (SQLite)
  updateSiteContent: (patch: Partial<SiteContent>) => void;
  updateChristmasPopup: (patch: Partial<ChristmasPopupConfig>) => void;
  addBanner: (banner: Omit<PromoBanner, "id">) => void;
  updateBanner: (id: string, patch: Partial<PromoBanner>) => void;
  deleteBanner: (id: string) => void;
  addGalleryItem: (item: Omit<GalleryItem, "id">) => void;
  deleteGalleryItem: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") && pathname !== "/admin/login";

  const [hydrated, setHydrated] = useState(false);
  const [adminUser, setAdminUser] = useState<{ username: string; role: string } | null>(null);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<ServiceInquiry[]>([]);
  const [christmasPopup, setChristmasPopup] =
    useState<ChristmasPopupConfig>(INITIAL_CHRISTMAS_POPUP);
  const [offers] = useState<OfferDeal[]>(INITIAL_OFFERS);
  const [banners, setBanners] = useState<PromoBanner[]>(INITIAL_BANNERS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [siteContent, setSiteContent] = useState<SiteContent>(INITIAL_SITE_CONTENT);

  const [cartOpen, setCartOpen] = useState(false);
  const [christmasModalOpen, setChristmasModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "info" | "error" = "success") => {
      const id = Date.now();
      setToast({ id, message, type });
      setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3800);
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

  // Fetch public storefront data from SQLite
  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch("/api/storefront", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.banners)) setBanners(data.banners);
      if (Array.isArray(data.gallery)) setGallery(data.gallery);
      if (data.christmasPopup) setChristmasPopup(data.christmasPopup);
      if (data.siteContent) setSiteContent(data.siteContent);
    } catch {
      // fallback to initial data if offline
    } finally {
      setHydrated(true);
    }
  }, []);

  // Fetch full authenticated Admin dataset from SQLite
  const refreshAdminData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/bootstrap", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) setAdminUser(data.user);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.orders)) setOrders(data.orders);
      if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
      if (Array.isArray(data.banners)) setBanners(data.banners);
      if (Array.isArray(data.gallery)) setGallery(data.gallery);
      if (data.christmasPopup) setChristmasPopup(data.christmasPopup);
      if (data.siteContent) setSiteContent(data.siteContent);
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (isAdminRoute) {
      refreshAdminData();
    } else if (pathname !== "/admin/login") {
      refreshStorefront();
    } else {
      setHydrated(true);
    }
  }, [isAdminRoute, pathname, refreshAdminData, refreshStorefront]);

  // Server-side optimized media upload (auto-converts Images -> WebP & Videos -> Faststart MP4)
  const uploadMedia = useCallback(
    async (file: File, folder = "general"): Promise<UploadResult | null> => {
      try {
        showToast(
          file.type.startsWith("video/")
            ? "Optimizing & uploading video (please wait)..."
            : "Compressing to WebP & uploading...",
          "info"
        );
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", folder);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Upload failed.", "error");
          return null;
        }
        const kb = Math.max(1, Math.round((data.optimizedBytes || 0) / 1024));
        showToast(
          `Optimized ${data.kind === "video" ? "MP4" : "WebP"} saved (${kb} KB, ${
            data.savingsPercent
          }% smaller)!`
        );
        return data as UploadResult;
      } catch {
        showToast("Upload failed. Please try again.", "error");
        return null;
      }
    },
    [showToast]
  );

  // Cart helpers
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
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

  // Orders (Public POST -> SQLite)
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
            ? "Hands Holding Fleet"
            : "PromptXpress",
        paymentMethod: input.paymentMethod,
        paymentStatus:
          input.paymentStatus || (input.paymentMethod === "CARD" ? "paid" : "pending"),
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

      // Optimistically update local product stock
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

      // Persist immediately to SQLite
      fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
        .then(async (res) => {
          if (res.ok) {
            const data = await res.json();
            if (data.order) {
              setOrders((prev) => [data.order, ...prev]);
            }
          }
        })
        .catch(() => {});

      showToast(`Order ${tempOrder.orderNumber} submitted to Hands Holding!`);
      return tempOrder;
    },
    [showToast]
  );

  // Admin Order Mutations -> SQLite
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
      patchOrder(orderId, { paymentStatus }, "Payment status updated");
    },
    [patchOrder]
  );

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

  // Service Inquiries (Public POST -> SQLite)
  const createInquiry = useCallback(
    (input: CreateInquiryInput): ServiceInquiry => {
      const tempInquiry: ServiceInquiry = {
        id: `inq-${Date.now()}`,
        ticketNumber: `ENG-2026-${Math.floor(400 + Math.random() * 590)}`,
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

      showToast(`Request ${tempInquiry.ticketNumber} submitted to Engineering Desk!`);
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

  // Admin Products CRUD -> SQLite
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
        showToast(`Product "${data.product.name}" saved to database`);
      } catch {
        showToast("Error creating product.", "error");
      }
    },
    [showToast]
  );

  const updateProduct = useCallback(
    async (id: string, patch: Partial<Product>) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.ok && data.product) {
          setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
          showToast("Product saved to database");
        } else {
          showToast(data.error || "Failed to update product.", "error");
        }
      } catch {
        showToast("Error saving product.", "error");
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

  // Admin Site Content, Popup, Banners, Gallery -> SQLite
  const updateSiteContent = useCallback(
    async (patch: Partial<SiteContent>) => {
      setSiteContent((prev) => ({ ...prev, ...patch }));
      try {
        const res = await fetch("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.ok && data.siteContent) {
          setSiteContent(data.siteContent);
          showToast("Storefront content & settings saved!");
        }
      } catch {
        showToast("Failed to save settings.", "error");
      }
    },
    [showToast]
  );

  const updateChristmasPopup = useCallback(
    async (patch: Partial<ChristmasPopupConfig>) => {
      setChristmasPopup((prev) => ({ ...prev, ...patch }));
      try {
        const res = await fetch("/api/admin/popup", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (res.ok && data.christmasPopup) {
          setChristmasPopup(data.christmasPopup);
          showToast("Offer banner & popup published!");
        }
      } catch {
        showToast("Failed to save offer banner.", "error");
      }
    },
    [showToast]
  );

  const addBanner = useCallback(
    async (banner: Omit<PromoBanner, "id">) => {
      try {
        const res = await fetch("/api/admin/banners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(banner),
        });
        const data = await res.json();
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
      setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
      try {
        const res = await fetch(`/api/admin/banners/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (res.ok) showToast("Banner updated!");
      } catch {
        showToast("Error updating banner.", "error");
      }
    },
    [showToast]
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      setBanners((prev) => prev.filter((b) => b.id !== id));
      try {
        const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
        if (res.ok) showToast("Banner deleted", "info");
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
          setGallery((prev) => [data.item, ...prev]);
          showToast("Added to Gallery!");
        }
      } catch {
        showToast("Error adding gallery photo.", "error");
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

  const unreadOrdersCount = useMemo(
    () => orders.filter((o) => !o.isReadByAdmin).length,
    [orders]
  );

  const unreadInquiriesCount = useMemo(
    () => inquiries.filter((i) => !i.isReadByAdmin).length,
    [inquiries]
  );

  const value: StoreContextValue = {
    hydrated,
    adminUser,
    categories,
    products,
    cart,
    orders,
    inquiries,
    christmasPopup,
    offers,
    banners,
    gallery,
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
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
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
    addBanner,
    updateBanner,
    deleteBanner,
    addGalleryItem,
    deleteGalleryItem,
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
