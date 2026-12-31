"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HeroVideoCanvas } from "@/components/storefront/HeroVideoCanvas";
import { BrandMarquee } from "@/components/storefront/BrandMarquee";
import { HorizontalScrollArea } from "@/components/ui/ScrollAffordances";
import {
  NeonRibbonBackdrop,
  ScrollReveal,
  WatermarkDisplay,
} from "@/components/ui/MotionPrimitives";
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

// Color-coded styles for dynamic Admin Product Design Badge filter toggles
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
    active:
      "border-[#d4181f] bg-gradient-to-r from-[#d4181f] to-[#b11218] text-white shadow-[0_8px_20px_-6px_rgba(212,24,31,0.65)]",
    inactive:
      "border-red-200 bg-red-50/80 text-[#b91c1c] hover:border-red-400 hover:bg-red-100/80",
    dot: "bg-[#d4181f]",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-red-200/75 text-[#991b1b]",
  },
  obsidian: {
    active:
      "border-[#0a0e16] bg-gradient-to-r from-[#0a0e16] to-[#1e293b] text-white shadow-[0_8px_20px_-6px_rgba(10,14,22,0.55)]",
    inactive:
      "border-slate-300 bg-slate-100/90 text-[#0a0e16] hover:border-slate-500 hover:bg-slate-200/75",
    dot: "bg-[#0a0e16]",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-slate-300/80 text-[#0a0e16]",
  },
  amber: {
    active:
      "border-amber-500 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-[0_8px_20px_-6px_rgba(245,158,11,0.6)]",
    inactive:
      "border-amber-300 bg-amber-50/85 text-amber-900 hover:border-amber-500 hover:bg-amber-100/85",
    dot: "bg-amber-500",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-amber-200/80 text-amber-950",
  },
  indigo: {
    active:
      "border-indigo-600 bg-gradient-to-r from-indigo-600 to-blue-700 text-white shadow-[0_8px_20px_-6px_rgba(79,70,229,0.55)]",
    inactive:
      "border-indigo-200 bg-indigo-50/85 text-indigo-900 hover:border-indigo-400 hover:bg-indigo-100/85",
    dot: "bg-indigo-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-indigo-200/80 text-indigo-950",
  },
  emerald: {
    active:
      "border-emerald-600 bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-[0_8px_20px_-6px_rgba(16,185,129,0.55)]",
    inactive:
      "border-emerald-200 bg-emerald-50/85 text-emerald-900 hover:border-emerald-400 hover:bg-emerald-100/85",
    dot: "bg-emerald-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-emerald-200/80 text-emerald-950",
  },
  violet: {
    active:
      "border-violet-600 bg-gradient-to-r from-violet-600 to-purple-700 text-white shadow-[0_8px_20px_-6px_rgba(139,92,246,0.55)]",
    inactive:
      "border-violet-200 bg-violet-50/85 text-violet-900 hover:border-violet-400 hover:bg-violet-100/85",
    dot: "bg-violet-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-violet-200/80 text-violet-950",
  },
};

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
  } = useStore();

  const [videoPaused, setVideoPaused] = useState(false);
  const [heroQuery, setHeroQuery] = useState("");
  const [heroFocused, setHeroFocused] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // "featured" | "offers" | `badge:<badgeLabel>`
  const [productFilter, setProductFilter] = useState<string>("featured");
  const [mobileDrawerDeptId, setMobileDrawerDeptId] = useState<string | null>(null);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const [carouselHovered, setCarouselHovered] = useState(false);
  const pickedTrackRef = useRef<HTMLDivElement | null>(null);

  const [galleryTab, setGalleryTab] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [hasScrolledHero, setHasScrolledHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setHasScrolledHero((window.scrollY || 0) > 90);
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

  // Active Product Design Badges configured in Admin → Products → Product Settings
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
      const matched = getProductsForBadge(badgeLabel);
      return matched.slice(0, 14);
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

  // Admin-Controlled Vibrant Multi-Color Bento Departments (with aggregated child & sub-child SKUs + proper redirects)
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

  const activeMidBanners = useMemo(
    () => banners.filter((b) => b.active && b.position === "mid_page"),
    [banners]
  );

  const orderWaNum = siteContent.whatsappNumber || "94722022402";
  const serviceWaNum = siteContent.serviceWhatsappNumber || "94722042204";

  return (
    <div className="overflow-x-clip">
      {/* 1. FULL-WIDTH EDGE-TO-EDGE NEON CYBER HERO WITH SEAMLESS SIDED BLENDED LIVE VIDEO */}
      <section className="bg-techno-dark relative w-full text-white overflow-hidden">
        {/* Flowing Neon Ribbons & Floating Bokeh Particles Behind Hero */}
        <NeonRibbonBackdrop variant="cyber" particles={true} className="z-[1]" />
        <WatermarkDisplay
          text="HANDS HOLDING"
          tone="dark"
          className="absolute -bottom-5 left-4 z-[2] text-[clamp(3.6rem,11.5vw,9.2rem)]"
        />

        {/* Right-Half Full-Bleed Live Video Canvas (Desktop & Tablet Landscape: bleeds cleanly to right screen edge!) */}
        <div className="hidden desk:block absolute inset-y-0 right-0 z-[2] w-[54%] overflow-hidden bg-[#070913]">
          <HeroVideoCanvas
            customVideoUrl={siteContent.heroVideo}
            posterUrl="/videos/hero-poster.webp"
            paused={videoPaused}
          />
          {/* Smooth Left Feather Blend + Subtle Neon Violet/Cyan Rim Tint */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-48 bg-gradient-to-r from-[#070913] via-[#070913]/72 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#070913]/60 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070913]/88 via-[#070913]/25 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 left-24 w-16 bg-gradient-to-b from-violet-500/20 via-cyan-400/15 to-rose-500/20 blur-2xl" />
        </div>

        {/* Full-Width Content Container */}
        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="grid grid-cols-1 desk:grid-cols-12 gap-6 lg:gap-8 items-center min-h-[470px] desk:min-h-[540px] py-7 sm:py-10 lg:py-12">
            {/* LEFT COLUMN: Editorial Headline, Quick Intents, Live Search & CTAs */}
            <div className="desk:col-span-6 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-violet-400/40 bg-white/8 pl-2 pr-3.5 py-1.5 backdrop-blur-xl shadow-[0_0_24px_-6px_rgba(168,85,247,0.55)]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#090d14] border border-cyan-400/60 p-1 shadow-xs">
                  <img
                    src="/images/brand/hands-holding-icon-dark.webp"
                    alt="Hands Holding"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="text-[11px] sm:text-xs font-bold tracking-wide text-slate-100">
                  {siteContent.heroBadge || "Negombo Flagship Electronics & Robotics Hub"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.05]">
                {siteContent.heroTitle || "Precision Electronics,"}{" "}
                <span className="hh-neon-text block">
                  {siteContent.heroHighlight || "Robotics & Cooling Hub"}
                </span>
              </h1>

              <p className="text-xs sm:text-[15px] text-slate-300 leading-relaxed max-w-xl">
                {siteContent.heroSubtitle}
              </p>

              {/* Vibrant Neon Quick Intent Filter Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {HERO_INTENT_PILLS.map((pill, idx) => (
                  <Link
                    key={pill.label}
                    href={pill.href}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold transition duration-300 hover:-translate-y-0.5 ${
                      idx === 0
                        ? "bg-gradient-to-r from-[#ff2e54] to-[#d91a1a] hover:brightness-110 text-white shadow-[0_0_22px_-4px_rgba(255,46,84,0.75)]"
                        : idx === 1
                          ? "border border-violet-400/50 bg-violet-500/18 hover:bg-violet-500/32 text-violet-100 shadow-[0_0_18px_-6px_rgba(168,85,247,0.6)]"
                          : "border border-cyan-400/50 bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-100 shadow-[0_0_18px_-6px_rgba(34,211,238,0.55)]"
                    }`}
                  >
                    {pill.label}
                  </Link>
                ))}
                {offersLive && (
                  <button
                    type="button"
                    onClick={() => setChristmasModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/55 bg-amber-400/18 hover:bg-amber-400/30 px-3.5 py-2 text-xs font-extrabold text-amber-200 shadow-[0_0_18px_-6px_rgba(251,191,36,0.6)] transition cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    <span>Special Offers Live</span>
                  </button>
                )}
              </div>

              {/* Live Instant Item-Code / Product Search Bar with Neon Aura */}
              <div className="relative max-w-lg pt-0.5">
                <form
                  onSubmit={handleHeroSearch}
                  className="flex items-center rounded-2xl bg-white p-1.5 shadow-[0_12px_36px_-8px_rgba(168,85,247,0.45)] ring-2 ring-violet-400/40 focus-within:ring-cyan-400/80 transition"
                >
                  <Search className="ml-3 h-4 w-4 text-violet-600 shrink-0" />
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
                    className="shrink-0 rounded-xl bg-gradient-to-r from-[#ff2e54] via-[#d91a1a] to-[#a855f7] hover:brightness-110 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md transition cursor-pointer"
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
                <span>Negombo Showroom</span>
                <span className="text-slate-600">·</span>
                <span>2-year warranty</span>
                <span className="text-slate-600">·</span>
                <span>Island-wide delivery</span>
              </div>
            </div>

            {/* RIGHT COLUMN: Mobile/Tablet Portrait Embedded Video + Desktop/Landscape Floating Video Controls & Spotlight */}
            <div className="desk:col-span-6 flex flex-col justify-between desk:h-full desk:min-h-[420px]">
              {/* Mobile & Tablet Portrait Video Pane */}
              <div className="desk:hidden relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#080b10] shadow-2xl">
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

              {/* Desktop & Tablet Landscape Top-Right Live/Pause Control */}
              <div className="hidden desk:flex justify-end">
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

              {/* Modern Dark Frosted HUD Spotlight Widget (Blended Natively Into Video) */}
              {currentSpotlight && (
                <div className="mt-3 desk:mt-auto desk:ml-auto w-full desk:max-w-[430px]">
                  <div className="relative overflow-hidden rounded-xl border border-white/15 bg-[#090d14]/80 backdrop-blur-xl shadow-[0_18px_45px_rgba(0,0,0,0.65)] ring-1 ring-white/5">
                    {/* Subtle Left Brand Crimson Accent Bar */}
                    <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#d4181f] via-[#ff4d54] to-amber-400" />

                    <div className="flex items-center justify-between gap-3 pl-3.5 pr-3 py-2.5">
                      <Link
                        href={`/shop/${currentSpotlight.slug}`}
                        className="flex items-center gap-3 min-w-0 flex-1 group"
                      >
                        <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-lg bg-white p-1.5 shadow-md ring-1 ring-white/20">
                          <img
                            src={currentSpotlight.images[0]}
                            alt={currentSpotlight.name}
                            className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded bg-[#d4181f]/90 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
                              <span className="h-1 w-1 rounded-full bg-white animate-pulse" />
                              {currentSpotlight.badge || "Featured"}
                            </span>
                            {currentSpotlight.itemCode && (
                              <span className="font-mono text-[10px] font-bold text-slate-400">
                                #{currentSpotlight.itemCode}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 font-display text-xs sm:text-[13px] font-bold text-white truncate group-hover:text-red-300 transition">
                            {currentSpotlight.name}
                          </div>
                          <div className="mt-0.5 flex items-baseline gap-2">
                            {currentSpotlight.priceOnRequest ? (
                              <span className="inline-flex items-center gap-1 rounded bg-amber-400/20 border border-amber-300/40 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-200">
                                Price on Request
                              </span>
                            ) : (
                              <>
                                <span className="font-mono text-xs sm:text-sm font-extrabold text-emerald-400">
                                  {formatLKR(currentSpotlight.priceLKR)}
                                </span>
                                {currentSpotlight.compareAtLKR &&
                                  currentSpotlight.compareAtLKR > currentSpotlight.priceLKR && (
                                    <span className="font-mono text-[10px] text-slate-400 line-through">
                                      {formatLKR(currentSpotlight.compareAtLKR)}
                                    </span>
                                  )}
                              </>
                            )}
                          </div>
                        </div>
                      </Link>

                      <Link
                        href={`/shop/${currentSpotlight.slug}`}
                        className="inline-flex items-center gap-1 shrink-0 rounded-lg bg-white/10 hover:bg-[#d4181f] border border-white/15 hover:border-[#d4181f] px-3 py-2 text-[11px] font-bold text-white transition"
                        aria-label="View spotlight product"
                      >
                        <span>View</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {/* Sleek Interactive Segmented HUD Progress Strip */}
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
                                active
                                  ? "bg-[#d4181f]"
                                  : "bg-white/20 hover:bg-white/40"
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

          {/* Subtle Animated Downward Scroll Cue (Tells visitors there is more below; fades once scrolled) */}
          <div
            className={`hidden sm:flex justify-center pb-3 transition-all duration-300 ${
              hasScrolledHero ? "opacity-0 pointer-events-none translate-y-2" : "opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                const target = document.getElementById("home-picked-section");
                if (target) target.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-3.5 py-1 text-[11px] font-bold text-slate-200 backdrop-blur-md transition cursor-pointer"
            >
              <span>Scroll down to explore</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#ff7a82] animate-bounce" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. SEAMLESS ENLARGED SCROLLING ELECTRONICS BRANDS MARQUEE */}
      <BrandMarquee brands={siteContent.brandMarquee} />

      {/* 3. VIBRANT MULTI-COLOUR NEON BENTO CAPABILITY STRIP */}
      <section className="relative overflow-hidden border-b border-violet-500/20 bg-[#070913] py-6 sm:py-8 text-white">
        <NeonRibbonBackdrop variant="cyber" particles={false} />

        <div className="relative z-10 w-full max-w-[1800px] mx-auto grid grid-cols-2 desk:grid-cols-4 gap-2.5 sm:gap-4 px-3 sm:px-5 lg:px-8">
          {[
            {
              index: "01",
              icon: Cpu,
              eyebrow: "WIDE RANGE",
              title: "Wide Range of Products",
              desc: "Electronic & electrical spares, lighting, Arduino, robotics, laptops & AC units under one roof.",
              cta: "Explore Catalog",
              href: "/shop",
              external: false,
              rail: "from-[#ff2e54] via-[#ec4899] to-transparent",
              dot: "bg-[#ff2e54] shadow-[0_0_10px_#ff2e54]",
              iconBox:
                "bg-gradient-to-br from-rose-500/30 to-pink-600/20 border-rose-400/50 text-rose-300",
              hoverBorder:
                "hover:border-rose-400/80 hover:shadow-[0_18px_40px_-14px_rgba(255,46,84,0.55)]",
              glow: "rgba(255, 46, 84, 0.35)",
              eyebrowColor: "text-rose-300",
              cardTint: "from-[#251120] via-[#131224] to-[#0a0c18]",
            },
            {
              index: "02",
              icon: ShieldCheck,
              eyebrow: "BEST VALUE",
              title: "Quality at Competitive Prices",
              desc: "Genuine, tested products at competitive prices with official quotes & island-wide delivery.",
              cta: "Request Quote",
              href: "/shop",
              external: false,
              rail: "from-[#a855f7] via-[#c084fc] to-transparent",
              dot: "bg-violet-400 shadow-[0_0_10px_#c084fc]",
              iconBox:
                "bg-gradient-to-br from-violet-500/30 to-purple-600/20 border-violet-400/50 text-violet-300",
              hoverBorder:
                "hover:border-violet-400/80 hover:shadow-[0_18px_40px_-14px_rgba(168,85,247,0.55)]",
              glow: "rgba(168, 85, 247, 0.35)",
              eyebrowColor: "text-violet-300",
              cardTint: "from-[#1d1330] via-[#131224] to-[#0a0c18]",
            },
            {
              index: "03",
              icon: MessageCircle,
              eyebrow: "WHATSAPP DESK",
              title: "Friendly Customer Service",
              desc: "Fast WhatsApp assistance & helpful counter advice at our Negombo showroom.",
              cta: "Chat on WhatsApp",
              href: buildWhatsAppUrl(
                siteContent.whatsappNumber,
                "Hello Hands Holding! I'd like friendly guidance on electronics / spare parts."
              ),
              external: true,
              rail: "from-[#10b981] via-[#34d399] to-transparent",
              dot: "bg-emerald-400 shadow-[0_0_10px_#34d399]",
              iconBox:
                "bg-gradient-to-br from-emerald-500/30 to-teal-600/20 border-emerald-400/50 text-emerald-300",
              hoverBorder:
                "hover:border-emerald-400/80 hover:shadow-[0_18px_40px_-14px_rgba(16,185,129,0.5)]",
              glow: "rgba(16, 185, 129, 0.32)",
              eyebrowColor: "text-emerald-300",
              cardTint: "from-[#0e2422] via-[#101824] to-[#0a0c18]",
            },
            {
              index: "04",
              icon: Wind,
              eyebrow: "PRO & HOBBYIST",
              title: "Reliable Pro & DIY Solutions",
              desc: "Trusted by engineers, makers & hobbyists — plus AC & Lift servicing on Hotline 072 204 2204.",
              cta: "AC & Lift Services",
              href: "/services",
              external: false,
              rail: "from-[#06b6d4] via-[#22d3ee] to-transparent",
              dot: "bg-cyan-400 shadow-[0_0_10px_#22d3ee]",
              iconBox:
                "bg-gradient-to-br from-cyan-500/30 to-sky-600/20 border-cyan-400/50 text-cyan-300",
              hoverBorder:
                "hover:border-cyan-400/80 hover:shadow-[0_18px_40px_-14px_rgba(6,182,212,0.52)]",
              glow: "rgba(6, 182, 212, 0.35)",
              eyebrowColor: "text-cyan-300",
              cardTint: "from-[#0d2233] via-[#101729] to-[#0a0c18]",
            },
          ].map((feat, idx) => {
            const cardInner = (
              <>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r ${feat.rail}`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full opacity-45 blur-2xl transition-opacity duration-300 group-hover:opacity-95"
                  style={{ background: feat.glow }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-2.5 font-mono text-lg sm:text-2xl font-black tracking-tighter text-white/[0.07] group-hover:text-white/[0.16] transition-colors select-none"
                >
                  {feat.index}
                </span>

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md transition-transform duration-300 group-hover:scale-110 ${feat.iconBox}`}
                  >
                    <feat.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-2 py-0.5 font-mono text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-wider ${feat.eyebrowColor}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${feat.dot}`} />
                    <span className="truncate max-w-[92px] sm:max-w-none">{feat.eyebrow}</span>
                  </span>
                </div>

                <div className="relative z-10 mt-3 sm:mt-3.5">
                  <h3 className="font-display text-[13px] sm:text-[15px] font-extrabold tracking-tight text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-[11px] sm:text-xs text-slate-300/85 leading-relaxed line-clamp-2">
                    {feat.desc}
                  </p>
                </div>

                <div className="relative z-10 mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10.5px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors">
                  <span>{feat.cta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </>
            );

            const cls = `group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-br ${feat.cardTint} p-3.5 sm:p-4.5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 ${feat.hoverBorder}`;

            return (
              <ScrollReveal key={feat.title} variant="zoom" delay={idx * 70} className="h-full">
                {feat.external ? (
                  <a
                    href={feat.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cls}
                  >
                    {cardInner}
                  </a>
                ) : (
                  <Link href={feat.href} className={cls}>
                    {cardInner}
                  </Link>
                )}
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* 4. "PICKED FOR YOU" — AUTO-SCROLLING SHOWCASE WITH DYNAMIC COLORED ADMIN BADGE FILTER TOGGLES */}
      <section
        id="home-picked-section"
        className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-9 sm:py-12"
      >
        <div className="flex flex-col gap-4 mb-5 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0a0e16] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                <Sparkles className="h-3 w-3 text-amber-400" />
                <span>Picked For You</span>
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
                Top Electronics, Robotics, Lighting &amp; Tools
              </h2>
            </div>

            {/* Carousel Controls: Auto-Scroll Play/Pause + Prev/Next (Visible on ALL Screens) */}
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

          {/* Colored Toggle Filter Bar — With Smart Left/Right Scroll Arrows */}
          <HorizontalScrollArea
            theme="light"
            showSwipeHint
            ariaLabel="Product badge filters"
            trackClassName="flex items-center gap-1.5 sm:gap-2 pb-1"
          >
            {/* Default Featured Toggle */}
            <button
              type="button"
              onClick={() => setProductFilter("featured")}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                effectiveProductFilter === "featured"
                  ? "border-[#0a0e16] bg-[#0a0e16] text-white shadow-md shadow-slate-900/25"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-500 hover:text-[#0a0e16]"
              }`}
            >
              <Sparkles
                className={`h-3 w-3 ${
                  effectiveProductFilter === "featured" ? "text-amber-400" : "text-slate-500"
                }`}
              />
              <span>All Featured</span>
            </button>

            {/* Live Special Offers Toggle (Only when Offer Campaign is active) */}
            {offersLive && offerProducts.length > 0 && (
              <button
                type="button"
                onClick={() => setProductFilter("offers")}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                  effectiveProductFilter === "offers"
                    ? "border-[#e8c56b] bg-gradient-to-r from-[#0c3b2e] to-[#15803d] text-white shadow-md shadow-emerald-900/30"
                    : "border-emerald-300 bg-emerald-50/90 text-emerald-900 hover:border-emerald-500"
                }`}
              >
                <Gift className="h-3 w-3 text-amber-400" />
                <span>Special Offers</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-extrabold ${
                    effectiveProductFilter === "offers"
                      ? "bg-white/20 text-[#f8df9b]"
                      : "bg-emerald-200/80 text-emerald-950"
                  }`}
                >
                  {offerProducts.length}
                </span>
              </button>
            )}

            {/* Dynamic Colored Toggle Buttons Imported Directly From Admin Product Design Badges */}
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
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-all duration-200 cursor-pointer active:scale-95 ${
                    isSelected ? toneStyle.active : toneStyle.inactive
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 transition-transform ${
                      isSelected ? "bg-white scale-110 shadow-[0_0_6px_#fff]" : toneStyle.dot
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

        {/* Auto-Scrolling Seamless Horizontal Track (Hover/Touch Pauses Instantly) */}
        {displayedProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-10 text-center space-y-2.5">
            <p className="font-display text-sm sm:text-base font-extrabold text-[#0a0e16]">
              No products currently tagged &ldquo;{effectiveProductFilter.replace(/^badge:/, "")}&rdquo;
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Items tagged with this Product Design Badge in your Admin catalog will appear here
              automatically.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setProductFilter("featured")}
                className="rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                Show All Featured
              </button>
              <Link
                href="/shop"
                className="rounded-xl border border-slate-300 bg-white hover:border-[#0a0e16] px-4 py-2 text-xs font-bold text-[#0a0e16] transition"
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
            onTouchEnd={() => setTimeout(() => setCarouselHovered(false), 3000)}
          >
            {/* Floating Edge Arrows + Subtle Edge Fades */}
            <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#f3f4f6] to-transparent" />
            <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#f3f4f6] to-transparent" />
            <button
              type="button"
              onClick={() => stepPickedCarousel(-1)}
              aria-label="Previous featured products"
              className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white/95 hover:bg-[#0a0e16] hover:text-white text-slate-800 shadow-lg backdrop-blur-md transition opacity-80 group-hover/picked:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => stepPickedCarousel(1)}
              aria-label="Next featured products"
              className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white/95 hover:bg-[#d4181f] hover:border-[#d4181f] hover:text-white text-slate-800 shadow-lg backdrop-blur-md transition opacity-80 group-hover/picked:opacity-100 cursor-pointer"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>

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
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Hover or swipe any card to pause • Colored filters sync live with Product Design Badges
          </span>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0a0e16] via-[#4c1d95] to-[#d91a1a] hover:brightness-110 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition"
          >
            <span>Browse Complete Shop ({activeProducts.length} Products)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4B. NEON CYBER NUMBERED "01 — 05" BEST SELLERS SPOTLIGHT (Inspired by Future Tech UI) */}
      {activeProducts.length >= 5 && (
        <section className="relative overflow-hidden bg-techno-dark border-y border-violet-500/25 py-10 sm:py-13 text-white">
          <NeonRibbonBackdrop variant="cyber" particles={true} />
          <WatermarkDisplay
            text="BEST SELLERS"
            tone="dark"
            className="absolute -top-3 right-6 text-[clamp(3.2rem,10vw,8rem)]"
          />

          <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
            <ScrollReveal variant="up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/20 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-violet-200">
                    <Sparkles className="h-3 w-3 text-cyan-300" />
                    <span>Top 05 Most Requested</span>
                  </span>
                  <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-white">
                    Trending Hardware <span className="hh-neon-text">Spotlight</span>
                  </h2>
                </div>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/45 bg-cyan-500/15 hover:bg-cyan-500/30 px-4 py-2 text-xs font-extrabold text-cyan-100 transition self-start sm:self-auto"
                >
                  <span>Explore All Stock</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {activeProducts.slice(0, 5).map((prod, idx) => {
                const neonAccents = [
                  {
                    ring: "border-rose-500/45 hover:border-rose-400 hover:shadow-[0_18px_40px_-10px_rgba(255,46,84,0.65)]",
                    num: "from-rose-400 to-pink-500",
                    btn: "bg-gradient-to-r from-[#ff2e54] to-[#e11d48]",
                  },
                  {
                    ring: "border-violet-500/45 hover:border-violet-400 hover:shadow-[0_18px_40px_-10px_rgba(168,85,247,0.65)]",
                    num: "from-violet-400 to-fuchsia-400",
                    btn: "bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]",
                  },
                  {
                    ring: "border-cyan-500/45 hover:border-cyan-400 hover:shadow-[0_18px_40px_-10px_rgba(6,182,212,0.65)]",
                    num: "from-cyan-300 to-sky-400",
                    btn: "bg-gradient-to-r from-[#06b6d4] to-[#2563eb]",
                  },
                  {
                    ring: "border-amber-500/45 hover:border-amber-400 hover:shadow-[0_18px_40px_-10px_rgba(245,158,11,0.6)]",
                    num: "from-amber-300 to-orange-400",
                    btn: "bg-gradient-to-r from-[#f59e0b] to-[#ea580c]",
                  },
                  {
                    ring: "border-emerald-500/45 hover:border-emerald-400 hover:shadow-[0_18px_40px_-10px_rgba(16,185,129,0.6)]",
                    num: "from-emerald-300 to-teal-400",
                    btn: "bg-gradient-to-r from-[#10b981] to-[#0d9488]",
                  },
                ];
                const tone = neonAccents[idx % neonAccents.length];

                return (
                  <ScrollReveal
                    key={prod.id}
                    variant="zoom"
                    delay={idx * 75}
                    className={idx === 4 ? "col-span-2 sm:col-span-1" : ""}
                  >
                    <Link
                      href={`/shop/${prod.slug}`}
                      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-[#0e1222]/85 p-3.5 sm:p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 ${tone.ring}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`font-mono text-2xl sm:text-3xl font-black bg-gradient-to-r ${tone.num} bg-clip-text text-transparent leading-none`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {prod.itemCode && (
                          <span className="rounded-md border border-white/15 bg-white/8 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                            #{prod.itemCode}
                          </span>
                        )}
                      </div>

                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white p-2.5 mb-3 shadow-inner">
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          loading="lazy"
                          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-112"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                          {prod.brand}
                        </div>
                        <h3 className="font-display text-xs sm:text-sm font-extrabold text-white line-clamp-2 group-hover:text-cyan-200 transition">
                          {prod.name}
                        </h3>
                        <div className="pt-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-extrabold text-amber-300 truncate">
                            {prod.priceOnRequest ? "Price on Request" : formatLKR(prod.priceLKR)}
                          </span>
                          <span
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white shadow-md transition-transform group-hover:scale-110 ${tone.btn}`}
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. ADMIN-CONTROLLED MULTI-COLOR NEON BENTO DEPARTMENTS WITH MOBILE-ANIMATED & HOVER DRAWER */}
      <section className="relative overflow-hidden bg-techno-stripes-light border-b border-indigo-200/70 py-10 sm:py-14">
        <NeonRibbonBackdrop variant="light" particles={false} />
        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-red-100/90 border border-red-200 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4141b]">
                Shop by Department
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
                Retail &amp; Wholesale Departments
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                Hover on desktop or tap <span className="font-semibold text-[#0a0e16]">Details</span>{" "}
                on mobile to inspect inside, or click straight into the catalog.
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

          {/* Multi-Color Gradient Bento Grid + Nested Mini Product Cards + Responsive Hover & Tap Slide Drawer */}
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
                  className={`${spanClass} ${theme.cardBg} ${theme.borderClass} group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3.5 sm:p-5 text-white transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99] cursor-pointer min-h-[220px] sm:min-h-[255px]`}
                >
                  {/* Top Luminous Gradient Rail */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r ${theme.topAccentBar}`}
                  />

                  {/* Subtle Architectural Grid & Corner Ambient Glow */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-3xl opacity-55 transition-all duration-500 group-hover:opacity-95 group-hover:scale-125"
                    style={{ background: theme.orbColor }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.08]"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.65) 1px, transparent 0)",
                      backgroundSize: "18px 18px",
                    }}
                  />

                  {/* Top Row: Vibrant Tag Pill + SKU Count + Mobile Info Toggle */}
                  <div className="relative z-10 flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider truncate ${theme.badgeClass}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white/90 shrink-0" />
                      <span className="truncate">{dept.shortTag}</span>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] sm:text-[10.5px] font-bold ${theme.skuBadgeClass}`}
                      >
                        {count} SKUs
                      </span>
                      {/* Mobile / Touch Tap-to-Reveal Details Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMobileDrawerDeptId((cur) => (cur === dept.id ? null : dept.id));
                        }}
                        aria-label={isMobileDrawerOpen ? "Close department details" : `View ${dept.title} details`}
                        className="lg:hidden flex h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white hover:bg-white/20 transition cursor-pointer"
                      >
                        {isMobileDrawerOpen ? (
                          <X className="h-3 w-3" />
                        ) : (
                          <Info className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Department Heading */}
                  <div className="relative z-10 mt-2.5">
                    <h3 className="font-display text-sm sm:text-lg font-extrabold leading-snug text-white tracking-tight flex items-center justify-between gap-2">
                      <span className="line-clamp-2 sm:line-clamp-1">{dept.title}</span>
                      <ArrowUpRight className="hidden sm:block h-4 w-4 shrink-0 text-white/55 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                    </h3>
                    {isWide && (
                      <p className="mt-1 hidden sm:line-clamp-1 text-xs text-white/72">
                        {dept.description}
                      </p>
                    )}
                  </div>

                  {/* Nested Crisp White-Staged Mini Product Preview Cards INSIDE the Bento Card */}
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
                          className={`group/mini flex flex-col items-center rounded-xl bg-white/96 p-1.5 sm:p-2 border border-white/80 shadow-sm transition-all duration-200 hover:-translate-y-0.5 ${theme.miniHoverBorder}`}
                        >
                          <div className="h-11 w-full sm:h-14 flex items-center justify-center overflow-hidden">
                            <img
                              src={mini.images[0]}
                              alt={mini.name}
                              loading="lazy"
                              className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover/mini:scale-105"
                            />
                          </div>
                          <div className="mt-1 w-full text-center">
                            <div className="text-[9px] sm:text-[10px] font-bold text-[#0e1116] truncate">
                              {mini.name.split(" ").slice(0, 2).join(" ")}
                            </div>
                            <div className="font-mono text-[9px] sm:text-[10px] font-extrabold text-[#d4181f]">
                              {mini.priceOnRequest ? "Price on Request" : formatLKR(mini.priceLKR)}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* IN-CARD GLASSMORPHIC DARK SLIDE-UP EXPLANATION DRAWER (Hover on Desktop + Tap Toggle on Mobile) */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between bg-[#080c14]/95 backdrop-blur-xl border-t border-white/20 px-3.5 sm:px-4 py-3.5 sm:py-4 text-white shadow-[0_-14px_34px_rgba(0,0,0,0.6)] transition-all duration-300 ease-out ${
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
                      <p className="text-[10.5px] sm:text-[11px] text-slate-300 leading-relaxed line-clamp-3">
                        {dept.description}
                      </p>

                      {/* Clickable Sub-Category Quick Chips (if linked parent category has children) */}
                      {childCats.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {childCats.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/shop?category=${encodeURIComponent(sub.slug)}`}
                              onClick={(e) => e.stopPropagation()}
                              className="rounded-md border border-white/15 bg-white/8 hover:bg-white/20 px-2 py-0.5 text-[9.5px] font-bold text-slate-200 transition"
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
                        className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[10.5px] sm:text-[11px] font-extrabold shadow-sm transition ${theme.ctaClass}`}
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

      {/* 6. SPECIAL OFFERS SPOTLIGHT (Brand Crimson-Garnet-Carbon Palette) */}
      {offersLive && (
        <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-8 sm:py-11">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[#D91A1A]/55 bg-[#212224] text-white shadow-2xl">
            <img
              src={christmasPopup.bannerImage || CLOUDINARY_OFFER_FALLBACK}
              alt={christmasPopup.title || "Special Seasonal Offers"}
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0E]/95 via-[#462022]/85 to-[#212224]/78" />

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
                          {prod.priceOnRequest ? (
                            <span className="rounded bg-amber-400/20 border border-amber-300/40 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-[#f8df9b]">
                              Price on Request
                            </span>
                          ) : (
                            <>
                              <span className="font-mono text-sm font-extrabold text-[#f8df9b]">
                                {formatLKR(prod.priceLKR)}
                              </span>
                              {prod.compareAtLKR && prod.compareAtLKR > prod.priceLKR && (
                                <span className="font-mono text-[11px] text-white/50 line-through">
                                  {formatLKR(prod.compareAtLKR)}
                                </span>
                              )}
                            </>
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

      {/* 7. INSIDE HANDS HOLDING SHOWROOM STORY (Editorial Watermark + Curved Zoom Frames) */}
      <section className="relative w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-9 sm:py-12">
        <ScrollReveal variant="zoom">
          <div className="techno-card relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center rounded-3xl p-5 sm:p-9">
            <WatermarkDisplay
              text="PRECISION"
              tone="light"
              className="absolute -top-3 right-6 text-[clamp(3.2rem,9vw,7.5rem)]"
            />
            <div className="relative z-10 lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500/15 via-violet-500/15 to-cyan-500/15 border border-violet-300/60 px-3.5 py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#6d28d9]">
                <Store className="h-3.5 w-3.5 text-[#d91a1a]" />
                <span>Inside Hands Holding Showroom</span>
              </span>
              <h2 className="font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16] leading-tight">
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
                    iconCls: "bg-rose-100 text-rose-600 border-rose-200",
                    hoverCls: "hover:border-rose-400 hover:shadow-rose-100",
                  },
                  {
                    icon: Zap,
                    title: "Electrical Spare Parts",
                    desc: "Electrical components, switches, cables and accessories.",
                    href: "/shop?category=electrical-equipment",
                    iconCls: "bg-amber-100 text-amber-600 border-amber-200",
                    hoverCls: "hover:border-amber-400 hover:shadow-amber-100",
                  },
                  {
                    icon: Lightbulb,
                    title: "Lighting Accessories",
                    desc: "LED lights, lighting components and lighting solutions.",
                    href: "/shop?category=lighting-accessories",
                    iconCls: "bg-cyan-100 text-cyan-600 border-cyan-200",
                    hoverCls: "hover:border-cyan-400 hover:shadow-cyan-100",
                  },
                  {
                    icon: Wrench,
                    title: "Robotics & Arduino",
                    desc: "Arduino boards, sensors, modules, robotics kits and DIY components.",
                    href: "/shop?category=arduino-robotic-parts",
                    iconCls: "bg-emerald-100 text-emerald-600 border-emerald-200",
                    hoverCls: "hover:border-emerald-400 hover:shadow-emerald-100",
                  },
                  {
                    icon: Laptop,
                    title: "Laptops & Computer Accessories",
                    desc: "Laptops, computer parts, peripherals and accessories.",
                    href: "/shop?category=laptops-accessories",
                    iconCls: "bg-violet-100 text-violet-600 border-violet-200",
                    hoverCls: "hover:border-violet-400 hover:shadow-violet-100",
                  },
                ].map((item, idx) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`group rounded-2xl border border-slate-200/90 bg-white/90 p-3 sm:p-3.5 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all ${item.hoverCls} ${
                      idx === 4 ? "sm:col-span-2" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 ${item.iconCls}`}
                      >
                        <item.icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-display text-xs sm:text-sm font-bold text-[#0a0e16] group-hover:text-violet-700 transition">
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

              <div className="rounded-xl border border-violet-200 bg-gradient-to-r from-rose-50 via-violet-50 to-cyan-50 px-3.5 py-2.5 text-xs font-extrabold text-[#0a0e16]">
                {siteContent.pageCopy?.homeClosingLine ||
                  "HANDS HOLDING — Everything You Need, All in One Place!"}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0a0e16]">
                  <MapPin className="h-4 w-4 text-[#d4181f] shrink-0" />
                  {siteContent.address}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#0a0e16]">
                  <Phone className="h-4 w-4 text-violet-600 shrink-0" />
                  Hotline: {siteContent.servicePhone || "072 204 2204"} · Contact:{" "}
                  {siteContent.secondaryPhone}
                </span>
              </div>
            </div>

            <div className="relative z-10 lg:col-span-6 space-y-3 sm:space-y-4">
              <div className="group overflow-hidden rounded-[26px] border-2 border-violet-300/60 bg-slate-950 shadow-xl hover:border-cyan-400 transition">
                <img
                  src={CLOUDINARY_FLAGSHIP_BANNER}
                  alt="Hands Holding Electronics & Robotics Official Banner"
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="group overflow-hidden rounded-[22px] border-2 border-rose-200/80 bg-slate-100 shadow-md hover:border-rose-400 transition">
                  <img
                    src={CLOUDINARY_NEW_ARRIVALS_BANNER}
                    alt="Latest Electrical & Electronic Spare Parts"
                    loading="lazy"
                    className="h-36 sm:h-48 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                </div>
                <div className="group overflow-hidden rounded-[22px] border-2 border-cyan-200/80 bg-slate-100 shadow-md hover:border-cyan-400 transition">
                  <img
                    src={CLOUDINARY_AC_SERVICE}
                    alt="Hands Holding Certified AC Service & Repair"
                    loading="lazy"
                    className="h-36 sm:h-48 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 8. FULL-WIDTH NEON CYBER-BLUE AC SERVICING & LIFT SUPPORT SPOTLIGHT */}
      <section className="relative overflow-hidden bg-techno-dark border-y border-cyan-400/35 text-white py-12 sm:py-16">
        <NeonRibbonBackdrop variant="ocean" particles={true} />
        <WatermarkDisplay
          text="SERVICES"
          tone="dark"
          className="absolute -bottom-4 left-4 text-[clamp(3.6rem,11vw,9rem)]"
        />
        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/45 bg-sky-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-sky-300">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Hotline WA: 072 204 2204</span>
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
          <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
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
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-9 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 sm:mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-red-100/90 border border-red-200 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4141b]">
              Visual Showcase
            </span>
            <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
              Products, Arrivals &amp; Engineering Gallery
            </h2>
          </div>
          <HorizontalScrollArea
            theme="light"
            ariaLabel="Gallery categories"
            className="max-w-full md:max-w-[540px]"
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
          </HorizontalScrollArea>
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

      {/* 11. FINAL NEON AURORA DELIVERY & WHATSAPP CTA BAND */}
      <section className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 pb-4">
        <ScrollReveal variant="zoom">
          <div className="bg-techno-dark relative overflow-hidden rounded-3xl border-2 border-violet-400/50 p-6 sm:p-11 text-white shadow-[0_24px_64px_-16px_rgba(139,92,246,0.45)]">
            <NeonRibbonBackdrop variant="crimson" particles={true} />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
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
                <span>Order on WhatsApp</span>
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
        </ScrollReveal>
      </section>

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
