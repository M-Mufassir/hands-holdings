"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  MessageCircle,
  Gift,
  Wrench,
  Cpu,
  Zap,
  MapPin,
  Phone,
  CheckCircle2,
  Maximize2,
  X,
  Store,
  Award,
  Pause,
  Play,
  Wind,
  Building2,
  Search,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HeroVideoCanvas } from "@/components/storefront/HeroVideoCanvas";
import { BrandMarquee } from "@/components/storefront/BrandMarquee";
import { buildProductWhatsAppMessage, buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { Category, GalleryItem } from "@/lib/types";

const CLOUDINARY_FLAGSHIP_BANNER =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp";
const CLOUDINARY_NEW_ARRIVALS_BANNER =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/electrical-new-arrivals.webp";
const CLOUDINARY_OFFER_FALLBACK =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp";
const CLOUDINARY_AC_SERVICE =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/ac-service-repair.webp";
const CLOUDINARY_ELEVATOR_SERVICE =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp";

interface BentoDepartmentTheme {
  slug: string;
  spanClass: string;
  cardClass: string;
  badgeClass: string;
  titleClass: string;
  skuClass: string;
  drawerBarClass: string;
  isDarkText: boolean;
  miniCardLimit: number;
}

const COLORFUL_BENTO_THEMES: BentoDepartmentTheme[] = [
  {
    slug: "arduino-boards",
    spanClass: "col-span-2 lg:col-span-4",
    cardClass:
      "bg-gradient-to-br from-[#0c1220] via-[#0f1d2e] to-[#0a2a36] border border-cyan-500/30 shadow-lg hover:border-cyan-400/70",
    badgeClass: "bg-cyan-400/20 text-cyan-200 border border-cyan-400/30",
    titleClass: "text-white",
    skuClass: "text-cyan-300/90",
    drawerBarClass: "bg-cyan-500 text-slate-950",
    isDarkText: false,
    miniCardLimit: 3,
  },
  {
    slug: "sensors-modules",
    spanClass: "col-span-2 lg:col-span-4",
    cardClass:
      "bg-gradient-to-br from-indigo-50 via-white to-blue-100/90 border border-indigo-200/90 shadow-sm hover:border-indigo-400 hover:shadow-lg",
    badgeClass: "bg-indigo-600 text-white",
    titleClass: "text-indigo-950",
    skuClass: "text-indigo-700/80",
    drawerBarClass: "bg-indigo-600 text-white",
    isDarkText: true,
    miniCardLimit: 3,
  },
  {
    slug: "displays-audio",
    spanClass: "col-span-1 lg:col-span-2",
    cardClass:
      "bg-gradient-to-br from-violet-50 via-white to-fuchsia-100/80 border border-violet-200/90 shadow-sm hover:border-violet-400 hover:shadow-lg",
    badgeClass: "bg-violet-600 text-white",
    titleClass: "text-violet-950",
    skuClass: "text-violet-700/80",
    drawerBarClass: "bg-violet-600 text-white",
    isDarkText: true,
    miniCardLimit: 2,
  },
  {
    slug: "soldering-welding-tools",
    spanClass: "col-span-1 lg:col-span-2",
    cardClass:
      "bg-gradient-to-br from-amber-50 via-white to-orange-100/85 border border-amber-300/80 shadow-sm hover:border-orange-400 hover:shadow-lg",
    badgeClass: "bg-orange-600 text-white",
    titleClass: "text-amber-950",
    skuClass: "text-orange-700/85",
    drawerBarClass: "bg-orange-600 text-white",
    isDarkText: true,
    miniCardLimit: 2,
  },
  {
    slug: "motors-wheels",
    spanClass: "col-span-1 lg:col-span-2",
    cardClass:
      "bg-gradient-to-br from-emerald-50 via-white to-teal-100/85 border border-emerald-200/90 shadow-sm hover:border-emerald-400 hover:shadow-lg",
    badgeClass: "bg-emerald-600 text-white",
    titleClass: "text-emerald-950",
    skuClass: "text-emerald-700/85",
    drawerBarClass: "bg-emerald-600 text-white",
    isDarkText: true,
    miniCardLimit: 2,
  },
  {
    slug: "solar-pumps",
    spanClass: "col-span-1 lg:col-span-2",
    cardClass:
      "bg-gradient-to-br from-lime-50 via-white to-yellow-100/85 border border-lime-300/80 shadow-sm hover:border-lime-500 hover:shadow-lg",
    badgeClass: "bg-lime-700 text-white",
    titleClass: "text-lime-950",
    skuClass: "text-lime-800/85",
    drawerBarClass: "bg-lime-700 text-white",
    isDarkText: true,
    miniCardLimit: 2,
  },
  {
    slug: "led-solar-lighting",
    spanClass: "col-span-2 lg:col-span-4",
    cardClass:
      "bg-gradient-to-br from-sky-50 via-white to-cyan-100/85 border border-sky-200/90 shadow-sm hover:border-sky-400 hover:shadow-lg",
    badgeClass: "bg-sky-600 text-white",
    titleClass: "text-sky-950",
    skuClass: "text-sky-700/85",
    drawerBarClass: "bg-sky-600 text-white",
    isDarkText: true,
    miniCardLimit: 3,
  },
  {
    slug: "air-conditioning-fans",
    spanClass: "col-span-2 lg:col-span-4",
    cardClass:
      "bg-gradient-to-br from-[#a81016] via-[#c8161d] to-[#e02424] border border-red-400/40 shadow-lg hover:border-white/50",
    badgeClass: "bg-white/20 text-white border border-white/25",
    titleClass: "text-white",
    skuClass: "text-red-100/90",
    drawerBarClass: "bg-[#0e1116] text-white",
    isDarkText: false,
    miniCardLimit: 3,
  },
];

const HERO_INTENT_PILLS = [
  { label: "Build a robot", href: "/shop?category=arduino-boards", primary: true },
  { label: "Weld or repair", href: "/shop?category=soldering-welding-tools", primary: false },
  { label: "Cool my space", href: "/shop?category=air-conditioning-fans", primary: false },
];

export default function HomePage() {
  const router = useRouter();
  const {
    categories,
    products,
    siteContent,
    christmasPopup,
    setChristmasModalOpen,
    banners,
    gallery,
    addToCart,
    createOrder,
  } = useStore();

  const [videoPaused, setVideoPaused] = useState(false);
  const [heroQuery, setHeroQuery] = useState("");
  const [heroFocused, setHeroFocused] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const [productTab, setProductTab] = useState<"featured" | "offers" | "new" | "bestsellers">(
    "featured"
  );
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const [carouselHovered, setCarouselHovered] = useState(false);
  const pickedTrackRef = useRef<HTMLDivElement | null>(null);

  const [drawerCategory, setDrawerCategory] = useState<Category | null>(null);
  const [galleryTab, setGalleryTab] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products]
  );

  const offersLive = Boolean(christmasPopup.enabled);

  const offerProducts = useMemo(
    () => (offersLive ? activeProducts.filter((p) => p.christmasDeal) : []),
    [activeProducts, offersLive]
  );

  // Curated floating Best Seller Spotlight items inside Hero Video
  const heroSpotlights = useMemo(() => {
    const preferredCodes = ["01209", "01404", "01208", "WL-8000"];
    const picked = preferredCodes
      .map((code) => activeProducts.find((p) => p.itemCode === code))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return picked.length > 0 ? picked : activeProducts.slice(0, 3);
  }, [activeProducts]);

  const currentSpotlight = heroSpotlights[spotlightIndex % Math.max(1, heroSpotlights.length)];

  // Gentle auto-cycle for hero spotlight card every 5s
  useEffect(() => {
    if (heroSpotlights.length <= 1) return;
    const timer = setInterval(() => {
      setSpotlightIndex((i) => (i + 1) % heroSpotlights.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroSpotlights.length]);

  const heroInstantMatches = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return activeProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.itemCode || "").toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [heroQuery, activeProducts]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (!q) {
      router.push("/shop");
      return;
    }
    setHeroFocused(false);
    router.push(`/shop?q=${encodeURIComponent(q)}`);
  };

  const effectiveProductTab =
    productTab === "offers" && (!offersLive || offerProducts.length === 0)
      ? "featured"
      : productTab;

  const displayedProducts = useMemo(() => {
    if (effectiveProductTab === "offers") {
      return offerProducts.slice(0, 12);
    }
    if (effectiveProductTab === "new") {
      return activeProducts
        .filter((p) => p.badge?.toLowerCase().includes("new"))
        .concat(activeProducts)
        .filter((v, idx, arr) => arr.findIndex((x) => x.id === v.id) === idx)
        .slice(0, 12);
    }
    if (effectiveProductTab === "bestsellers") {
      return [...activeProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 12);
    }
    const topPriority = [
      "01209",
      "01208",
      "01257",
      "WL-DOC90",
      "WL-8000",
      "AC-12000",
      "SL-50W",
      "TL-5134",
      "01302",
      "01404",
      "FN-86484",
      "01618",
    ];
    const priorityItems = topPriority
      .map((code) => activeProducts.find((p) => p.itemCode === code))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const rest = activeProducts.filter(
      (p) => p.featured && !priorityItems.some((pi) => pi.id === p.id)
    );
    return [...priorityItems, ...rest].slice(0, 12);
  }, [activeProducts, offerProducts, effectiveProductTab]);

  // Duplicated items for buttery seamless infinite horizontal auto-scroll
  const loopedProducts = useMemo(() => {
    if (displayedProducts.length <= 3) return displayedProducts;
    return [...displayedProducts, ...displayedProducts];
  }, [displayedProducts]);

  // Smooth continuous auto-scrolling for "Picked for you" (pauses instantly on hover/touch)
  useEffect(() => {
    const el = pickedTrackRef.current;
    if (!el || !autoScrollEnabled || carouselHovered || displayedProducts.length <= 3) return;

    let frameId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        el.scrollLeft += speedPxPerSec * dt;
        if (el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [autoScrollEnabled, carouselHovered, displayedProducts.length]);

  const stepPickedCarousel = (dir: -1 | 1) => {
    const el = pickedTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 315, behavior: "smooth" });
  };

  // Colorful Bento Departments with real nested mini-products
  const bentoDepartments = useMemo(() => {
    const mapped = COLORFUL_BENTO_THEMES.map((cfg) => {
      const cat = categories.find((c) => c.slug === cfg.slug);
      if (!cat) return null;
      const catProducts = activeProducts.filter((p) => p.categorySlug === cat.slug);
      return {
        ...cfg,
        cat,
        count: catProducts.length,
        previewProducts: catProducts.slice(0, cfg.miniCardLimit),
      };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));

    const extras = categories
      .filter((c) => !COLORFUL_BENTO_THEMES.some((b) => b.slug === c.slug))
      .map((cat) => {
        const catProducts = activeProducts.filter((p) => p.categorySlug === cat.slug);
        return {
          slug: cat.slug,
          spanClass: "col-span-2 lg:col-span-4",
          cardClass:
            "bg-gradient-to-br from-slate-50 via-white to-slate-100 border border-slate-200 shadow-sm hover:border-[#d4181f]",
          badgeClass: "bg-slate-900 text-white",
          titleClass: "text-[#0a0e16]",
          skuClass: "text-slate-500",
          drawerBarClass: "bg-[#0a0e16] text-white",
          isDarkText: true,
          miniCardLimit: 3,
          cat,
          count: catProducts.length,
          previewProducts: catProducts.slice(0, 3),
        };
      });

    return [...mapped, ...extras];
  }, [categories, activeProducts]);

  const drawerProducts = useMemo(() => {
    if (!drawerCategory) return [];
    return activeProducts.filter((p) => p.categorySlug === drawerCategory.slug).slice(0, 14);
  }, [activeProducts, drawerCategory]);

  const filteredGallery = useMemo(() => {
    const list =
      galleryTab === "All" ? gallery : gallery.filter((g) => g.category === galleryTab);
    return list.slice(0, 7);
  }, [gallery, galleryTab]);

  const activeMidBanners = useMemo(
    () => banners.filter((b) => b.active && b.position === "mid_page"),
    [banners]
  );

  const orderWaNum = siteContent.whatsappNumber || "94722022402";
  const serviceWaNum = siteContent.serviceWhatsappNumber || "94722042204";

  const handleQuickDrawerWhatsApp = (prod: (typeof activeProducts)[number]) => {
    const order = createOrder({
      source: "whatsapp",
      customerName: "WhatsApp Quick Inquiry",
      phone: "Direct WhatsApp Chat",
      address: "Confirming delivery via WhatsApp",
      city: "Negombo",
      district: "Negombo / Gampaha",
      deliveryMethod: "delivery",
      paymentMethod: "COD",
      items: [
        {
          productId: prod.id,
          itemCode: prod.itemCode,
          sku: prod.sku,
          name: prod.name,
          image: prod.images[0],
          priceLKR: prod.priceLKR,
          quantity: 1,
        },
      ],
      subtotalLKR: prod.priceLKR,
      discountLKR: 0,
      deliveryFeeLKR: siteContent.deliveryRates.negombo,
      totalLKR: prod.priceLKR + siteContent.deliveryRates.negombo,
    });
    const url = buildWhatsAppUrl(
      orderWaNum,
      `${buildProductWhatsAppMessage(prod, 1, "Negombo / Gampaha", "delivery")}\n\nOrder Ref: ${order.orderNumber}`
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. FULL-WIDTH EDGE-TO-EDGE DARK HERO WITH SEAMLESS SIDED BLENDED LIVE VIDEO */}
      <section className="bg-techno-dark relative w-full text-white overflow-hidden">
        {/* Right-Half Full-Bleed Live Video Canvas (Desktop: bleeds cleanly to right screen edge!) */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[54%] overflow-hidden bg-[#080b10]">
          <HeroVideoCanvas
            customVideoUrl={siteContent.heroVideo}
            posterUrl="/videos/hero-poster.webp"
            paused={videoPaused}
          />
          {/* Smooth Left Feather Blend into Full-Width Dark Hero + Subtle Top/Bottom Hairlines */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-[#090d14] via-[#090d14]/65 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#090d14]/55 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090d14]/85 via-[#090d14]/25 to-transparent" />
        </div>

        {/* Full-Width Content Container */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center min-h-[470px] lg:min-h-[540px] py-7 sm:py-10 lg:py-12">
            {/* LEFT COLUMN: Editorial Headline, Quick Intents, Live Search & CTAs */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#d4181f] animate-pulse shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-slate-200">
                  {siteContent.heroBadge || "Negombo Flagship Electronics & Robotics Hub"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[50px] font-extrabold tracking-tight text-white leading-[1.06]">
                What are you{" "}
                <span className="block bg-gradient-to-r from-[#ff4d54] via-[#fb7185] to-[#fbbf24] bg-clip-text text-transparent">
                  working on today?
                </span>
              </h1>

              <p className="text-xs sm:text-[15px] text-slate-300 leading-relaxed max-w-xl">
                {siteContent.heroSubtitle}
              </p>

              {/* Quick Intent Filter Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {HERO_INTENT_PILLS.map((pill) => (
                  <Link
                    key={pill.label}
                    href={pill.href}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                      pill.primary
                        ? "bg-[#d4181f] hover:bg-[#b51218] text-white shadow-md shadow-red-950/50"
                        : "border border-white/20 bg-white/8 hover:bg-white/16 text-slate-100"
                    }`}
                  >
                    {pill.label}
                  </Link>
                ))}
                {offersLive && (
                  <button
                    type="button"
                    onClick={() => setChristmasModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c56b]/45 bg-[#e8c56b]/15 hover:bg-[#e8c56b]/25 px-3.5 py-2 text-xs font-bold text-[#f8df9b] transition cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    <span>Special Offers Live</span>
                  </button>
                )}
              </div>

              {/* Live Instant Item-Code / Product Search Bar */}
              <div className="relative max-w-lg pt-0.5">
                <form
                  onSubmit={handleHeroSearch}
                  className="flex items-center rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-white/15"
                >
                  <Search className="ml-3 h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroQuery}
                    onFocus={() => setHeroFocused(true)}
                    onBlur={() => setTimeout(() => setHeroFocused(false), 180)}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Item code (01209), Arduino, ESP32, SHARP AC..."
                    className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm font-medium text-[#0e1116] placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                  >
                    Find
                  </button>
                </form>

                {heroFocused && heroQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#0e1116] shadow-2xl z-40">
                    {heroInstantMatches.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {heroInstantMatches.map((p) => (
                          <Link
                            key={p.id}
                            href={`/shop/${p.slug}`}
                            className="flex items-center gap-3 p-2.5 hover:bg-slate-50 transition"
                          >
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="h-10 w-10 rounded-lg bg-white border border-slate-100 object-contain p-1 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#0e1116] truncate">
                                {p.name}
                              </div>
                              <div className="font-mono text-[10px] text-slate-500">
                                {p.itemCode ? `#${p.itemCode} · ` : ""}
                                {p.brand}
                              </div>
                            </div>
                            <span className="font-mono text-xs font-extrabold text-[#d4181f] shrink-0">
                              {formatLKR(p.priceLKR)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3.5 text-center text-xs text-slate-500">
                        Press Find to search full catalog for &ldquo;{heroQuery}&rdquo;
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons + Compact Metrics */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/shop"
                  className="shimmer-hover inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-100 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#0a0e16] shadow-md transition"
                >
                  <span>Shop All {activeProducts.length} Items</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    orderWaNum,
                    "Hello Hands Holding Orders Desk! I'd like to inquire about ordering electronics products."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Order on WhatsApp</span>
                </a>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/6 hover:bg-white/14 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition"
                >
                  <Wind className="h-4 w-4 text-sky-400" />
                  <span>AC &amp; Lift Services</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] font-medium text-slate-400">
                <span>5,000+ electronics SKUs</span>
                <span className="text-slate-600">·</span>
                <span>Negombo HQ</span>
                <span className="text-slate-600">·</span>
                <span>2-year warranty</span>
                <span className="text-slate-600">·</span>
                <span>Island-wide delivery</span>
              </div>
            </div>

            {/* RIGHT COLUMN: Mobile/Tablet Embedded Video + Desktop Floating Video Controls & Best Seller Spotlight */}
            <div className="lg:col-span-6 flex flex-col justify-between lg:h-full lg:min-h-[440px]">
              {/* Mobile & Tablet Video Pane */}
              <div className="lg:hidden relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#080b10] shadow-2xl">
                <HeroVideoCanvas
                  customVideoUrl={siteContent.heroVideo}
                  posterUrl="/videos/hero-poster.webp"
                  paused={videoPaused}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent" />
                <button
                  type="button"
                  onClick={() => setVideoPaused((v) => !v)}
                  className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md cursor-pointer"
                >
                  {videoPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                  <span>{videoPaused ? "Play" : "Live"}</span>
                </button>
              </div>

              {/* Desktop Top-Right Live/Pause Control */}
              <div className="hidden lg:flex justify-end">
                <button
                  type="button"
                  onClick={() => setVideoPaused((v) => !v)}
                  aria-label={videoPaused ? "Play hero video" : "Pause hero video"}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/50 hover:bg-black/75 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition cursor-pointer"
                >
                  {videoPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span>{videoPaused ? "Play Video" : "Live Video"}</span>
                </button>
              </div>

              {/* Floating Best Seller Spotlight Card */}
              {currentSpotlight && (
                <div className="mt-3 lg:mt-auto lg:ml-auto w-full lg:max-w-md">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/95 backdrop-blur-md p-2.5 sm:p-3 text-[#0e1116] shadow-2xl border border-white/80">
                    <Link
                      href={`/shop/${currentSpotlight.slug}`}
                      className="flex items-center gap-3 min-w-0 flex-1 group"
                    >
                      <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl bg-white border border-slate-100 p-1">
                        <img
                          src={currentSpotlight.images[0]}
                          alt={currentSpotlight.name}
                          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-108"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#d4181f]">
                            {currentSpotlight.badge || "Best Seller"}
                          </span>
                          {currentSpotlight.itemCode && (
                            <span className="font-mono text-[10px] font-bold text-slate-400">
                              #{currentSpotlight.itemCode}
                            </span>
                          )}
                        </div>
                        <div className="font-display text-xs sm:text-sm font-bold text-[#0e1116] truncate group-hover:text-[#d4181f] transition">
                          {currentSpotlight.name}
                        </div>
                        <div className="font-mono text-xs sm:text-sm font-extrabold text-[#0e1116] mt-0.5">
                          {formatLKR(currentSpotlight.priceLKR)}
                        </div>
                      </div>
                    </Link>

                    <div className="flex flex-col items-end gap-1.5 shrink-0 pr-1">
                      <Link
                        href={`/shop/${currentSpotlight.slug}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0e1116] hover:bg-[#d4181f] text-white transition"
                        aria-label="View spotlight product"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {heroSpotlights.length > 1 && (
                        <div className="flex items-center gap-1">
                          {heroSpotlights.map((sp, i) => (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => setSpotlightIndex(i)}
                              aria-label={`Spotlight ${i + 1}`}
                              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                i === spotlightIndex % heroSpotlights.length
                                  ? "w-4 bg-[#d4181f]"
                                  : "w-1.5 bg-slate-300 hover:bg-slate-400"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. SEAMLESS ENLARGED SCROLLING ELECTRONICS BRANDS MARQUEE */}
      <BrandMarquee brands={siteContent.brandMarquee} />

      {/* 3. KEY VALUE ASSURANCE BAR */}
      <section className="bg-techno-stripes-light border-b border-slate-300/70 py-5 sm:py-7">
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 px-3 sm:px-6">
          {[
            {
              icon: Truck,
              title: "Island-Wide Delivery",
              desc: "Same-day Negombo dispatch & 1–3 day courier across Sri Lanka.",
              accent: "text-[#d4181f] bg-red-100/90 border-red-200",
            },
            {
              icon: MessageCircle,
              title: "Orders WhatsApp",
              desc: "Direct SKU ordering & quick stock help on 072 202 2402.",
              accent: "text-emerald-700 bg-emerald-100/90 border-emerald-200",
            },
            {
              icon: ShieldCheck,
              title: "Genuine Electronics",
              desc: "Arduino, ESP32, SHARP, AKRA, BIXTON & 5,000+ warranted parts.",
              accent: "text-slate-900 bg-slate-200/90 border-slate-300",
            },
            {
              icon: Wind,
              title: "AC & Lift Servicing",
              desc: "Certified Negombo technicians on Service Desk 072 204 2204.",
              accent: "text-sky-800 bg-sky-100/90 border-sky-200",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="techno-card flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 rounded-xl sm:rounded-2xl p-3 sm:p-4"
            >
              <div
                className={`flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border ${feat.accent}`}
              >
                <feat.icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h3 className="font-display text-xs sm:text-sm font-extrabold text-[#0a0e16]">
                  {feat.title}
                </h3>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. "PICKED FOR YOU" — AUTO-SCROLLING ANIMATED SHOWCASE WITH FULL CART & WHATSAPP CARDS */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-9 sm:py-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5 sm:mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0a0e16] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              <Sparkles className="h-3 w-3 text-amber-400" />
              <span>Picked For You</span>
            </span>
            <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
              Top Electronics, Robotics, Lighting &amp; Tools
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { key: "featured", label: "Featured" },
                ...(offersLive && offerProducts.length > 0
                  ? [{ key: "offers", label: `Special Offers (${offerProducts.length})` }]
                  : []),
                { key: "new", label: "New Arrivals" },
                { key: "bestsellers", label: "Best Sellers" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setProductTab(t.key as typeof productTab)}
                  className={`shrink-0 rounded-xl border px-3 sm:px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    effectiveProductTab === t.key
                      ? "border-[#0a0e16] bg-[#0a0e16] text-white shadow-sm"
                      : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:text-[#0a0e16]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Carousel Controls: Auto-Scroll Play/Pause + Prev/Next */}
            <div className="hidden sm:flex items-center gap-1.5 pl-1">
              <button
                type="button"
                onClick={() => setAutoScrollEnabled((v) => !v)}
                title={autoScrollEnabled ? "Pause auto-scroll" : "Resume auto-scroll"}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  autoScrollEnabled
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-300 bg-white text-slate-600"
                }`}
              >
                {autoScrollEnabled ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{autoScrollEnabled ? "Auto" : "Paused"}</span>
              </button>
              <button
                type="button"
                onClick={() => stepPickedCarousel(-1)}
                aria-label="Scroll products left"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-[#0a0e16] hover:text-white hover:border-[#0a0e16] text-slate-700 transition cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepPickedCarousel(1)}
                aria-label="Scroll products right"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-[#0a0e16] hover:text-white hover:border-[#0a0e16] text-slate-700 transition cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Auto-Scrolling Seamless Horizontal Track (Hover/Touch Pauses Instantly) */}
        <div
          className="relative -mx-3 sm:mx-0"
          onMouseEnter={() => setCarouselHovered(true)}
          onMouseLeave={() => setCarouselHovered(false)}
          onTouchStart={() => setCarouselHovered(true)}
          onTouchEnd={() => setTimeout(() => setCarouselHovered(false), 3000)}
        >
          {/* Subtle Left/Right Edge Fades on Desktop */}
          <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#f3f4f6] to-transparent" />
          <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#f3f4f6] to-transparent" />

          <div
            ref={pickedTrackRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar px-3 sm:px-2 py-2"
          >
            {loopedProducts.map((product, idx) => (
              <div
                key={`${product.id}-${idx}`}
                className="w-[235px] sm:w-[285px] shrink-0 flex flex-col"
              >
                <ProductCard product={product} layout="grid" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Hover or swipe any card to pause • Every item supports Add to Cart &amp; instant WhatsApp
            ordering
          </span>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition"
          >
            <span>Browse Complete Shop ({activeProducts.length} Products)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 5. COLORFUL BENTO DEPARTMENTS WITH NESTED MINI-CARDS & SLIDE-DRAWER QUICK BROWSE */}
      <section className="bg-techno-stripes-light border-y border-slate-300/80 py-9 sm:py-13">
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-red-100/90 border border-red-200 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4141b]">
                Shop by Department
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
                Retail &amp; Wholesale Departments
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                Click any department to open its live slide-drawer preview or explore the full
                category.
              </p>
            </div>
            <Link
              href="/shop"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:border-[#d4181f] hover:text-[#d4181f] px-4 py-2 text-xs font-bold text-[#0a0e16] shadow-2xs transition self-start sm:self-auto"
            >
              <span>All Departments</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Colorful 2-Row Asymmetric Bento Grid with Inner Mini Product Cards + Hover Slide-Up Drawer Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4">
            {bentoDepartments.map((dept) => {
              const {
                cat,
                count,
                previewProducts,
                spanClass,
                cardClass,
                badgeClass,
                titleClass,
                skuClass,
                drawerBarClass,
                isDarkText,
              } = dept;
              const isWide = spanClass.includes("lg:col-span-4");

              return (
                <div
                  key={cat.id}
                  onClick={() => setDrawerCategory(cat)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDrawerCategory(cat);
                    }
                  }}
                  className={`${spanClass} ${cardClass} group relative flex flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 transition-all duration-300 hover:-translate-y-1 cursor-pointer min-h-[210px] sm:min-h-[235px]`}
                >
                  {/* Top Row: Tag Badge + SKU Count */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider truncate ${badgeClass}`}
                    >
                      {cat.shortTag}
                    </span>
                    <span className={`font-mono text-[11px] font-bold shrink-0 ${skuClass}`}>
                      {count} SKUs
                    </span>
                  </div>

                  {/* Department Heading */}
                  <div className="mt-2.5">
                    <h3
                      className={`font-display text-sm sm:text-lg font-extrabold leading-snug ${titleClass}`}
                    >
                      {cat.name}
                    </h3>
                    {isWide && (
                      <p
                        className={`mt-1 hidden sm:line-clamp-1 text-xs ${
                          isDarkText ? "text-slate-600" : "text-white/75"
                        }`}
                      >
                        {cat.description}
                      </p>
                    )}
                  </div>

                  {/* Nested Small Product Preview Cards INSIDE the Bento Card */}
                  <div
                    className={`mt-3.5 grid gap-2 ${
                      isWide ? "grid-cols-3" : "grid-cols-2"
                    }`}
                  >
                    {previewProducts.map((mini) => (
                      <Link
                        key={mini.id}
                        href={`/shop/${mini.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        title={mini.name}
                        className="group/mini flex flex-col items-center rounded-xl bg-white/95 hover:bg-white p-1.5 sm:p-2 border border-black/8 shadow-xs transition hover:scale-[1.03]"
                      >
                        <div className="h-12 w-full sm:h-14 flex items-center justify-center overflow-hidden">
                          <img
                            src={mini.images[0]}
                            alt={mini.name}
                            loading="lazy"
                            className="h-full w-full object-contain mix-blend-multiply"
                          />
                        </div>
                        <div className="mt-1 w-full text-center">
                          <div className="text-[9px] sm:text-[10px] font-bold text-[#0e1116] truncate">
                            {mini.name.split(" ").slice(0, 2).join(" ")}
                          </div>
                          <div className="font-mono text-[9px] sm:text-[10px] font-extrabold text-[#d4181f]">
                            {formatLKR(mini.priceLKR)}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Slide-Up Hover Drawer Action Ribbon */}
                  <div
                    className={`pointer-events-none sm:pointer-events-auto absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-4 py-2.5 text-[11px] font-extrabold shadow-lg translate-y-full group-hover:translate-y-0 transition-transform duration-300 ${drawerBarClass}`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>Open Quick Slide Drawer</span>
                    </span>
                    <Link
                      href={`/shop?category=${cat.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 underline underline-offset-2"
                    >
                      <span>View All</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SPECIAL OFFERS SPOTLIGHT (Hidden Globally When Offers Are Paused / On Hold) */}
      {offersLive && (
        <section className="mx-auto max-w-7xl px-3 sm:px-6 py-8 sm:py-11">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[#e8c56b]/45 bg-[#0a1d17] text-white shadow-2xl">
            <img
              src={christmasPopup.bannerImage || CLOUDINARY_OFFER_FALLBACK}
              alt={christmasPopup.title || "Special Seasonal Offers"}
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071510]/94 via-[#0a211a]/82 to-[#090d12]/72" />

            <div className="relative z-10 p-5 sm:p-9 lg:p-11">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                <div className="lg:col-span-7 space-y-3 sm:space-y-4">
                  {christmasPopup.badgeText && (
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#e8c56b]/45 bg-[#e8c56b]/15 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#f8df9b]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{christmasPopup.badgeText}</span>
                    </div>
                  )}
                  <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
                    {christmasPopup.title}{" "}
                    {christmasPopup.highlightText && (
                      <span className="text-[#f8df9b]">— {christmasPopup.highlightText}</span>
                    )}
                  </h2>
                  <p className="text-xs sm:text-base text-white/85 max-w-2xl leading-relaxed">
                    {christmasPopup.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                    <Link
                      href="/offers"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg ring-1 ring-white/15 transition"
                    >
                      <Gift className="h-4 w-4" />
                      <span>View All {offerProducts.length} Offer Products</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setChristmasModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold text-white backdrop-blur-md transition cursor-pointer"
                    >
                      <span>Preview Offer Banner</span>
                    </button>
                  </div>
                </div>

                {/* Quick Preview of Top Selected Offer Products */}
                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  {offerProducts.slice(0, 3).map((prod) => (
                    <Link
                      key={prod.id}
                      href={`/shop/${prod.slug}`}
                      className="flex items-center gap-3 rounded-2xl border border-white/20 bg-black/45 hover:border-[#e8c56b]/60 hover:bg-black/60 p-3 backdrop-blur-md transition"
                    >
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        className="h-14 w-14 rounded-xl bg-white object-contain p-1 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white line-clamp-1">{prod.name}</div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="font-mono text-sm font-extrabold text-[#f8df9b]">
                            {formatLKR(prod.priceLKR)}
                          </span>
                          {prod.compareAtLKR && prod.compareAtLKR > prod.priceLKR && (
                            <span className="font-mono text-[11px] text-white/50 line-through">
                              {formatLKR(prod.compareAtLKR)}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-white/60 shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. INSIDE HANDS HOLDING SHOWROOM STORY (Restored Rich Layout + Clean Polish) */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-8 sm:py-11">
        <div className="techno-card grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center rounded-2xl sm:rounded-3xl p-5 sm:p-9">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100/90 border border-red-200 px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#c4141b]">
              <Store className="h-3.5 w-3.5" />
              <span>Inside Hands Holding Showroom</span>
            </span>
            <h2 className="font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16] leading-tight">
              {siteContent.shopIntroTitle}
            </h2>
            <p className="text-xs sm:text-[15px] text-slate-600 leading-relaxed">
              {siteContent.shopIntroBody}
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
              {[
                {
                  icon: Cpu,
                  title: "School STEM & Makers",
                  desc: "Arduino boards, sensors & robotics modules.",
                },
                {
                  icon: Zap,
                  title: "Electrical & Lighting",
                  desc: "LED lamps, solar lights, breakers & cables.",
                },
                {
                  icon: Wrench,
                  title: "Repair Lab Supply",
                  desc: "8000W spot welders, USB irons & ICs.",
                },
                {
                  icon: Truck,
                  title: "Delivery & Pickup",
                  desc: "Negombo COD, bank transfer or 30-min pickup.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl sm:rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white to-slate-50 p-3 sm:p-3.5 shadow-2xs"
                >
                  <item.icon className="h-4 w-4 sm:h-5 sm:w-5 text-[#d4181f] mb-1.5" />
                  <h4 className="font-display text-xs sm:text-sm font-bold text-[#0a0e16]">
                    {item.title}
                  </h4>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-700">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0a0e16]">
                <MapPin className="h-4 w-4 text-[#d4181f] shrink-0" />
                {siteContent.address}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#0a0e16]">
                <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                Orders: 072 202 2402 · Landline: {siteContent.secondaryPhone}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg">
              <img
                src={CLOUDINARY_FLAGSHIP_BANNER}
                alt="Hands Holding Electronics & Robotics Official Banner"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                <img
                  src={CLOUDINARY_NEW_ARRIVALS_BANNER}
                  alt="Latest Electrical & Electronic Spare Parts"
                  loading="lazy"
                  className="h-36 sm:h-48 w-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                <img
                  src={CLOUDINARY_AC_SERVICE}
                  alt="Hands Holding Certified AC Service & Repair"
                  loading="lazy"
                  className="h-36 sm:h-48 w-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FULL-WIDTH DARK NEGOMBO AC SERVICING & LIFT SUPPORT SPOTLIGHT */}
      <section className="bg-techno-dark border-y-2 border-[#d4181f]/50 text-white py-11 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-sky-300">
                <Wind className="h-3.5 w-3.5" />
                <span>Negombo Certified Technical Services</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
                Air Conditioning Servicing, Repair &amp; Lift Support
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Alongside our online electronics store, our Negombo technical crew provides
                certified AC installation, deep chemical washes, R32/R410A gas refilling, inverter
                PCB repairs — plus dedicated elevator &amp; lift services available on request.
              </p>

              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {[
                  "SHARP Split AC supply, full copper-pipe installation & chemical servicing",
                  "Inverter AC PCB diagnostics, gas refilling & genuine replacement spares",
                  "Dedicated Service Hotline & WhatsApp: 072 204 2204 (separate from Shop Orders)",
                  "Elevator, escalator & dumbwaiter installation & maintenance (toggle on Services page)",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-2">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-lg transition"
                >
                  <Wind className="h-4 w-4" />
                  <span>Book AC Service</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services?mode=elevators"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-500/60 bg-white/8 hover:bg-white/15 px-4 py-3 text-xs sm:text-sm font-bold text-white transition"
                >
                  <Building2 className="h-4 w-4 text-red-400" />
                  <span>Elevator Services</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    serviceWaNum,
                    "Hello Hands Holding Service Desk! I'd like to book an AC / technical service visit."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-3 text-xs sm:text-sm font-bold text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Service WA: 072 204 2204</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href="/services"
                className="techno-card-dark group overflow-hidden rounded-2xl sm:hover:-translate-y-1"
              >
                <div className="aspect-square overflow-hidden border-b border-white/10 bg-[#0b111c]">
                  <img
                    src={CLOUDINARY_AC_SERVICE}
                    alt="AC Service & Repair Negombo"
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-sky-400">
                    Negombo Rapid Crew
                  </span>
                  <h3 className="mt-0.5 font-display text-xs sm:text-base font-bold text-white">
                    AC Service &amp; Gas Refill
                  </h3>
                </div>
              </Link>

              <Link
                href="/services?mode=elevators"
                className="techno-card-dark group overflow-hidden rounded-2xl sm:hover:-translate-y-1"
              >
                <div className="aspect-square overflow-hidden border-b border-white/10 bg-[#0b111c]">
                  <img
                    src={CLOUDINARY_ELEVATOR_SERVICE}
                    alt="Elevator & Lift Services"
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-red-400">
                    Toggle On Services
                  </span>
                  <h3 className="mt-0.5 font-display text-xs sm:text-base font-bold text-white">
                    Elevator &amp; Lift Systems
                  </h3>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. ADMIN-MANAGED PROMOTIONAL BANNERS */}
      {activeMidBanners.length > 0 && (
        <section className="bg-techno-stripes-light border-b border-slate-300/80 py-9 sm:py-11">
          <div className="mx-auto max-w-7xl px-3 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {activeMidBanners.map((banner) => (
              <div
                key={banner.id}
                className="techno-card group relative overflow-hidden rounded-2xl sm:rounded-3xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-7 p-5 sm:p-7 space-y-2.5 sm:space-y-3">
                    <span className="inline-block rounded-md bg-red-100/90 border border-red-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#c4141b]">
                      {banner.tag}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0a0e16] leading-snug">
                      {banner.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {banner.subtitle}
                    </p>
                    <Link
                      href={banner.ctaLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition"
                    >
                      <span>{banner.ctaText}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="sm:col-span-5 h-48 sm:h-full overflow-hidden bg-white border-t sm:border-t-0 sm:border-l border-slate-200">
                    <img
                      src={banner.image}
                      alt={banner.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. MODERNIZED SHOWROOM, PRODUCTS & ENGINEERING GALLERY (BENTO GRID + LIGHTBOX) */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-9 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 sm:mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-red-100/90 border border-red-200 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4141b]">
              Visual Showcase
            </span>
            <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
              Products, Arrivals &amp; Engineering Gallery
            </h2>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              "All",
              "Showroom & Arrivals",
              "Lighting & Cooling",
              "Tools & Robotics",
              "Engineering & AC",
            ].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setGalleryTab(tab)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  galleryTab === tab
                    ? "border-[#d4181f] bg-[#d4181f] text-white shadow-sm"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredGallery.map((item, idx) => {
            const isHeroTile = idx === 0 && filteredGallery.length >= 4;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className={`group relative overflow-hidden rounded-2xl border border-slate-300/80 hover:border-[#d4181f] bg-[#0e1116] text-left shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer ${
                  isHeroTile
                    ? "col-span-2 aspect-[16/9] lg:aspect-auto lg:row-span-2"
                    : "aspect-[4/3]"
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-106"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/20 to-transparent" />
                <div className="absolute top-2.5 right-2.5 hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition">
                  <Maximize2 className="h-3.5 w-3.5" />
                </div>
                <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-red-300">
                    {item.category}
                  </span>
                  <h4
                    className={`mt-0.5 font-display font-bold text-white leading-snug line-clamp-2 ${
                      isHeroTile ? "text-base sm:text-xl" : "text-xs sm:text-sm"
                    }`}
                  >
                    {item.title}
                  </h4>
                  {isHeroTile && item.caption && (
                    <p className="mt-1 hidden sm:line-clamp-2 text-xs text-slate-200/85">
                      {item.caption}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-7 text-center">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:border-[#d4181f] hover:text-[#d4181f] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#0a0e16] shadow-xs transition"
          >
            <span>Open Full Gallery ({gallery.length} Photos)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 11. FINAL DELIVERY & WHATSAPP CTA BAND */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-4">
        <div className="bg-techno-dark relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[#d4181f]/45 p-6 sm:p-11 text-white shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-amber-300">
                <Award className="h-4 w-4" />
                <span>Fast Island-Wide Dispatch from Negombo</span>
              </div>
              <h2 className="font-display text-xl sm:text-3xl font-extrabold">
                Need Wholesale Pricing, Urgent Spare Parts, or Same-Day Delivery?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Chat directly with our Negombo Orders Desk on WhatsApp or arrange island-wide
                delivery online.{" "}
                <strong className="text-white">Cash on Delivery available in Negombo area</strong> ·
                Fast Bank / Mobile Transfer across all 25 districts (delivery from{" "}
                <strong className="text-white">
                  {formatLKR(siteContent.deliveryRates.negombo)}
                </strong>
                ).
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  orderWaNum,
                  "Hello Hands Holding Orders Desk! I'd like to inquire about wholesale pricing / delivery."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Orders WA: 072 202 2402</span>
              </a>
              <Link
                href="/contact"
                className="flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-5 py-3.5 text-xs sm:text-sm font-bold text-white transition"
              >
                <span>Visit Negombo Showroom</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEPARTMENT QUICK-BROWSE SLIDE DRAWER */}
      {drawerCategory && (
        <div
          className="fixed inset-0 z-[108] flex justify-end bg-black/55 backdrop-blur-[2px]"
          onClick={() => setDrawerCategory(null)}
        >
          <div
            className="animate-slide-right flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="bg-[#0a0e16] px-5 py-4 text-white flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-[#d4181f] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {drawerCategory.shortTag} · {drawerProducts.length} Items
                </span>
                <h3 className="mt-1.5 font-display text-lg font-extrabold leading-snug">
                  {drawerCategory.name}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-300 line-clamp-2">
                  {drawerCategory.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerCategory(null)}
                className="rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-white cursor-pointer shrink-0"
                aria-label="Close department drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Products Inside Department Drawer */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#f7f8fa]">
              {drawerProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xs hover:border-[#d4181f]/50 transition"
                >
                  <Link
                    href={`/shop/${prod.slug}`}
                    onClick={() => setDrawerCategory(null)}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white border border-slate-100 p-1.5"
                  >
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {prod.itemCode && (
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                          #{prod.itemCode}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-[#d4181f] truncate">
                        {prod.brand}
                      </span>
                    </div>
                    <Link
                      href={`/shop/${prod.slug}`}
                      onClick={() => setDrawerCategory(null)}
                      className="mt-0.5 block font-display text-xs font-bold text-[#0a0e16] hover:text-[#d4181f] line-clamp-1"
                    >
                      {prod.name}
                    </Link>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#0a0e16]">
                        {formatLKR(prod.priceLKR)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => addToCart(prod.id, 1, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0a0e16] hover:bg-[#d4181f] px-2.5 py-1 text-[10px] font-bold text-white transition cursor-pointer"
                        >
                          <ShoppingCart className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickDrawerWhatsApp(prod)}
                          title="Order on WhatsApp"
                          className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white transition cursor-pointer"
                        >
                          <MessageCircle className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Drawer Footer CTA */}
            <div className="border-t border-slate-200 bg-white p-4">
              <Link
                href={`/shop?category=${drawerCategory.slug}`}
                onClick={() => setDrawerCategory(null)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] py-3 text-xs font-extrabold text-white shadow-md transition"
              >
                <span>Open Full {drawerCategory.name} Catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="animate-fade-scale relative max-w-4xl w-full overflow-hidden rounded-3xl bg-[#0d1117] border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="bg-black flex items-center justify-center max-h-[72vh]">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
            <div className="p-5 sm:p-6 text-white border-t border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                {lightboxItem.category}
              </span>
              <h3 className="mt-1 font-display text-lg sm:text-xl font-bold">
                {lightboxItem.title}
              </h3>
              {lightboxItem.caption && (
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lightboxItem.caption}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/shop"
                  onClick={() => setLightboxItem(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-4 py-2 text-xs font-bold text-white"
                >
                  <span>Shop Related Products</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/services"
                  onClick={() => setLightboxItem(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-bold text-white"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Book Service</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
