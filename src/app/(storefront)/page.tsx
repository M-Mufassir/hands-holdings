"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Sparkles,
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
  ChevronDown,
  Info,
  ArrowUpRight,
  Lightbulb,
  Laptop,
  Layers,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HeroVideoCanvas } from "@/components/storefront/HeroVideoCanvas";
import { BrandMarquee } from "@/components/storefront/BrandMarquee";
import { HorizontalScrollArea } from "@/components/ui/ScrollAffordances";
import { ScrollReveal, WatermarkDisplay } from "@/components/ui/MotionPrimitives";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { getDescendantCategorySlugs } from "@/lib/category-tree";
import { resolveDepartmentTheme } from "@/lib/department-themes";
import { INITIAL_HOMEPAGE_DEPARTMENTS } from "@/lib/seed-data";
import { BadgeColorTone, GalleryItem } from "@/lib/types";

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

// High-contrast light-canvas styles for Admin Product Design Badge filter toggles
const BADGE_TOGGLE_STYLES: Record<
  BadgeColorTone,
  {
    active: string;
    inactive: string;
    dot: string;
    countActive: string;
    countInactive: string;
  }
> = {
  crimson: {
    active: "border-[#D91A1A] bg-[#D91A1A] text-white shadow-sm",
    inactive: "border-slate-300 bg-white text-slate-800 hover:border-[#D91A1A] hover:text-[#D91A1A]",
    dot: "bg-[#D91A1A]",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-slate-100 text-slate-700",
  },
  obsidian: {
    active: "border-[#0b0d12] bg-[#0b0d12] text-white shadow-sm",
    inactive: "border-slate-300 bg-white text-slate-800 hover:border-[#0b0d12]",
    dot: "bg-[#0b0d12]",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-slate-100 text-slate-700",
  },
  amber: {
    active: "border-amber-500 bg-amber-500 text-white shadow-sm",
    inactive: "border-slate-300 bg-white text-slate-800 hover:border-amber-500",
    dot: "bg-amber-500",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-amber-50 text-amber-800",
  },
  indigo: {
    active: "border-sky-600 bg-sky-600 text-white shadow-sm",
    inactive: "border-slate-300 bg-white text-slate-800 hover:border-sky-600",
    dot: "bg-sky-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-sky-50 text-sky-800",
  },
  emerald: {
    active: "border-emerald-600 bg-emerald-600 text-white shadow-sm",
    inactive: "border-slate-300 bg-white text-slate-800 hover:border-emerald-600",
    dot: "bg-emerald-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-emerald-50 text-emerald-800",
  },
  violet: {
    active: "border-[#B41C1C] bg-[#B41C1C] text-white shadow-sm",
    inactive: "border-slate-300 bg-white text-slate-800 hover:border-[#B41C1C]",
    dot: "bg-[#B41C1C]",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-red-50 text-[#B41C1C]",
  },
};

const HERO_INTENT_PILLS = [
  { label: "Build a robot", href: "/shop?category=arduino-boards", tone: "crimson" as const },
  { label: "Weld or repair", href: "/shop?category=soldering-welding-tools", tone: "dark" as const },
  { label: "Cool my space", href: "/shop?category=air-conditioning-fans", tone: "cool" as const },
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
  } = useStore();

  const [videoPaused, setVideoPaused] = useState(false);
  const [heroQuery, setHeroQuery] = useState("");
  const [heroFocused, setHeroFocused] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [isDeskViewport, setIsDeskViewport] = useState(true);

  // Interactive Swiss Editorial Pillar Index (replaces generic 4-card AI grid!)
  const [activePillar, setActivePillar] = useState<number>(0);

  // "featured" | "offers" | `badge:<badgeLabel>`
  const [productFilter, setProductFilter] = useState<string>("featured");
  const [mobileDrawerDeptId, setMobileDrawerDeptId] = useState<string | null>(null);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const [carouselHovered, setCarouselHovered] = useState(false);
  const pickedTrackRef = useRef<HTMLDivElement | null>(null);

  // Home Editorial Cinema Gallery State
  const [galleryTab, setGalleryTab] = useState<string>("All");
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<number>(0);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [hasScrolledHero, setHasScrolledHero] = useState(false);

  // Mount ONLY ONE video element depending on viewport (prevents double video decoding!)
  useEffect(() => {
    const checkViewport = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsDeskViewport(w >= 1024 || (w >= 820 && w > h));
    };
    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const next = (window.scrollY || 0) > 90;
      setHasScrolledHero((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  useEffect(() => {
    if (heroSpotlights.length <= 1) return;
    const timer = window.setInterval(() => {
      setSpotlightIndex((i) => (i + 1) % heroSpotlights.length);
    }, 5500);
    return () => window.clearInterval(timer);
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

  const configuredBadges = useMemo(() => {
    const raw = siteContent.productSettings?.badges || [];
    return raw.filter((b) => b.active);
  }, [siteContent.productSettings]);

  const getProductsForBadge = (badgeLabel: string) => {
    const target = badgeLabel.trim().toLowerCase();
    return activeProducts.filter((p) => {
      const b = (p.badge || "").trim().toLowerCase();
      if (!b) return false;
      if (b === target) return true;
      if (target === "new arrival" && b.includes("new")) return true;
      if (target === "best seller" && b.includes("best")) return true;
      if (target === "for orders" && b.includes("for order")) return true;
      if (target === "on request" && b.includes("request")) return true;
      if (target === "wholesale available" && b.includes("wholesale")) return true;
      return false;
    });
  };

  const effectiveProductFilter = useMemo(() => {
    if (productFilter === "offers" && (!offersLive || offerProducts.length === 0)) {
      return "featured";
    }
    if (productFilter.startsWith("badge:")) {
      const label = productFilter.slice(6);
      const exists = configuredBadges.some(
        (b) => b.label.toLowerCase() === label.toLowerCase()
      );
      if (!exists) return "featured";
    }
    return productFilter;
  }, [productFilter, offersLive, offerProducts.length, configuredBadges]);

  const displayedProducts = useMemo(() => {
    if (effectiveProductFilter === "offers") {
      return offerProducts.slice(0, 14);
    }
    if (effectiveProductFilter.startsWith("badge:")) {
      const badgeLabel = effectiveProductFilter.slice(6);
      return getProductsForBadge(badgeLabel).slice(0, 14);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProducts, offerProducts, effectiveProductFilter]);

  useEffect(() => {
    if (pickedTrackRef.current) {
      pickedTrackRef.current.scrollLeft = 0;
    }
  }, [effectiveProductFilter]);

  // Zero-jank stepped auto-scroll every 4s (replaces laggy 60fps scrollLeft layout thrashing!)
  useEffect(() => {
    if (!autoScrollEnabled || carouselHovered || displayedProducts.length <= 3) return;
    const timer = window.setInterval(() => {
      const el = pickedTrackRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 10) return;
      if (el.scrollLeft >= maxScroll - 24) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 300, behavior: "smooth" });
      }
    }, 3800);
    return () => window.clearInterval(timer);
  }, [autoScrollEnabled, carouselHovered, displayedProducts.length]);

  const stepPickedCarousel = (dir: -1 | 1) => {
    const el = pickedTrackRef.current;
    if (!el) return;
    if (dir === -1 && el.scrollLeft < 24) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    } else if (dir === 1 && el.scrollLeft >= el.scrollWidth - el.clientWidth - 24) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * 305, behavior: "smooth" });
    }
  };

  // Admin-Controlled Architectural Bento Departments
  const bentoDepartments = useMemo(() => {
    const sourceCards =
      siteContent.homepageDepartments && siteContent.homepageDepartments.length > 0
        ? siteContent.homepageDepartments
        : INITIAL_HOMEPAGE_DEPARTMENTS;

    return [...sourceCards]
      .filter((d) => d.active !== false)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((dept) => {
        const theme = resolveDepartmentTheme(dept.colorTheme);
        const linkedCat = categories.find((c) => c.slug === dept.categorySlug);
        const slugSet = dept.categorySlug
          ? getDescendantCategorySlugs(categories, dept.categorySlug)
          : new Set<string>();
        const catProducts = dept.categorySlug
          ? activeProducts.filter((p) => slugSet.has(p.categorySlug))
          : activeProducts.slice(0, 3);
        const childCats = linkedCat
          ? categories.filter((c) => c.parentId === linkedCat.id).slice(0, 3)
          : [];
        const isWide = dept.size === "wide";
        const miniLimit = isWide ? 3 : 2;
        const targetHref =
          (dept.redirectUrl || "").trim() ||
          (dept.categorySlug ? `/shop?category=${encodeURIComponent(dept.categorySlug)}` : "/shop");

        return {
          ...dept,
          theme,
          isWide,
          spanClass: isWide ? "col-span-2 lg:col-span-4" : "col-span-1 lg:col-span-2",
          count: catProducts.length,
          previewProducts: catProducts.slice(0, miniLimit),
          childCats,
          targetHref,
        };
      });
  }, [siteContent.homepageDepartments, categories, activeProducts]);

  const filteredGallery = useMemo(() => {
    const list =
      galleryTab === "All" ? gallery : gallery.filter((g) => g.category === galleryTab);
    return list.slice(0, 7);
  }, [gallery, galleryTab]);

  const safeGalleryIdx =
    filteredGallery.length > 0 ? activeGalleryIdx % filteredGallery.length : 0;
  const activeGalleryItem = filteredGallery[safeGalleryIdx] ?? null;

  const activeMidBanners = useMemo(
    () => banners.filter((b) => b.active && b.position === "mid_page"),
    [banners]
  );

  const orderWaNum = siteContent.whatsappNumber || "94722022402";
  const serviceWaNum = siteContent.serviceWhatsappNumber || "94722042204";

  // 4 Editorial Pillars for the Innovative Asymmetric Split Manifesto (NO generic 4-card AI grid!)
  const editorialPillars = [
    {
      num: "01",
      tag: "CATALOG DEPTH",
      title: "Wide Range of Electronic & Electrical Stock",
      desc: "Microcontrollers, sensors, ICs, LED & solar lighting, welding tools, laptop accessories, and SHARP air conditioners — all indexed with Item Codes under one roof in Negombo.",
      metric: "5,000+ Active SKUs",
      cta: "Explore Catalog",
      href: "/shop",
      external: false,
    },
    {
      num: "02",
      tag: "DIRECT PRICING",
      title: "Competitive Retail & Wholesale Quotes",
      desc: "Add items to your cart and submit a Request to Buy with zero payment walls. Our showroom desk contacts you directly on WhatsApp or phone with the sharpest current pricing.",
      metric: "Official PDF Invoices",
      cta: "Request to Buy",
      href: "/shop",
      external: false,
    },
    {
      num: "03",
      tag: "REAL HUMAN DESK",
      title: "Fast WhatsApp & Counter Guidance",
      desc: "Not sure which resistor, voltage regulator, sensor module, or copper pipe fits your build? Our counter staff and WhatsApp desk respond with real technical help.",
      metric: "Direct WhatsApp Support",
      cta: "Chat on WhatsApp",
      href: buildWhatsAppUrl(
        orderWaNum,
        "Hello Hands Holding! I'd like guidance on electronics / spare parts."
      ),
      external: true,
    },
    {
      num: "04",
      tag: "TECHNICAL CREW",
      title: "Certified AC Servicing & Lift Engineering",
      desc: "Beyond hardware retail, our Negombo technicians handle split AC installation, deep chemical washes, R32/R410A gas refilling, inverter PCB repair, and elevator maintenance.",
      metric: "Hotline 072 204 2204",
      cta: "Book AC & Lift Service",
      href: "/services",
      external: false,
    },
  ];

  return (
    <div className="overflow-x-clip">
      {/* ======================================================================== */}
      {/* 1. TONE: PITCH OBSIDIAN — CLEAN LEFT TEXT + RIGHT-SIDED BLENDED VIDEO    */}
      {/*    Zero wavy ribbons, zero particle canvas, zero video cluttering text!  */}
      {/* ======================================================================== */}
      <section className="relative w-full bg-[#090a0d] text-white overflow-hidden">
        {/* Right-Sided Live Video with Natural Smooth Left Feather Mask (Desktop & Tablet Landscape) */}
        {isDeskViewport && (
          <div
            className="hidden desk:block absolute inset-y-0 right-0 z-[1] w-[58%] overflow-hidden bg-[#090a0d]"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 12%, rgba(0,0,0,0.78) 26%, #000 42%, #000 100%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 12%, rgba(0,0,0,0.78) 26%, #000 42%, #000 100%)",
            }}
          >
            <HeroVideoCanvas
              customVideoUrl={siteContent.heroVideo}
              posterUrl="/videos/hero-poster.webp"
              paused={videoPaused}
            />
            {/* Soft Top & Bottom Edge Melters Only — Keeps Right Video Bright & Crisp */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#090a0d]/70 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#090a0d] via-[#090a0d]/35 to-transparent" />
          </div>
        )}

        {/* Restrained Top-Left Crimson Ambient Depth (Clean Static Gradient — Zero Lag) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 8% 22%, rgba(217, 26, 26, 0.16), transparent 38%)",
          }}
        />

        {/* Hero Foreground Container */}
        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="grid grid-cols-1 desk:grid-cols-12 gap-6 lg:gap-8 items-center min-h-[470px] desk:min-h-[560px] py-7 sm:py-10 lg:py-14">
            {/* LEFT COLUMN: Clean Left-Aligned Copy Over Solid Obsidian (Zero Video Overlap!) */}
            <div className="desk:col-span-6 space-y-4 sm:space-y-5 max-w-xl">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] pl-2 pr-3.5 py-1.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#090a0d] border border-[#D91A1A]/70 p-1">
                  <img
                    src="/images/brand/hands-holding-icon-dark.webp"
                    alt="Hands Holding"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="text-[11px] sm:text-xs font-bold tracking-wide text-zinc-200">
                  {siteContent.heroBadge || "Negombo Flagship Store • 156/1, Mirigama Rd, Deen Junction"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.04]">
                {siteContent.heroTitle || "Your One-Stop Electronics"}{" "}
                <span className="hh-neon-text block">
                  {siteContent.heroHighlight || "& Technology Hub"}
                </span>
              </h1>

              <p className="text-xs sm:text-[15px] text-zinc-300 leading-relaxed max-w-lg">
                {siteContent.heroSubtitle}
              </p>

              {/* Clean Quick Intent Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {HERO_INTENT_PILLS.map((pill) => (
                  <Link
                    key={pill.label}
                    href={pill.href}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold transition duration-200 hover:-translate-y-0.5 ${
                      pill.tone === "crimson"
                        ? "bg-[#D91A1A] hover:bg-[#ff2636] text-white shadow-md shadow-red-950/50"
                        : pill.tone === "cool"
                          ? "border border-sky-400/40 bg-sky-500/12 hover:bg-sky-500/24 text-sky-200"
                          : "border border-white/18 bg-white/[0.06] hover:border-[#D91A1A] hover:bg-[#D91A1A]/15 text-zinc-100"
                    }`}
                  >
                    {pill.label}
                  </Link>
                ))}
                {offersLive && (
                  <button
                    type="button"
                    onClick={() => setChristmasModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/15 hover:bg-amber-400/25 px-3.5 py-2 text-xs font-extrabold text-amber-200 transition cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    <span>Special Offers Live</span>
                  </button>
                )}
              </div>

              {/* Crisp High-Contrast Search Bar */}
              <div className="relative max-w-lg pt-0.5">
                <form
                  onSubmit={handleHeroSearch}
                  className="flex items-center rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-white/20 focus-within:ring-2 focus-within:ring-[#D91A1A] transition"
                >
                  <Search className="ml-3 h-4 w-4 text-slate-500 shrink-0" />
                  <input
                    type="text"
                    value={heroQuery}
                    onFocus={() => setHeroFocused(true)}
                    onBlur={() => setTimeout(() => setHeroFocused(false), 180)}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Item code (01209), Arduino, ESP32, SHARP AC..."
                    className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm font-medium text-[#0b0d12] placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-[#D91A1A] hover:bg-[#b5141a] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white transition cursor-pointer"
                  >
                    Find
                  </button>
                </form>

                {heroFocused && heroQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#0b0d12] shadow-2xl z-40">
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
                              className="h-10 w-10 rounded-lg bg-slate-50 border border-slate-100 object-contain p-1 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#0b0d12] truncate">
                                {p.name}
                              </div>
                              <div className="font-mono text-[10px] text-slate-500">
                                {p.itemCode ? `#${p.itemCode} · ` : ""}
                                {p.brand}
                              </div>
                            </div>
                            <span className="font-mono text-xs font-extrabold text-[#D91A1A] shrink-0">
                              {p.priceOnRequest ? "Quote" : formatLKR(p.priceLKR)}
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

              {/* Clean Primary Action Row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-[#D91A1A] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#090a0d] hover:text-white shadow-md transition"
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/18 bg-white/[0.06] hover:bg-white/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition"
                >
                  <Wind className="h-4 w-4 text-sky-400" />
                  <span>AC &amp; Lift Services</span>
                </Link>
              </div>
            </div>

            {/* RIGHT COLUMN: Mobile Video Container + Desktop Controls & Tucked HUD Spotlight */}
            <div className="desk:col-span-6 flex flex-col justify-between desk:h-full desk:min-h-[430px]">
              {/* Mobile / Tablet Portrait Single Video Mount */}
              {!isDeskViewport && (
                <div className="desk:hidden relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#090a0d] shadow-2xl">
                  <HeroVideoCanvas
                    customVideoUrl={siteContent.heroVideo}
                    posterUrl="/videos/hero-poster.webp"
                    paused={videoPaused}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
                  <button
                    type="button"
                    onClick={() => setVideoPaused((v) => !v)}
                    className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    {videoPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                    <span>{videoPaused ? "Play" : "Live"}</span>
                  </button>
                </div>
              )}

              {/* Desktop Top-Right Live Video Toggle */}
              <div className="hidden desk:flex justify-end">
                <button
                  type="button"
                  onClick={() => setVideoPaused((v) => !v)}
                  aria-label={videoPaused ? "Play hero video" : "Pause hero video"}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 hover:bg-[#D91A1A] hover:border-[#D91A1A] px-3.5 py-1.5 text-xs font-bold text-white transition cursor-pointer"
                >
                  {videoPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span>{videoPaused ? "Play Video" : "Live Video"}</span>
                </button>
              </div>

              {/* Compact Bottom-Right Product Spotlight HUD */}
              {currentSpotlight && (
                <div className="mt-3 desk:mt-auto desk:ml-auto w-full desk:max-w-[380px]">
                  <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#090a0e]/88 backdrop-blur-md shadow-2xl">
                    <div className="absolute inset-y-0 left-0 w-1 bg-[#D91A1A]" />

                    <div className="flex items-center justify-between gap-3 pl-3.5 pr-3 py-2.5">
                      <Link
                        href={`/shop/${currentSpotlight.slug}`}
                        className="flex items-center gap-3 min-w-0 flex-1 group"
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                          <img
                            src={currentSpotlight.images[0]}
                            alt={currentSpotlight.name}
                            className="h-full w-full object-contain mix-blend-multiply"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded bg-[#D91A1A] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
                              {currentSpotlight.badge || "Featured"}
                            </span>
                            {currentSpotlight.itemCode && (
                              <span className="font-mono text-[10px] font-bold text-zinc-400">
                                #{currentSpotlight.itemCode}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 font-display text-xs sm:text-[13px] font-bold text-white truncate group-hover:text-[#ff7a82] transition">
                            {currentSpotlight.name}
                          </div>
                          <div className="mt-0.5">
                            {currentSpotlight.priceOnRequest ? (
                              <span className="inline-flex items-center rounded bg-amber-400/20 border border-amber-400/35 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-300">
                                Price on Request
                              </span>
                            ) : (
                              <span className="font-mono text-xs sm:text-sm font-extrabold text-white">
                                {formatLKR(currentSpotlight.priceLKR)}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>

                      <Link
                        href={`/shop/${currentSpotlight.slug}`}
                        className="inline-flex items-center gap-1 shrink-0 rounded-xl bg-white hover:bg-[#D91A1A] px-3 py-2 text-[11px] font-extrabold text-[#090a0d] hover:text-white transition"
                      >
                        <span>View</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {heroSpotlights.length > 1 && (
                      <div className="grid grid-cols-4 gap-1 px-3.5 pb-2">
                        {heroSpotlights.map((sp, i) => {
                          const active = i === spotlightIndex % heroSpotlights.length;
                          return (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => setSpotlightIndex(i)}
                              aria-label={`Spotlight ${i + 1}: ${sp.name}`}
                              className={`h-1 rounded-full transition-all cursor-pointer ${
                                active ? "bg-[#D91A1A]" : "bg-white/20 hover:bg-white/40"
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            className={`hidden sm:flex justify-center pb-3 transition-opacity duration-200 ${
              hasScrolledHero ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                const target = document.getElementById("home-why-section");
                if (target) target.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 hover:bg-[#D91A1A] hover:border-[#D91A1A] px-3.5 py-1 text-[11px] font-bold text-zinc-200 transition cursor-pointer"
            >
              <span>Scroll down to explore</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#ff5a63]" />
            </button>
          </div>
        </div>
      </section>

      {/* ======================================================================== */}
      {/* 2. TONE: DEEP CHARCOAL — DARK OPTIMIZED HARDWARE BRANDS MARQUEE          */}
      {/* ======================================================================== */}
      <BrandMarquee brands={siteContent.brandMarquee} />

      {/* ======================================================================== */}
      {/* 3. TONE: CRISP STUDIO WHITE — INNOVATIVE ASYMMETRIC EDITORIAL MANIFESTO  */}
      {/*    Replaces the generic 4-card AI grid with a clean Swiss Hairline Split */}
      {/* ======================================================================== */}
      <section
        id="home-why-section"
        className="cv-auto border-b border-slate-200 bg-white text-[#0b0d12] py-12 sm:py-16 lg:py-20"
      >
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* LEFT 5 COLS: Editorial Anchor + Live Progress Line + Precision Tabular Specs */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#D91A1A]">
                  <span className="h-[2px] w-6 bg-[#D91A1A]" />
                  <span>The Hands Holding Standard</span>
                </div>
                <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0b0d12] leading-[1.08]">
                  Engineered for makers, technicians &amp;{" "}
                  <span className="text-[#D91A1A]">everyday spaces.</span>
                </h2>
                <p className="text-xs sm:text-[15px] text-slate-600 leading-relaxed max-w-md">
                  No confusing middlemen or blind guesswork. One Negombo hub connecting genuine
                  electronics, robotics components, lighting, and certified AC &amp; lift engineers.
                </p>
              </div>

              {/* Minimal Active Pillar Progress Track */}
              <div className="space-y-2 max-w-xs">
                <div className="flex items-center justify-between font-mono text-[11px] font-bold text-slate-500">
                  <span>PILLAR {String(activePillar + 1).padStart(2, "0")} / 04</span>
                  <span className="text-[#D91A1A]">{editorialPillars[activePillar].tag}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {editorialPillars.map((p, idx) => (
                    <button
                      key={p.num}
                      type="button"
                      onClick={() => setActivePillar(idx)}
                      aria-label={`Select pillar ${p.num}`}
                      className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activePillar
                          ? "bg-[#D91A1A]"
                          : idx < activePillar
                            ? "bg-[#0b0d12]"
                            : "bg-slate-200 hover:bg-slate-300"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Clean Architectural Hairline Stat Row (Zero Floating Cards) */}
              <div className="grid grid-cols-3 border-t border-b border-slate-200 py-4 gap-4">
                <div>
                  <div className="font-mono text-xl sm:text-2xl font-black text-[#0b0d12]">
                    5,000+
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-500">
                    Stocked SKUs
                  </div>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <div className="font-mono text-xl sm:text-2xl font-black text-[#D91A1A]">
                    Negombo
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-500">
                    Deen Junction
                  </div>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <div className="font-mono text-xl sm:text-2xl font-black text-[#0b0d12]">
                    25
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-500">
                    SL Districts
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 7 COLS: Borderless Hairline Interactive Editorial Index (Zero Boxes!) */}
            <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
              {editorialPillars.map((pillar, idx) => {
                const isActive = idx === activePillar;
                return (
                  <div
                    key={pillar.num}
                    onMouseEnter={() => setActivePillar(idx)}
                    onClick={() => setActivePillar(idx)}
                    className={`group relative py-5 sm:py-6 pl-4 sm:pl-6 pr-2 transition-colors duration-250 cursor-pointer ${
                      isActive ? "bg-[#f8f9fb]" : "bg-white hover:bg-[#fafbfc]"
                    }`}
                  >
                    {/* Crisp Crimson Active Vertical Marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-[3px] transition-all duration-300 ${
                        isActive ? "bg-[#D91A1A]" : "bg-transparent group-hover:bg-slate-300"
                      }`}
                    />

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                      <div className="flex items-baseline gap-3.5 sm:gap-5 min-w-0">
                        <span
                          className={`font-mono text-sm sm:text-base font-black transition-colors shrink-0 ${
                            isActive ? "text-[#D91A1A]" : "text-slate-300 group-hover:text-slate-500"
                          }`}
                        >
                          {pillar.num}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                              {pillar.tag}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="font-mono text-[10px] font-bold text-[#0b0d12]">
                              {pillar.metric}
                            </span>
                          </div>
                          <h3
                            className={`mt-1 font-display text-base sm:text-xl font-extrabold tracking-tight transition-colors ${
                              isActive ? "text-[#0b0d12]" : "text-slate-800 group-hover:text-[#0b0d12]"
                            }`}
                          >
                            {pillar.title}
                          </h3>
                          <p
                            className={`mt-2 text-xs sm:text-sm leading-relaxed max-w-2xl transition-colors ${
                              isActive ? "text-slate-600" : "text-slate-500"
                            }`}
                          >
                            {pillar.desc}
                          </p>
                        </div>
                      </div>

                      <div className="pl-8 sm:pl-0 pt-2 sm:pt-1 shrink-0">
                        {pillar.external ? (
                          <a
                            href={pillar.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                              isActive
                                ? "bg-[#16a34a] text-white shadow-sm"
                                : "border border-slate-300 text-[#0b0d12] hover:bg-[#16a34a] hover:border-[#16a34a] hover:text-white"
                            }`}
                          >
                            <span>{pillar.cta}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <Link
                            href={pillar.href}
                            onClick={(e) => e.stopPropagation()}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                              isActive
                                ? "bg-[#0b0d12] hover:bg-[#D91A1A] text-white shadow-sm"
                                : "border border-slate-300 text-[#0b0d12] hover:bg-[#0b0d12] hover:border-[#0b0d12] hover:text-white"
                            }`}
                          >
                            <span>{pillar.cta}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================== */}
      {/* 4. TONE: COOL LIGHT-GRAY (#EEF0F4) — "PICKED FOR YOU" SHOWCASE           */}
      {/* ======================================================================== */}
      <section
        id="home-picked-section"
        className="cv-auto bg-[#eef0f4] border-b border-slate-300/70 py-10 sm:py-13"
      >
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex flex-col gap-4 mb-5 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b0d12] px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-white">
                  <Sparkles className="h-3 w-3 text-[#ff4d58]" />
                  <span>Picked For You</span>
                </span>
                <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0b0d12]">
                  Top Electronics, Robotics, Lighting &amp; Tools
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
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
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-[#0b0d12] hover:text-white text-slate-700 transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepPickedCarousel(1)}
                  aria-label="Scroll products right"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-[#D91A1A] hover:border-[#D91A1A] hover:text-white text-slate-700 transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <HorizontalScrollArea
              theme="light"
              showSwipeHint
              ariaLabel="Product badge filters"
              trackClassName="flex items-center gap-1.5 sm:gap-2 pb-1"
            >
              <button
                type="button"
                onClick={() => setProductFilter("featured")}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  effectiveProductFilter === "featured"
                    ? "border-[#0b0d12] bg-[#0b0d12] text-white shadow-xs"
                    : "border-slate-300 bg-white text-slate-700 hover:border-[#0b0d12]"
                }`}
              >
                <Sparkles
                  className={`h-3 w-3 ${
                    effectiveProductFilter === "featured" ? "text-[#ff4d58]" : "text-slate-500"
                  }`}
                />
                <span>All Featured</span>
              </button>

              {offersLive && offerProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setProductFilter("offers")}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    effectiveProductFilter === "offers"
                      ? "border-[#D91A1A] bg-[#D91A1A] text-white shadow-xs"
                      : "border-red-200 bg-white text-[#B41C1C] hover:border-[#D91A1A]"
                  }`}
                >
                  <Gift className="h-3 w-3" />
                  <span>Special Offers</span>
                  <span className="rounded-full bg-black/15 px-1.5 py-0.2 font-mono text-[10px] font-extrabold">
                    {offerProducts.length}
                  </span>
                </button>
              )}

              {configuredBadges.map((badge) => {
                const filterKey = `badge:${badge.label}`;
                const isSelected = effectiveProductFilter === filterKey;
                const toneStyle = BADGE_TOGGLE_STYLES[badge.tone] || BADGE_TOGGLE_STYLES.obsidian;
                const matchCount = getProductsForBadge(badge.label).length;

                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => setProductFilter(isSelected ? "featured" : filterKey)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer active:scale-95 ${
                      isSelected ? toneStyle.active : toneStyle.inactive
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${
                        isSelected ? "bg-white" : toneStyle.dot
                      }`}
                    />
                    <span>{badge.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-extrabold ${
                        isSelected ? toneStyle.countActive : toneStyle.countInactive
                      }`}
                    >
                      {matchCount}
                    </span>
                  </button>
                );
              })}
            </HorizontalScrollArea>
          </div>

          {displayedProducts.length === 0 ? (
            <div className="techno-card rounded-2xl border-dashed px-6 py-10 text-center space-y-2.5">
              <p className="font-display text-sm sm:text-base font-extrabold text-[#0b0d12]">
                No products currently tagged &ldquo;{effectiveProductFilter.replace(/^badge:/, "")}&rdquo;
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setProductFilter("featured")}
                  className="rounded-xl bg-[#0b0d12] hover:bg-[#D91A1A] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
                >
                  Show All Featured
                </button>
                <Link
                  href="/shop"
                  className="rounded-xl border border-slate-300 bg-white hover:border-[#0b0d12] px-4 py-2 text-xs font-bold text-[#0b0d12] transition"
                >
                  Browse Full Shop →
                </Link>
              </div>
            </div>
          ) : (
            <div
              className="relative group/picked -mx-3 sm:mx-0"
              onMouseEnter={() => setCarouselHovered(true)}
              onMouseLeave={() => setCarouselHovered(false)}
              onTouchStart={() => setCarouselHovered(true)}
              onTouchEnd={() => setTimeout(() => setCarouselHovered(false), 3500)}
            >
              <button
                type="button"
                onClick={() => stepPickedCarousel(-1)}
                aria-label="Previous featured products"
                className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white hover:bg-[#0b0d12] hover:text-white text-slate-800 shadow-lg transition cursor-pointer"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() => stepPickedCarousel(1)}
                aria-label="Next featured products"
                className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white hover:bg-[#D91A1A] hover:border-[#D91A1A] hover:text-white text-slate-800 shadow-lg transition cursor-pointer"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>

              <div
                ref={pickedTrackRef}
                className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory px-3 sm:px-2 py-2"
              >
                {displayedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="snap-start w-[235px] sm:w-[285px] shrink-0 flex flex-col"
                  >
                    <ProductCard product={product} layout="grid" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Swipe or use arrows to browse • Filters sync live with Admin Product Badges
            </span>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0d12] hover:bg-[#D91A1A] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition"
            >
              <span>Browse Complete Shop ({activeProducts.length} Products)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ======================================================================== */}
      {/* 5. TONE: DEEP OBSIDIAN BLACK — NUMBERED "01 — 05" BEST SELLERS SPOTLIGHT */}
      {/* ======================================================================== */}
      {activeProducts.length >= 5 && (
        <section className="cv-auto relative overflow-hidden bg-techno-dark border-b border-white/10 py-11 sm:py-14 text-white">
          <WatermarkDisplay
            text="BEST SELLERS"
            tone="dark"
            className="absolute -top-3 right-6 text-[clamp(3.2rem,10vw,8rem)]"
          />

          <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D91A1A]/50 bg-[#D91A1A]/15 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#ff8b92]">
                  <Sparkles className="h-3 w-3 text-[#ff3b47]" />
                  <span>Top 05 Most Requested</span>
                </span>
                <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-white">
                  Trending Hardware <span className="text-[#ff4d58]">Spotlight</span>
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] hover:bg-[#D91A1A] hover:border-[#D91A1A] px-4 py-2 text-xs font-extrabold text-white transition self-start sm:self-auto"
              >
                <span>Explore All Stock</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {activeProducts.slice(0, 5).map((prod, idx) => (
                <Link
                  key={prod.id}
                  href={`/shop/${prod.slug}`}
                  className={`techno-card-dark group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-3.5 sm:p-4 hover:-translate-y-1 ${
                    idx === 4 ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] origin-left scale-x-0 bg-[#D91A1A] transition-transform duration-250 group-hover:scale-x-100"
                  />
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-2xl sm:text-3xl font-black bg-gradient-to-r from-white via-[#ff9ca2] to-[#D91A1A] bg-clip-text text-transparent leading-none">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {prod.itemCode && (
                      <span className="rounded-md border border-white/15 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-200">
                        #{prod.itemCode}
                      </span>
                    )}
                  </div>

                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white p-2.5 mb-3">
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-106"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 truncate">
                      {prod.brand}
                    </div>
                    <h3 className="font-display text-xs sm:text-sm font-extrabold text-white line-clamp-2 group-hover:text-[#ff7a82] transition">
                      {prod.name}
                    </h3>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-extrabold text-amber-300 truncate">
                        {prod.priceOnRequest ? "Price on Request" : formatLKR(prod.priceLKR)}
                      </span>
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white group-hover:bg-[#D91A1A] text-[#08090c] group-hover:text-white transition">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======================================================================== */}
      {/* 6. TONE: ARCHITECTURAL SLATE-GRAY — DARK BENTO DEPARTMENTS POPPING OFF!  */}
      {/* ======================================================================== */}
      <section className="cv-auto bg-techno-stripes-light border-b border-slate-300/80 py-11 sm:py-14">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-300 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#D91A1A]">
                Shop by Department
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0b0d12]">
                Retail &amp; Wholesale Departments
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                Hover on desktop or tap <span className="font-bold text-[#0b0d12]">Details</span> on
                mobile to inspect inside, or click straight into the catalog.
              </p>
            </div>
            <Link
              href="/shop"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-[#0b0d12] hover:border-[#0b0d12] hover:text-white px-4 py-2 text-xs font-extrabold text-[#0b0d12] shadow-xs transition self-start sm:self-auto"
            >
              <span>All Departments</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4">
            {bentoDepartments.map((dept) => {
              const {
                theme,
                isWide,
                spanClass,
                count,
                previewProducts,
                childCats,
                targetHref,
              } = dept;
              const isMobileDrawerOpen = mobileDrawerDeptId === dept.id;

              return (
                <div
                  key={dept.id}
                  onClick={() => router.push(targetHref)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(targetHref);
                    }
                  }}
                  className={`${spanClass} ${theme.cardBg} ${theme.borderClass} group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3.5 sm:p-5 text-white transition-all duration-250 hover:-translate-y-1 cursor-pointer min-h-[220px] sm:min-h-[255px]`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r ${theme.topAccentBar}`}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider truncate ${theme.badgeClass}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-85 shrink-0" />
                      <span className="truncate">{dept.shortTag}</span>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] sm:text-[10.5px] font-bold ${theme.skuBadgeClass}`}
                      >
                        {count} SKUs
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMobileDrawerDeptId((cur) => (cur === dept.id ? null : dept.id));
                        }}
                        aria-label={
                          isMobileDrawerOpen
                            ? "Close department details"
                            : `View ${dept.title} details`
                        }
                        className="lg:hidden flex h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white hover:bg-white/20 transition cursor-pointer"
                      >
                        {isMobileDrawerOpen ? <X className="h-3 w-3" /> : <Info className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  <div className="relative z-10 mt-2.5">
                    <h3 className="font-display text-sm sm:text-lg font-extrabold leading-snug text-white tracking-tight flex items-center justify-between gap-2">
                      <span className="line-clamp-2 sm:line-clamp-1">{dept.title}</span>
                      <ArrowUpRight className="hidden sm:block h-4 w-4 shrink-0 text-white/55 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                    </h3>
                    {isWide && (
                      <p className="mt-1 hidden sm:line-clamp-1 text-xs text-zinc-300/80">
                        {dept.description}
                      </p>
                    )}
                  </div>

                  {previewProducts.length > 0 && (
                    <div
                      className={`relative z-10 mt-3 sm:mt-3.5 grid gap-1.5 sm:gap-2 ${
                        isWide ? "grid-cols-3" : "grid-cols-2"
                      }`}
                    >
                      {previewProducts.map((mini) => (
                        <Link
                          key={mini.id}
                          href={`/shop/${mini.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          title={mini.name}
                          className={`group/mini flex flex-col items-center rounded-xl bg-white p-1.5 sm:p-2 border border-white/80 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 ${theme.miniHoverBorder}`}
                        >
                          <div className="h-11 w-full sm:h-14 flex items-center justify-center overflow-hidden">
                            <img
                              src={mini.images[0]}
                              alt={mini.name}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain mix-blend-multiply"
                            />
                          </div>
                          <div className="mt-1 w-full text-center">
                            <div className="text-[9px] sm:text-[10px] font-bold text-[#0b0d12] truncate">
                              {mini.name.split(" ").slice(0, 2).join(" ")}
                            </div>
                            <div className="font-mono text-[9px] sm:text-[10px] font-extrabold text-[#D91A1A]">
                              {mini.priceOnRequest ? "Quote" : formatLKR(mini.priceLKR)}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* In-Card Dark Slide-Up Drawer */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between bg-[#090b10]/96 border-t border-[#D91A1A]/50 px-3.5 sm:px-4 py-3.5 sm:py-4 text-white shadow-2xl transition-all duration-250 ease-out ${
                      isMobileDrawerOpen
                        ? "translate-y-0 opacity-100 pointer-events-auto"
                        : "translate-y-full opacity-0 pointer-events-none lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-hover:pointer-events-auto"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-extrabold uppercase tracking-wider ${theme.drawerTagClass}`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: theme.dotColor }}
                          />
                          <span>
                            {dept.shortTag} · {count} Ready
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMobileDrawerDeptId(null);
                          }}
                          aria-label="Close drawer"
                          className="lg:hidden rounded-full bg-white/10 p-1 text-white/80 hover:text-white cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <h4 className="font-display text-xs sm:text-sm font-extrabold text-white leading-snug">
                        {dept.title}
                      </h4>
                      <p className="text-[10.5px] sm:text-[11px] text-zinc-300 leading-relaxed line-clamp-3">
                        {dept.description}
                      </p>

                      {childCats.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {childCats.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/shop?category=${encodeURIComponent(sub.slug)}`}
                              onClick={(e) => e.stopPropagation()}
                              className="rounded-md border border-white/15 bg-white/8 hover:bg-[#D91A1A] hover:border-[#D91A1A] px-2 py-0.5 text-[9.5px] font-bold text-zinc-200 hover:text-white transition"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-white/12">
                      <span className="text-[9.5px] sm:text-[10px] font-semibold text-emerald-400 truncate">
                        In Stock · Island Delivery
                      </span>
                      <Link
                        href={targetHref}
                        onClick={(e) => e.stopPropagation()}
                        className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[10.5px] sm:text-[11px] font-extrabold transition ${theme.ctaClass}`}
                      >
                        <span>Explore</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPECIAL OFFERS SPOTLIGHT (When Campaign Active) */}
      {offersLive && (
        <section className="cv-auto bg-[#f2f3f6] py-8 sm:py-11">
          <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-[#D91A1A]/50 bg-[#0d0f14] text-white shadow-2xl">
              <img
                src={christmasPopup.bannerImage || CLOUDINARY_OFFER_FALLBACK}
                alt={christmasPopup.title || "Special Seasonal Offers"}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d]/96 via-[#2b0b10]/88 to-[#0e1015]/80" />

              <div className="relative z-10 p-5 sm:p-9 lg:p-11 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                <div className="lg:col-span-7 space-y-3 sm:space-y-4">
                  {christmasPopup.badgeText && (
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-amber-400/15 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-amber-200">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{christmasPopup.badgeText}</span>
                    </div>
                  )}
                  <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
                    {christmasPopup.title}{" "}
                    {christmasPopup.highlightText && (
                      <span className="text-amber-300">— {christmasPopup.highlightText}</span>
                    )}
                  </h2>
                  <p className="text-xs sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
                    {christmasPopup.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                    <Link
                      href="/offers"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#D91A1A] hover:bg-[#ff2636] px-5 sm:px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg transition"
                    >
                      <Gift className="h-4 w-4" />
                      <span>View All {offerProducts.length} Offer Products</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setChristmasModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                    >
                      <span>Preview Offer Banner</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  {offerProducts.slice(0, 3).map((prod) => (
                    <Link
                      key={prod.id}
                      href={`/shop/${prod.slug}`}
                      className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/60 hover:border-[#D91A1A] p-3 transition"
                    >
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        loading="lazy"
                        className="h-14 w-14 rounded-xl bg-white object-contain p-1 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white line-clamp-1">{prod.name}</div>
                        <div className="mt-1 flex items-baseline gap-2">
                          {prod.priceOnRequest ? (
                            <span className="rounded bg-amber-400/20 border border-amber-400/35 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-200">
                              Price on Request
                            </span>
                          ) : (
                            <span className="font-mono text-sm font-extrabold text-white">
                              {formatLKR(prod.priceLKR)}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-zinc-400 shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================================== */}
      {/* 7. TONE: CRISP STUDIO WHITE — INSIDE HANDS HOLDING SHOWROOM STORY        */}
      {/* ======================================================================== */}
      <section className="cv-auto bg-white border-b border-slate-200 py-11 sm:py-16">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1 text-[10.5px] sm:text-xs font-mono font-extrabold uppercase tracking-wider text-[#B41C1C]">
                <Store className="h-3.5 w-3.5 text-[#D91A1A]" />
                <span>Inside Hands Holding Showroom</span>
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b0d12] leading-tight">
                {siteContent.shopIntroTitle}
              </h2>
              <p className="text-xs sm:text-[15px] text-slate-600 leading-relaxed">
                {siteContent.shopIntroBody}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                {[
                  {
                    icon: Cpu,
                    title: "Electronic Spare Parts",
                    desc: "Components, ICs, circuit boards and electronic accessories.",
                    href: "/shop?category=electronics-spares",
                  },
                  {
                    icon: Zap,
                    title: "Electrical Spare Parts",
                    desc: "Electrical components, switches, cables and accessories.",
                    href: "/shop?category=electrical-equipment",
                  },
                  {
                    icon: Lightbulb,
                    title: "Lighting Accessories",
                    desc: "LED lights, lighting components and lighting solutions.",
                    href: "/shop?category=lighting-accessories",
                  },
                  {
                    icon: Wrench,
                    title: "Robotics & Arduino",
                    desc: "Arduino boards, sensors, modules, robotics kits and DIY components.",
                    href: "/shop?category=arduino-robotic-parts",
                  },
                  {
                    icon: Laptop,
                    title: "Laptops & Computer Accessories",
                    desc: "Laptops, computer parts, peripherals and accessories.",
                    href: "/shop?category=laptops-accessories",
                  },
                ].map((item, idx) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`group rounded-2xl border border-slate-200 bg-[#f8f9fb] hover:border-[#D91A1A] hover:bg-white p-3.5 transition ${
                      idx === 4 ? "sm:col-span-2" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0b0d12] text-white group-hover:bg-[#D91A1A] transition">
                        <item.icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-display text-xs sm:text-sm font-bold text-[#0b0d12] group-hover:text-[#D91A1A] transition">
                          {item.title}
                        </h4>
                        <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="rounded-xl border-l-4 border-[#D91A1A] bg-[#f4f5f8] px-4 py-2.5 text-xs font-extrabold text-[#0b0d12]">
                {siteContent.pageCopy?.homeClosingLine ||
                  "HANDS HOLDING — Everything You Need, All in One Place!"}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b0d12]">
                  <MapPin className="h-4 w-4 text-[#D91A1A] shrink-0" />
                  {siteContent.address}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#0b0d12]">
                  <Phone className="h-4 w-4 text-[#D91A1A] shrink-0" />
                  Hotline: {siteContent.servicePhone || "072 204 2204"} · Contact:{" "}
                  {siteContent.secondaryPhone}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3 sm:space-y-4">
              <div className="group overflow-hidden rounded-3xl border border-slate-200 bg-[#0b0d12] shadow-lg">
                <img
                  src={CLOUDINARY_FLAGSHIP_BANNER}
                  alt="Hands Holding Electronics & Robotics Official Banner"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-103"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                  <img
                    src={CLOUDINARY_NEW_ARRIVALS_BANNER}
                    alt="Latest Electrical & Electronic Spare Parts"
                    loading="lazy"
                    decoding="async"
                    className="h-36 sm:h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                  <img
                    src={CLOUDINARY_AC_SERVICE}
                    alt="Hands Holding Certified AC Service & Repair"
                    loading="lazy"
                    decoding="async"
                    className="h-36 sm:h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================== */}
      {/* 8. TONE: ARCTIC STEEL-NAVY — AC SERVICING & LIFT SUPPORT SPOTLIGHT       */}
      {/* ======================================================================== */}
      <section className="cv-auto relative overflow-hidden bg-[#07121f] border-b border-sky-400/20 text-white py-12 sm:py-16">
        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-sky-300">
                <Wind className="h-3.5 w-3.5 text-sky-300" />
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
                  "Dedicated Hotline & WhatsApp: 072 204 2204 (fast AC & Lift technician dispatch)",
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
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-3 text-xs sm:text-sm font-extrabold text-[#04121f] shadow-lg transition"
                >
                  <Wind className="h-4 w-4" />
                  <span>Book AC Service</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services?mode=elevators"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D91A1A]/60 bg-[#D91A1A]/18 hover:bg-[#D91A1A] px-4 py-3 text-xs sm:text-sm font-bold text-white transition"
                >
                  <Building2 className="h-4 w-4 text-[#ff7a82]" />
                  <span>Elevator Services</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    serviceWaNum,
                    "Hello Hands Holding Service Desk! I'd like to book an AC / technical service visit."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Hotline WA: 072 204 2204</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href="/services"
                className="techno-card-dark group overflow-hidden rounded-2xl hover:!border-sky-400/75 sm:hover:-translate-y-1"
              >
                <div className="aspect-square overflow-hidden border-b border-white/10 bg-[#050d18]">
                  <img
                    src={CLOUDINARY_AC_SERVICE}
                    alt="AC Service & Repair Negombo"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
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
                <div className="aspect-square overflow-hidden border-b border-white/10 bg-[#0a0b0e]">
                  <img
                    src={CLOUDINARY_ELEVATOR_SERVICE}
                    alt="Elevator & Lift Services"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#ff6b72]">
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

      {/* 9. ADMIN-MANAGED PROMOTIONAL BANNERS (COOL GRAY BAND) */}
      {activeMidBanners.length > 0 && (
        <section className="cv-auto bg-[#eceef2] border-b border-slate-300/80 py-9 sm:py-11">
          <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {activeMidBanners.map((banner) => (
              <div
                key={banner.id}
                className="techno-card group relative overflow-hidden rounded-2xl sm:rounded-3xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-7 p-5 sm:p-7 space-y-2.5 sm:space-y-3">
                    <span className="inline-block rounded-md bg-red-50 border border-red-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#B41C1C]">
                      {banner.tag}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0b0d12] leading-snug">
                      {banner.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {banner.subtitle}
                    </p>
                    <Link
                      href={banner.ctaLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d12] hover:bg-[#D91A1A] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition"
                    >
                      <span>{banner.ctaText}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="sm:col-span-5 h-48 sm:h-full overflow-hidden bg-slate-100 border-t sm:border-t-0 sm:border-l border-slate-200">
                    <img
                      src={banner.image}
                      alt={banner.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ======================================================================== */}
      {/* 10. TONE: DEEP OBSIDIAN CHARCOAL — INTERACTIVE CINEMA GALLERY STAGE      */}
      {/* ======================================================================== */}
      <section className="cv-auto relative overflow-hidden bg-[#101217] text-white py-12 sm:py-16 border-b border-white/10">
        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D91A1A]/45 bg-[#D91A1A]/15 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#ff7a82]">
                <Layers className="h-3 w-3 text-[#ff3b47]" />
                <span>Visual Showcase</span>
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                Products, Arrivals &amp;{" "}
                <span className="text-[#ff4d58]">Engineering Gallery</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                Select any frame to preview in Cinema Stage or expand to inspect high-res details.
              </p>
            </div>

            <HorizontalScrollArea
              theme="dark"
              ariaLabel="Gallery categories"
              className="max-w-full lg:max-w-[580px]"
              trackClassName="flex items-center gap-1.5 pb-1"
            >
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
                  onClick={() => {
                    setGalleryTab(tab);
                    setActiveGalleryIdx(0);
                  }}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    galleryTab === tab
                      ? "border-[#D91A1A] bg-[#D91A1A] text-white"
                      : "border-white/14 bg-white/[0.05] text-zinc-300 hover:border-white/35 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </HorizontalScrollArea>
          </div>

          {activeGalleryItem && (
            <ScrollReveal variant="up">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                {/* LEFT 7 COLS: Live Interactive Cinema Spotlight Stage (Zero Heavy Blur Lag!) */}
                <div className="lg:col-span-7 relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/14 bg-[#090a0d] shadow-2xl group/stage min-h-[340px] sm:min-h-[460px]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2.5px] bg-gradient-to-r from-[#D91A1A] via-[#ff4d58] to-white/50"
                  />

                  <div className="relative z-20 flex items-center justify-between gap-2 p-4 sm:p-5">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#D91A1A] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                        {activeGalleryItem.category}
                      </span>
                      <span className="rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] font-bold text-zinc-200">
                        {String(safeGalleryIdx + 1).padStart(2, "0")} /{" "}
                        {String(filteredGallery.length).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {filteredGallery.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveGalleryIdx(
                                (safeGalleryIdx - 1 + filteredGallery.length) %
                                  filteredGallery.length
                              )
                            }
                            aria-label="Previous showcase frame"
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white hover:text-[#08090c] text-white transition cursor-pointer"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveGalleryIdx((safeGalleryIdx + 1) % filteredGallery.length)
                            }
                            aria-label="Next showcase frame"
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] hover:bg-[#D91A1A] hover:border-[#D91A1A] text-white transition cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setLightboxItem(activeGalleryItem)}
                        aria-label="Expand fullscreen lightbox"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] hover:bg-[#D91A1A] hover:border-[#D91A1A] text-white transition cursor-pointer"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Crisp Centered Uncropped Studio Frame */}
                  <div
                    onClick={() => setLightboxItem(activeGalleryItem)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setLightboxItem(activeGalleryItem);
                      }
                    }}
                    className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-2 cursor-pointer"
                  >
                    <div className="overflow-hidden rounded-2xl bg-white p-3 sm:p-4 shadow-2xl max-h-[260px] sm:max-h-[320px] flex items-center justify-center">
                      <img
                        key={activeGalleryItem.id}
                        src={activeGalleryItem.image}
                        alt={activeGalleryItem.title}
                        decoding="async"
                        className="max-h-[235px] sm:max-h-[290px] w-auto max-w-full object-contain transition-transform duration-300 group-hover/stage:scale-[1.02]"
                      />
                    </div>
                  </div>

                  <div className="relative z-20 p-4 sm:p-6 pt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-t border-white/10 bg-[#0c0e13]">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
                        {activeGalleryItem.title}
                      </h3>
                      {activeGalleryItem.caption && (
                        <p className="mt-1 text-xs text-zinc-400 line-clamp-2 max-w-xl">
                          {activeGalleryItem.caption}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setLightboxItem(activeGalleryItem)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#D91A1A] px-3.5 py-2 text-xs font-extrabold text-[#08090c] hover:text-white transition cursor-pointer"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          orderWaNum,
                          `Hello Hands Holding! I saw "${activeGalleryItem.title}" in your homepage showcase and would like details / pricing.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-3.5 py-2 text-xs font-bold text-white transition"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Ask WA</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* RIGHT 5 COLS: Interactive 2-Column Frame Selector */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-3 sm:gap-3.5">
                  <div className="grid grid-cols-2 gap-3 sm:gap-3.5 flex-1">
                    {filteredGallery.slice(0, 6).map((item, idx) => {
                      const isActive = idx === safeGalleryIdx;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setActiveGalleryIdx(idx)}
                          onDoubleClick={() => setLightboxItem(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setActiveGalleryIdx(idx);
                            }
                          }}
                          className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-2 transition-all duration-200 cursor-pointer ${
                            isActive
                              ? "border-[#D91A1A] bg-[#1a1014] shadow-lg -translate-y-0.5"
                              : "border-white/10 bg-[#151820] hover:border-white/30"
                          }`}
                        >
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-[#D91A1A]"
                            />
                          )}

                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain p-1.5"
                            />
                            <span
                              className={`absolute left-1.5 top-1.5 rounded-md px-1.5 py-0.5 font-mono text-[9px] font-extrabold ${
                                isActive
                                  ? "bg-[#D91A1A] text-white"
                                  : "bg-[#090a0d]/85 text-white"
                              }`}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLightboxItem(item);
                              }}
                              aria-label={`Inspect ${item.title}`}
                              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-black/70 text-white opacity-0 group-hover:opacity-100 hover:bg-[#D91A1A] transition cursor-pointer"
                            >
                              <Maximize2 className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="px-1 pt-2 pb-0.5">
                            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#ff7a82] truncate">
                              {item.category}
                            </div>
                            <h4 className="mt-0.5 font-display text-xs font-bold text-white line-clamp-1">
                              {item.title}
                            </h4>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <Link
                    href="/gallery"
                    className="group flex items-center justify-between rounded-2xl border border-white/14 bg-[#171a22] hover:border-[#D91A1A] px-4 py-3 text-white transition"
                  >
                    <div>
                      <div className="font-display text-xs sm:text-sm font-extrabold">
                        Open Complete Visual Gallery
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {gallery.length} uncropped showroom &amp; engineering frames
                      </div>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white group-hover:bg-[#D91A1A] text-[#08090c] group-hover:text-white transition">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* ======================================================================== */}
      {/* 11. TONE: STUDIO WHITE — HIGH-CONTRAST OBSIDIAN & CRIMSON DISPATCH CTA   */}
      {/* ======================================================================== */}
      <section className="cv-auto bg-white py-10 sm:py-12">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="bg-techno-dark relative overflow-hidden rounded-3xl border border-white/10 p-6 sm:p-11 text-white shadow-2xl">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#D91A1A] via-[#ff4d58] to-transparent"
            />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
              <div className="lg:col-span-8 space-y-2.5">
                <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest text-[#ff7a82]">
                  <Award className="h-4 w-4 text-[#ff3b47]" />
                  <span>Fast Island-Wide Dispatch from Negombo</span>
                </div>
                <h2 className="font-display text-xl sm:text-3xl font-extrabold">
                  Need Wholesale Pricing, Urgent Spare Parts, or Same-Day Delivery?
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl">
                  Add items to your cart and submit a Request to Buy, or chat directly with our
                  Negombo desk on WhatsApp. Our team calls or messages you right away to confirm
                  pricing, arrange payment, and issue your official invoice (delivery from{" "}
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
                  <span>Order on WhatsApp</span>
                </a>
                <Link
                  href="/contact"
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] hover:bg-white hover:text-[#08090c] px-5 py-3.5 text-xs sm:text-sm font-extrabold text-white transition"
                >
                  <span>Visit Negombo Showroom</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/88 p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="animate-fade-scale relative max-w-4xl w-full overflow-hidden rounded-3xl bg-[#0b0d12] border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 border border-white/20 text-white hover:bg-[#D91A1A] cursor-pointer transition"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="bg-[#050608] flex items-center justify-center max-h-[72vh] p-4">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                className="max-h-[68vh] w-auto object-contain rounded-xl"
              />
            </div>
            <div className="p-5 sm:p-6 text-white border-t border-white/10">
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ff6b72]">
                {lightboxItem.category}
              </span>
              <h3 className="mt-1 font-display text-lg sm:text-xl font-bold">
                {lightboxItem.title}
              </h3>
              {lightboxItem.caption && (
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {lightboxItem.caption}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/shop"
                  onClick={() => setLightboxItem(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#D91A1A] hover:bg-[#ff2636] px-4 py-2 text-xs font-extrabold text-white"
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
