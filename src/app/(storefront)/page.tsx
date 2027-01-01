"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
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

const SPOTLIGHT_CUTOUT_MAP: Record<string, string> = {
  "01209":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798830160/hands-holding/images/spotlight-cutouts/spotlight-arduino-uno-cutout.webp",
  "01404":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798830188/hands-holding/images/spotlight-cutouts/spotlight-esp32-s3-cutout.webp",
  "WL-8000":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798830211/hands-holding/images/spotlight-cutouts/spotlight-spot-welder-cutout.webp",
  "01208":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798830250/hands-holding/images/spotlight-cutouts/spotlight-l298n-driver-cutout.webp",
  "01257":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798830280/hands-holding/images/spotlight-cutouts/spotlight-rfid-rc522-cutout.webp",
};

// Large studio collection visuals blended smoothly into each Department Bento Card
const DEPT_COLLECTION_BACKDROPS: Record<string, string> = {
  "arduino-boards":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795633/hands-holding/images/categories/cat-electronics-spares-collage.webp",
  "sensors-modules":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530848/hands-holding/seed/products/catalog/01257-rfid-rc522.webp",
  "displays-audio":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795647/hands-holding/images/categories/cat-laptops-accessories-collage.webp",
  "soldering-welding-tools":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795641/hands-holding/images/categories/cat-electrical-equipment-collage.webp",
  "motors-wheels":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530838/hands-holding/seed/products/catalog/01208-l298n-motor-driver.webp",
  "solar-pumps":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795637/hands-holding/images/categories/cat-lighting-accessories-collage.webp",
  "led-solar-lighting":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795637/hands-holding/images/categories/cat-lighting-accessories-collage.webp",
  "air-conditioning-fans":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795643/hands-holding/images/categories/cat-air-conditioner-units-collage.webp",
};

// High-contrast vibrant metallic-gradient styles for Admin Product Design Badge filter toggles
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
      "border-[#ff4757]/80 bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_18px_-4px_rgba(225,29,46,0.55)]",
    inactive:
      "border-slate-400/60 bg-[#eef2f8] text-slate-800 hover:border-[#E11D2E] hover:bg-white hover:text-[#B41C1C]",
    dot: "bg-[#E11D2E]",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-rose-100 text-[#B41C1C]",
  },
  obsidian: {
    active:
      "border-sky-400/70 bg-gradient-to-r from-[#1e293b] via-[#0f172a] to-[#0284c7] text-white shadow-[0_6px_18px_-4px_rgba(2,132,199,0.45)]",
    inactive:
      "border-slate-400/60 bg-[#eef2f8] text-slate-800 hover:border-sky-600 hover:bg-white hover:text-sky-800",
    dot: "bg-sky-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-slate-200 text-slate-800",
  },
  amber: {
    active:
      "border-amber-300/80 bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white shadow-[0_6px_18px_-4px_rgba(217,119,6,0.5)]",
    inactive:
      "border-slate-400/60 bg-[#eef2f8] text-slate-800 hover:border-amber-500 hover:bg-white",
    dot: "bg-amber-500",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-amber-100 text-amber-800",
  },
  indigo: {
    active:
      "border-sky-300/80 bg-gradient-to-r from-[#0284c7] to-[#2563eb] text-white shadow-[0_6px_18px_-4px_rgba(37,99,235,0.5)]",
    inactive:
      "border-slate-400/60 bg-[#eef2f8] text-slate-800 hover:border-sky-500 hover:bg-white",
    dot: "bg-sky-500",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-sky-100 text-sky-800",
  },
  emerald: {
    active:
      "border-emerald-300/80 bg-gradient-to-r from-[#059669] to-[#10b981] text-white shadow-[0_6px_18px_-4px_rgba(16,185,129,0.5)]",
    inactive:
      "border-slate-400/60 bg-[#eef2f8] text-slate-800 hover:border-emerald-600 hover:bg-white",
    dot: "bg-emerald-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-emerald-100 text-emerald-800",
  },
  violet: {
    active:
      "border-fuchsia-300/75 bg-gradient-to-r from-[#7c3aed] to-[#db2777] text-white shadow-[0_6px_18px_-4px_rgba(124,58,237,0.5)]",
    inactive:
      "border-slate-400/60 bg-[#eef2f8] text-slate-800 hover:border-violet-600 hover:bg-white",
    dot: "bg-violet-600",
    countActive: "bg-white/20 text-white",
    countInactive: "bg-violet-100 text-violet-800",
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
    addToCart,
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
  const [activeSpotlightPreview, setActiveSpotlightPreview] = useState<number>(0);
  const [spotlightPaused, setSpotlightPaused] = useState<boolean>(false);
  const [spotlightHovered, setSpotlightHovered] = useState<boolean>(false);
  const [activeShowroomPanel, setActiveShowroomPanel] = useState<number>(0);

  // Home Aligned Editorial Bento Gallery State
  const [galleryTab, setGalleryTab] = useState<string>("All");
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

  // Compact 2-row product grid slice (8 items on desktop = 2 crisp rows of 4!)
  const compactGridProducts = useMemo(
    () => displayedProducts.slice(0, 8),
    [displayedProducts]
  );

  // Admin-Controlled Asymmetric Multi-Color Bento Departments (Uneven Editorial Heights!)
  const bentoDepartments = useMemo(() => {
    const sourceCards =
      siteContent.homepageDepartments && siteContent.homepageDepartments.length > 0
        ? siteContent.homepageDepartments
        : INITIAL_HOMEPAGE_DEPARTMENTS;

    // Asymmetric 12-column editorial bento layout (tall flagship hero + varied widths & heights!)
    const asymmetricBentoLayout = [
      { spanClass: "col-span-2 lg:col-span-5 lg:row-span-2", heightClass: "min-h-[270px] sm:min-h-[300px] lg:min-h-[450px]", miniLimit: 3, isHero: true },
      { spanClass: "col-span-2 lg:col-span-4 lg:row-span-1", heightClass: "min-h-[210px] sm:min-h-[225px]", miniLimit: 3, isHero: false },
      { spanClass: "col-span-1 lg:col-span-3 lg:row-span-1", heightClass: "min-h-[210px] sm:min-h-[225px]", miniLimit: 2, isHero: false },
      { spanClass: "col-span-1 lg:col-span-3 lg:row-span-1", heightClass: "min-h-[210px] sm:min-h-[225px]", miniLimit: 2, isHero: false },
      { spanClass: "col-span-2 lg:col-span-4 lg:row-span-1", heightClass: "min-h-[210px] sm:min-h-[225px]", miniLimit: 3, isHero: false },
      { spanClass: "col-span-2 lg:col-span-5", heightClass: "min-h-[220px] sm:min-h-[245px]", miniLimit: 3, isHero: false },
      { spanClass: "col-span-1 lg:col-span-3", heightClass: "min-h-[220px] sm:min-h-[245px]", miniLimit: 2, isHero: false },
      { spanClass: "col-span-1 lg:col-span-4", heightClass: "min-h-[220px] sm:min-h-[245px]", miniLimit: 3, isHero: false },
    ];

    return [...sourceCards]
      .filter((d) => d.active !== false)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((dept, idx) => {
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
        const slot = asymmetricBentoLayout[idx % asymmetricBentoLayout.length];
        const isWide = slot.miniLimit === 3;
        const targetHref =
          (dept.redirectUrl || "").trim() ||
          (dept.categorySlug ? `/shop?category=${encodeURIComponent(dept.categorySlug)}` : "/shop");

        return {
          ...dept,
          theme,
          isWide,
          isHero: slot.isHero,
          spanClass: slot.spanClass,
          heightClass: slot.heightClass,
          count: catProducts.length,
          previewProducts: catProducts.slice(0, slot.miniLimit),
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

  // Curated 5-item Hardware Visual Spotlight (uses transparent WebP cutouts for flagship MCUs, Welder, Motor Driver & RFID)
  const hardwarePreviewItems = useMemo(() => {
    const preferredCodes = ["01209", "01404", "WL-8000", "01208", "01257"];
    const picked = preferredCodes
      .map((code) => activeProducts.find((p) => p.itemCode === code))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const remaining = activeProducts.filter((p) => !picked.some((x) => x.id === p.id));
    return [...picked, ...remaining].slice(0, 5);
  }, [activeProducts]);

  // Auto-cycle Trending Hardware Spotlight every 4.8s (pauses seamlessly on hover or manual pause)
  useEffect(() => {
    if (spotlightPaused || spotlightHovered || hardwarePreviewItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSpotlightPreview((prev) => (prev + 1) % hardwarePreviewItems.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [spotlightPaused, spotlightHovered, hardwarePreviewItems.length]);

  const safePreviewIdx =
    hardwarePreviewItems.length > 0 ? activeSpotlightPreview % hardwarePreviewItems.length : 0;
  const activePreviewHardware = hardwarePreviewItems[safePreviewIdx] ?? null;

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
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] via-[#D91A2A] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_28px_-6px_rgba(225,29,46,0.65)] transition active:scale-[0.98]"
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
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#059669] hover:from-[#22c55e] hover:to-[#10b981] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_8px_22px_-6px_rgba(22,163,74,0.55)] transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>

              {/* Dedicated Individual Service Redirects (AC · Elevators · Zee Computer Solutions) */}
              <div className="pt-1 space-y-1.5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">
                  Specialized Service Divisions
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/services?mode=computers"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#ff4d5a]/55 bg-gradient-to-r from-[#E11D2E]/25 via-[#8F1D1E]/35 to-[#1b0b0f]/80 hover:from-[#E11D2E] hover:to-[#9e121b] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition"
                  >
                    <Laptop className="h-3.5 w-3.5 text-rose-200 shrink-0" />
                    <span>Zee Computer Solutions</span>
                    <ArrowUpRight className="h-3 w-3 opacity-80" />
                  </Link>
                  <Link
                    href="/services?mode=ac"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/12 hover:bg-sky-500 hover:border-sky-400 px-3.5 py-2 text-xs font-extrabold text-sky-200 hover:text-[#041424] transition"
                  >
                    <Wind className="h-3.5 w-3.5 shrink-0" />
                    <span>AC &amp; Electrical</span>
                    <ArrowUpRight className="h-3 w-3 opacity-80" />
                  </Link>
                  <Link
                    href="/services?mode=elevators"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-gradient-to-r from-[#15803d]/25 via-[#14532d]/35 to-[#92400e]/30 hover:from-[#15803d] hover:to-[#92400e] hover:border-amber-300/60 px-3.5 py-2 text-xs font-extrabold text-emerald-100 hover:text-white transition"
                  >
                    <Building2 className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    <span>Elevator &amp; Lift</span>
                    <ArrowUpRight className="h-3 w-3 opacity-80" />
                  </Link>
                </div>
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
                        className="inline-flex items-center gap-1 shrink-0 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#E11D2E] hover:to-[#B01220] px-3 py-2 text-[11px] font-extrabold text-white shadow-md transition"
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
      {/* 3. TONE: COOL METALLIC SILVER-SLATE — ASYMMETRIC EDITORIAL MANIFESTO     */}
      {/*    Replaces stark white with anodized slate + dark-titanium active row   */}
      {/* ======================================================================== */}
      <section
        id="home-why-section"
        className="cv-auto border-b border-slate-400/45 bg-[#dce3ee] text-[#0b0d12] py-12 sm:py-16 lg:py-20"
      >
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* LEFT 5 COLS: Editorial Anchor + Live Progress Line + Precision Tabular Specs */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#C81623]">
                  <span className="h-[2px] w-6 bg-gradient-to-r from-[#E11D2E] to-[#0ea5e9]" />
                  <span>The Hands Holding Standard</span>
                </div>
                <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0d1320] leading-[1.08]">
                  Engineered for makers, technicians &amp;{" "}
                  <span className="text-[#D91A1A]">everyday spaces.</span>
                </h2>
                <p className="text-xs sm:text-[15px] text-slate-700 leading-relaxed max-w-md">
                  No confusing middlemen or blind guesswork. One Negombo hub connecting genuine
                  electronics, robotics components, lighting, and certified AC &amp; lift engineers.
                </p>
              </div>

              {/* Minimal Active Pillar Progress Track */}
              <div className="space-y-2 max-w-xs">
                <div className="flex items-center justify-between font-mono text-[11px] font-bold text-slate-600">
                  <span>PILLAR {String(activePillar + 1).padStart(2, "0")} / 04</span>
                  <span className="text-[#C81623]">{editorialPillars[activePillar].tag}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {editorialPillars.map((p, idx) => (
                    <button
                      key={p.num}
                      type="button"
                      onClick={() => setActivePillar(idx)}
                      aria-label={`Select pillar ${p.num}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activePillar
                          ? "bg-gradient-to-r from-[#E11D2E] to-[#0ea5e9]"
                          : idx < activePillar
                            ? "bg-[#1a2335]"
                            : "bg-slate-400/50 hover:bg-slate-500/60"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Anodized Titanium Stat Band */}
              <div className="grid grid-cols-3 rounded-2xl border border-slate-600/35 bg-gradient-to-r from-[#182133] via-[#131a29] to-[#192336] px-4 py-4 gap-4 text-white shadow-lg">
                <div>
                  <div className="font-mono text-xl sm:text-2xl font-black text-white">
                    5,000+
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-sky-300/90">
                    Stocked SKUs
                  </div>
                </div>
                <div className="border-l border-white/12 pl-4">
                  <div className="font-mono text-xl sm:text-2xl font-black text-[#ff5a67]">
                    Negombo
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-300">
                    Deen Junction
                  </div>
                </div>
                <div className="border-l border-white/12 pl-4">
                  <div className="font-mono text-xl sm:text-2xl font-black text-emerald-400">
                    25
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-300">
                    SL Districts
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 7 COLS: Interactive Metallic Index with Dark-Titanium Spotlight Active Row */}
            <div className="lg:col-span-7 space-y-2.5">
              {editorialPillars.map((pillar, idx) => {
                const isActive = idx === activePillar;
                return (
                  <div
                    key={pillar.num}
                    onMouseEnter={() => setActivePillar(idx)}
                    onClick={() => setActivePillar(idx)}
                    className={`group relative overflow-hidden rounded-2xl border py-5 sm:py-6 pl-5 sm:pl-6 pr-4 transition-all duration-250 cursor-pointer ${
                      isActive
                        ? "border-[#ff3b47]/55 bg-gradient-to-r from-[#182133] via-[#131a29] to-[#172134] text-white shadow-[0_18px_36px_-14px_rgba(12,18,32,0.55)]"
                        : "border-slate-400/45 bg-[#eef2f8]/85 hover:bg-[#f4f7fc] hover:border-sky-500/50 text-[#0d1320]"
                    }`}
                  >
                    {/* Crisp Crimson-Cobalt Active Vertical Laser Marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-[4px] transition-all duration-300 ${
                        isActive
                          ? "bg-gradient-to-b from-[#FF2636] via-[#E11D2E] to-[#0ea5e9]"
                          : "bg-slate-300 group-hover:bg-[#E11D2E]/60"
                      }`}
                    />

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                      <div className="flex items-baseline gap-3.5 sm:gap-5 min-w-0">
                        <span
                          className={`font-mono text-sm sm:text-base font-black transition-colors shrink-0 ${
                            isActive ? "text-[#ff5a67]" : "text-slate-400 group-hover:text-[#D91A1A]"
                          }`}
                        >
                          {pillar.num}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] ${
                                isActive ? "text-sky-300" : "text-slate-500"
                              }`}
                            >
                              {pillar.tag}
                            </span>
                            <span className={isActive ? "text-slate-600" : "text-slate-400"}>·</span>
                            <span
                              className={`font-mono text-[10px] font-bold ${
                                isActive ? "text-amber-300" : "text-[#0d1320]"
                              }`}
                            >
                              {pillar.metric}
                            </span>
                          </div>
                          <h3
                            className={`mt-1 font-display text-base sm:text-xl font-extrabold tracking-tight transition-colors ${
                              isActive ? "text-white" : "text-[#0d1320] group-hover:text-[#C81623]"
                            }`}
                          >
                            {pillar.title}
                          </h3>
                          <p
                            className={`mt-2 text-xs sm:text-sm leading-relaxed max-w-2xl transition-colors ${
                              isActive ? "text-slate-300" : "text-slate-600"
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
                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                              isActive
                                ? "bg-gradient-to-r from-[#16a34a] to-[#059669] hover:from-[#22c55e] hover:to-[#10b981] text-white shadow-md"
                                : "border border-emerald-500/45 bg-emerald-600/10 text-emerald-800 hover:bg-[#16a34a] hover:border-[#16a34a] hover:text-white"
                            }`}
                          >
                            <span>{pillar.cta}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <Link
                            href={pillar.href}
                            onClick={(e) => e.stopPropagation()}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                              isActive
                                ? "bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] text-white shadow-[0_6px_18px_-4px_rgba(225,29,46,0.6)]"
                                : "border border-sky-600/35 bg-sky-600/10 text-sky-900 hover:bg-gradient-to-r hover:from-[#0284c7] hover:to-[#2563eb] hover:border-transparent hover:text-white"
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
      {/* 4. TONE: DEEP MIDNIGHT CARBON — AUTO-ANIMATED KINETIC HARDWARE SPOTLIGHT */}
      {/*    Live auto-cycling centerpiece with faded studio aura & progress dock  */}
      {/* ======================================================================== */}
      {hardwarePreviewItems.length >= 4 && activePreviewHardware && (() => {
        const spotlightPalettes = [
          {
            label: "Crimson Pulse",
            glow: "rgba(225, 29, 46, 0.34)",
            secondaryGlow: "rgba(251, 113, 133, 0.16)",
            topBar: "from-[#FF2A3C] via-[#ff7a85] to-[#8F1D1E]",
            pill: "border-[#ff4d5a]/50 bg-[#D91A1A]/20 text-rose-200",
            dot: "bg-[#ff3b47]",
            progress: "from-[#FF2A3C] to-[#ff858f]",
            ring: "border-rose-400/25",
          },
          {
            label: "Electric Cyan",
            glow: "rgba(14, 165, 233, 0.34)",
            secondaryGlow: "rgba(56, 189, 248, 0.16)",
            topBar: "from-[#0ea5e9] via-[#67e8f9] to-[#2563eb]",
            pill: "border-sky-400/50 bg-sky-500/20 text-sky-200",
            dot: "bg-sky-400",
            progress: "from-[#0ea5e9] to-[#67e8f9]",
            ring: "border-sky-400/25",
          },
          {
            label: "Emerald Volt",
            glow: "rgba(16, 185, 129, 0.32)",
            secondaryGlow: "rgba(52, 211, 153, 0.16)",
            topBar: "from-[#10b981] via-[#6ee7b7] to-[#047857]",
            pill: "border-emerald-400/50 bg-emerald-500/20 text-emerald-200",
            dot: "bg-emerald-400",
            progress: "from-[#10b981] to-[#6ee7b7]",
            ring: "border-emerald-400/25",
          },
          {
            label: "Solar Amber",
            glow: "rgba(245, 158, 11, 0.32)",
            secondaryGlow: "rgba(251, 191, 36, 0.16)",
            topBar: "from-[#f59e0b] via-[#fde68a] to-[#b45309]",
            pill: "border-amber-400/50 bg-amber-500/20 text-amber-200",
            dot: "bg-amber-400",
            progress: "from-[#f59e0b] to-[#fde68a]",
            ring: "border-amber-400/25",
          },
          {
            label: "Royal Indigo",
            glow: "rgba(99, 102, 241, 0.34)",
            secondaryGlow: "rgba(165, 180, 252, 0.16)",
            topBar: "from-[#6366f1] via-[#a5b4fc] to-[#4338ca]",
            pill: "border-indigo-400/50 bg-indigo-500/20 text-indigo-200",
            dot: "bg-indigo-400",
            progress: "from-[#6366f1] to-[#a5b4fc]",
            ring: "border-indigo-400/25",
          },
        ];
        const activePalette = spotlightPalettes[safePreviewIdx % spotlightPalettes.length];
        const isTimerPaused = spotlightPaused || spotlightHovered;

        return (
          <section
            onMouseEnter={() => setSpotlightHovered(true)}
            onMouseLeave={() => setSpotlightHovered(false)}
            className="cv-auto relative overflow-hidden bg-[#090d16] border-b border-slate-700/60 py-11 sm:py-15 text-white"
          >
            {/* Dynamic Per-Slide Ambient Backdrop Aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-all duration-700"
              style={{
                background: `radial-gradient(circle at 74% 46%, ${activePalette.glow}, transparent 48%), radial-gradient(circle at 18% 24%, ${activePalette.secondaryGlow}, transparent 45%)`,
              }}
            />

            <WatermarkDisplay
              text="SPOTLIGHT"
              tone="dark"
              className="absolute -top-3 right-6 text-[clamp(3.2rem,10vw,8rem)]"
            />

            <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
              {/* Top Control Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff3b47]/50 bg-[#D91A1A]/18 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#ff939b]">
                    <span className={`h-1.5 w-1.5 rounded-full ${activePalette.dot} animate-pulse`} />
                    <span>Live Hardware Visual Reel</span>
                  </span>
                  <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-white">
                    Trending Hardware <span className="text-[#ff4d58]">Spotlight</span>
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-300">
                    Auto-cycling showcase of our most-requested showroom hardware — hover to pause or pick any slot below.
                  </p>
                </div>

                {/* Live Playback Controls + Catalog Jump */}
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setSpotlightPaused((p) => !p)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-mono font-bold transition cursor-pointer ${
                      spotlightPaused
                        ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                        : "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                    }`}
                  >
                    {spotlightPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    <span>{spotlightPaused ? "Paused" : "Auto"}</span>
                  </button>
                  <div className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 p-0.5">
                    <button
                      type="button"
                      aria-label="Previous spotlight product"
                      onClick={() =>
                        setActiveSpotlightPreview(
                          (prev) => (prev - 1 + hardwarePreviewItems.length) % hardwarePreviewItems.length
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next spotlight product"
                      onClick={() =>
                        setActiveSpotlightPreview((prev) => (prev + 1) % hardwarePreviewItems.length)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#0ea5e9] hover:to-[#3b82f6] px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_18px_-4px_rgba(14,165,233,0.5)] transition"
                  >
                    <span>Full Catalog</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* MAIN KINETIC STAGE (Full-Width Architectural Stage with Faded Levitating Hardware) */}
              <div className="relative overflow-hidden rounded-3xl border border-white/14 bg-gradient-to-br from-[#141c2c]/95 via-[#0e1522]/95 to-[#090d16]/95 shadow-[0_28px_64px_-18px_rgba(0,0,0,0.85)]">
                {/* Animated Color-Synced Top Laser Bar */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r transition-all duration-500 ${activePalette.topBar}`}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8 p-5 sm:p-8 lg:p-10 min-h-[340px] sm:min-h-[400px]">
                  {/* LEFT 6 COLS: Keyframed Animated Telemetry & Direct Actions */}
                  <div
                    key={`copy-${activePreviewHardware.id}`}
                    className="lg:col-span-6 space-y-4 sm:space-y-5 hh-spotlight-enter order-2 lg:order-1"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10.5px] font-extrabold uppercase tracking-wider ${activePalette.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${activePalette.dot}`} />
                        <span>
                          {String(safePreviewIdx + 1).padStart(2, "0")} /{" "}
                          {String(hardwarePreviewItems.length).padStart(2, "0")}
                        </span>
                      </span>
                      <span className="rounded-lg bg-white/8 border border-white/15 px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase text-slate-200">
                        {activePreviewHardware.brand}
                      </span>
                      {activePreviewHardware.itemCode && (
                        <span className="rounded-lg bg-black/55 border border-white/15 px-2.5 py-1 font-mono text-[10.5px] font-bold text-slate-300">
                          #{activePreviewHardware.itemCode}
                        </span>
                      )}
                      {activePreviewHardware.badge && (
                        <span className="rounded-lg bg-gradient-to-r from-[#E11D2E] to-[#B01220] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                          {activePreviewHardware.badge}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-[1.12] tracking-tight">
                        {activePreviewHardware.name}
                      </h3>
                      <p className="mt-2.5 text-xs sm:text-sm lg:text-[15px] text-slate-300 leading-relaxed line-clamp-3 max-w-xl">
                        {activePreviewHardware.shortDescription}
                      </p>
                    </div>

                    {/* Readiness & Price Chips */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/12 px-3 py-1.5 font-mono text-xs font-extrabold text-amber-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        <span>
                          {activePreviewHardware.priceOnRequest
                            ? "PRICE ON REQUEST"
                            : formatLKR(activePreviewHardware.priceLKR)}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3 py-1.5 text-xs font-bold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Negombo Ready Stock</span>
                      </span>
                    </div>

                    {/* Interactive Action Row */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <Link
                        href={`/shop/${activePreviewHardware.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(225,29,46,0.65)] transition"
                      >
                        <span>Inspect Hardware</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => addToCart(activePreviewHardware.id, 1, true)}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white hover:text-[#0b0d12] px-4 py-3 text-xs sm:text-sm font-extrabold text-white backdrop-blur-md transition cursor-pointer"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        <span>Add to Cart</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          orderWaNum,
                          `Hello Hands Holding! I'd like to inquire about: ${activePreviewHardware.name}${
                            activePreviewHardware.itemCode
                              ? ` (Code #${activePreviewHardware.itemCode})`
                              : ""
                          }.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Inquire on WhatsApp"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 hover:bg-[#16a34a] text-emerald-300 hover:text-white transition"
                      >
                        <MessageCircle className="h-4.5 w-4.5" />
                      </a>
                    </div>
                  </div>

                  {/* RIGHT 6 COLS: Large Transparent Cutout Hardware Floating Over Colored Neon Glow */}
                  <div className="lg:col-span-6 relative flex items-center justify-center min-h-[280px] sm:min-h-[350px] lg:min-h-[380px] order-1 lg:order-2">
                    {/* Concentric Subtle Orbital Rings */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute h-[280px] w-[280px] sm:h-[360px] sm:w-[360px] rounded-full border ${activePalette.ring} transition-colors duration-700`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute h-[215px] w-[215px] sm:h-[275px] sm:w-[275px] rounded-full border border-dashed border-white/14"
                    />
                    {/* Rich Colored Backlight Glow (Zero White Box!) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute h-[290px] w-[290px] sm:h-[380px] sm:w-[380px] rounded-full blur-2xl transition-all duration-700"
                      style={{
                        background: `radial-gradient(circle at center, ${activePalette.glow} 0%, ${activePalette.secondaryGlow} 48%, transparent 74%)`,
                      }}
                    />
                    {/* Subtle Floor Contact Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-4 sm:bottom-6 h-7 w-48 sm:w-64 rounded-full bg-black/75 blur-xl"
                    />

                    <Link
                      key={`img-${activePreviewHardware.id}`}
                      href={`/shop/${activePreviewHardware.slug}`}
                      className="relative z-10 group/stage flex items-center justify-center p-2 hh-spotlight-img-enter"
                    >
                      <img
                        src={
                          (activePreviewHardware.itemCode &&
                            SPOTLIGHT_CUTOUT_MAP[activePreviewHardware.itemCode]) ||
                          activePreviewHardware.images[0]
                        }
                        alt={activePreviewHardware.name}
                        decoding="async"
                        className="max-h-[250px] sm:max-h-[320px] lg:max-h-[360px] max-w-[320px] sm:max-w-[420px] w-auto object-contain animate-float-slow transition-transform duration-500 group-hover/stage:scale-108 drop-shadow-[0_24px_34px_rgba(0,0,0,0.72)]"
                      />
                    </Link>

                    {/* Floating Frosted Spec Pill */}
                    <div className="pointer-events-none absolute bottom-1 right-1 sm:bottom-2 sm:right-2 z-20 rounded-xl border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-md">
                      <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                        Verified Showroom Unit
                      </div>
                      <div className="font-mono text-[11px] font-extrabold text-white">
                        {activePreviewHardware.itemCode
                          ? `Code #${activePreviewHardware.itemCode}`
                          : activePreviewHardware.sku}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SYNCHRONIZED 5-SLOT ANIMATED FILMSTRIP DOCK WITH LIVE FILLING PROGRESS BAR */}
              <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {hardwarePreviewItems.map((prod, idx) => {
                  const isSelected = idx === safePreviewIdx;
                  const slotPalette = spotlightPalettes[idx % spotlightPalettes.length];
                  const thumbSrc =
                    (prod.itemCode && SPOTLIGHT_CUTOUT_MAP[prod.itemCode]) || prod.images[0];
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => setActiveSpotlightPreview(idx)}
                      onDoubleClick={() => router.push(`/shop/${prod.slug}`)}
                      className={`group/slot relative overflow-hidden rounded-2xl border p-2.5 sm:p-3 text-left transition-all duration-300 cursor-pointer flex items-center gap-2.5 sm:gap-3 ${
                        isSelected
                          ? "border-white/35 bg-gradient-to-br from-[#1f293d] via-[#151d2e] to-[#0e1420] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.8)] -translate-y-0.5"
                          : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]"
                      }`}
                    >
                      {/* Cutout Thumbnail Over Soft Colored Glow (Zero White Square!) */}
                      <div className="relative h-13 w-13 sm:h-14 sm:w-14 shrink-0 flex items-center justify-center rounded-xl overflow-hidden">
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl opacity-85"
                          style={{
                            background: `radial-gradient(circle at center, ${slotPalette.glow} 0%, transparent 74%)`,
                          }}
                        />
                        <img
                          src={thumbSrc}
                          alt={prod.name}
                          loading="lazy"
                          decoding="async"
                          className="relative z-10 h-11 w-11 sm:h-12 sm:w-12 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover/slot:scale-115"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`font-mono text-[10px] font-black ${
                              isSelected ? "text-white" : "text-slate-400"
                            }`}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {prod.itemCode && (
                            <span className="font-mono text-[9.5px] font-bold text-slate-400 truncate">
                              #{prod.itemCode}
                            </span>
                          )}
                        </div>
                        <div
                          className={`mt-0.5 font-display text-[11px] sm:text-xs font-extrabold line-clamp-2 leading-snug transition ${
                            isSelected ? "text-white" : "text-slate-300 group-hover/slot:text-white"
                          }`}
                        >
                          {prod.name}
                        </div>
                      </div>

                      {/* Live Auto-Cycle Progress Track */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/8 overflow-hidden">
                        {isSelected && (
                          <span
                            key={`prog-${safePreviewIdx}`}
                            className={`block h-full w-full bg-gradient-to-r ${slotPalette.progress} hh-progress-bar ${
                              isTimerPaused ? "hh-progress-bar-paused" : ""
                            }`}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}

      {/* ======================================================================== */}
      {/* 5. TONE: ANODIZED COOL SILVER-SLATE (#D6DDE8) — 2-ROW DARK HARDWARE GRID */}
      {/* ======================================================================== */}
      <section
        id="home-picked-section"
        className="cv-auto bg-[#d6dde8] border-b border-slate-400/50 py-10 sm:py-13"
      >
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex flex-col gap-4 mb-5 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E11D2E] to-[#B01220] px-3.5 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-white shadow-sm">
                  <Sparkles className="h-3 w-3 text-amber-200" />
                  <span>Picked For You</span>
                </span>
                <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0d1320]">
                  Top Electronics, Robotics, Lighting &amp; Tools
                </h2>
              </div>

              <Link
                href="/shop"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#E11D2E] hover:to-[#B01220] px-4 py-2 text-xs font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.55)] transition self-start sm:self-auto"
              >
                <span>View All {activeProducts.length} Products</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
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
                    ? "border-[#ff4757]/75 bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_16px_-4px_rgba(225,29,46,0.55)]"
                    : "border-slate-400/60 bg-[#eef2f8] text-slate-800 hover:border-[#E11D2E] hover:bg-white"
                }`}
              >
                <Sparkles
                  className={`h-3 w-3 ${
                    effectiveProductFilter === "featured" ? "text-amber-200" : "text-[#D91A1A]"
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
                      ? "border-amber-400 bg-gradient-to-r from-amber-500 to-[#E11D2E] text-white shadow-sm"
                      : "border-red-300 bg-[#eef2f8] text-[#B41C1C] hover:border-[#D91A1A] hover:bg-white"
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

          {compactGridProducts.length === 0 ? (
            <div className="techno-card-dark rounded-2xl border-dashed px-6 py-10 text-center space-y-2.5 text-white">
              <p className="font-display text-sm sm:text-base font-extrabold text-white">
                No products currently tagged &ldquo;{effectiveProductFilter.replace(/^badge:/, "")}&rdquo;
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setProductFilter("featured")}
                  className="rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
                >
                  Show All Featured
                </button>
                <Link
                  href="/shop"
                  className="rounded-xl border border-sky-400/50 bg-sky-500/15 hover:bg-sky-500/30 px-4 py-2 text-xs font-bold text-sky-200 transition"
                >
                  Browse Full Shop →
                </Link>
              </div>
            </div>
          ) : (
            /* Crisp Compact 2-Row Grid (8 items = 2 rows on desktop, compact & scannable!) */
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {compactGridProducts.map((product) => (
                <ProductCard key={product.id} product={product} layout="grid" />
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-700">
              Showing {compactGridProducts.length} top featured items • Filters sync live with Admin Product Badges
            </span>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] via-[#D91A2A] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(225,29,46,0.55)] transition"
            >
              <span>Browse Complete Shop ({activeProducts.length} Products)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ======================================================================== */}
      {/* 6. TONE: MID-DARK ANODIZED TITANIUM SLATE — JEWEL-METALLIC DEPARTMENTS   */}
      {/* ======================================================================== */}
      <section className="cv-auto bg-techno-slate border-b border-slate-700/60 py-12 sm:py-16 text-white">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-400/40 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-sky-300">
                Shop by Department
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-white">
                Retail &amp; Wholesale <span className="text-[#ff5a67]">Departments</span>
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
                Hover on desktop or tap <span className="font-bold text-white">Details</span> on
                mobile to inspect inside, or click straight into the catalog.
              </p>
            </div>
            <Link
              href="/shop"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#0ea5e9] hover:to-[#3b82f6] px-4 py-2 text-xs font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(14,165,233,0.55)] transition self-start sm:self-auto"
            >
              <span>All Departments</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
            {bentoDepartments.map((dept) => {
              const {
                theme,
                isWide,
                isHero,
                spanClass,
                heightClass,
                count,
                previewProducts,
                childCats,
                targetHref,
              } = dept;
              const isMobileDrawerOpen = mobileDrawerDeptId === dept.id;
              const collectionBackdrop =
                DEPT_COLLECTION_BACKDROPS[dept.categorySlug] ||
                previewProducts[0]?.images[0] ||
                "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795633/hands-holding/images/categories/cat-electronics-spares-collage.webp";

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
                  className={`${spanClass} ${heightClass} ${theme.cardBg} ${theme.borderClass} group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-4 sm:p-5 transition-all duration-300 ease-out hover:-translate-y-1.5 cursor-pointer`}
                >
                  {/* Large Blended Department Collection Visual (Melts Smoothly Into Card Theme) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-0 overflow-hidden transition-all duration-700 ${
                      isHero ? "opacity-45 group-hover:opacity-60" : "opacity-28 group-hover:opacity-42"
                    }`}
                    style={{
                      WebkitMaskImage: isHero
                        ? "radial-gradient(ellipse 92% 85% at 70% 52%, #000 18%, rgba(0,0,0,0.48) 56%, transparent 92%)"
                        : "radial-gradient(ellipse 88% 85% at 76% 42%, #000 10%, rgba(0,0,0,0.35) 52%, transparent 88%)",
                      maskImage: isHero
                        ? "radial-gradient(ellipse 92% 85% at 70% 52%, #000 18%, rgba(0,0,0,0.48) 56%, transparent 92%)"
                        : "radial-gradient(ellipse 88% 85% at 76% 42%, #000 10%, rgba(0,0,0,0.35) 52%, transparent 88%)",
                    }}
                  >
                    <img
                      src={collectionBackdrop}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center scale-105 transition-transform duration-700 ease-out group-hover:scale-112"
                    />
                  </div>
                  {/* Directional Readability Scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/45 via-black/15 to-transparent"
                  />

                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] bg-gradient-to-r ${theme.topAccentBar}`}
                  />

                  <div className="relative z-10 space-y-2.5">
                    <div className="flex items-center justify-between gap-1.5">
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
                          className={`lg:hidden flex h-6 w-6 items-center justify-center rounded-full border transition cursor-pointer ${
                            theme.isDarkCard
                              ? "border-white/30 bg-black/35 text-white"
                              : "border-slate-300 bg-white/85 text-slate-700"
                          }`}
                        >
                          {isMobileDrawerOpen ? (
                            <X className="h-3 w-3" />
                          ) : (
                            <Info className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3
                        className={`font-display font-extrabold leading-snug tracking-tight flex items-start justify-between gap-2 ${
                          isHero ? "text-lg sm:text-2xl lg:text-[26px]" : "text-sm sm:text-lg"
                        } ${theme.titleClass}`}
                      >
                        <span className={isHero ? "line-clamp-2" : "line-clamp-2 sm:line-clamp-1"}>
                          {dept.title}
                        </span>
                        <ArrowUpRight
                          className={`hidden sm:block h-4.5 w-4.5 shrink-0 mt-0.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${theme.arrowClass}`}
                        />
                      </h3>
                      {(isWide || isHero) && (
                        <p
                          className={`mt-1.5 text-xs leading-relaxed ${
                            isHero ? "line-clamp-3 sm:text-sm" : "hidden sm:line-clamp-1"
                          } ${theme.descClass}`}
                        >
                          {dept.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {previewProducts.length > 0 && (
                    <div
                      className={`relative z-10 mt-3.5 grid gap-2.5 ${
                        previewProducts.length === 1
                          ? "grid-cols-1"
                          : previewProducts.length === 2
                            ? "grid-cols-2"
                            : "grid-cols-3"
                      }`}
                    >
                      {previewProducts.map((mini) => {
                        const isSingleSpotlight = previewProducts.length === 1;
                        const miniImgSrc =
                          (mini.itemCode && SPOTLIGHT_CUTOUT_MAP[mini.itemCode]) ||
                          mini.images[0];
                        return (
                          <Link
                            key={mini.id}
                            href={`/shop/${mini.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            title={mini.name}
                            className={`hh-faded-pod group/mini relative overflow-hidden rounded-2xl border shadow-[0_12px_28px_-10px_rgba(0,0,0,0.62)] transition-all duration-400 hover:-translate-y-1.5 hover:shadow-[0_20px_36px_-10px_rgba(0,0,0,0.8)] ${theme.miniCardClass} ${theme.miniHoverBorder} ${
                              isSingleSpotlight
                                ? "flex flex-row items-center gap-4 p-3 sm:p-4"
                                : "flex flex-col items-center p-2 sm:p-2.5"
                            }`}
                          >
                            {/* Bigger Hardware Preview Blended Into Smoked Glass Pod (Zero Harsh White Box!) */}
                            <div
                              className={`relative flex items-center justify-center overflow-hidden rounded-xl shrink-0 ${
                                isSingleSpotlight
                                  ? "h-26 w-32 sm:h-34 sm:w-40"
                                  : isHero
                                    ? "w-full h-22 sm:h-28 lg:h-32"
                                    : "w-full h-17 sm:h-21"
                              }`}
                            >
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 rounded-full transition-all duration-500 opacity-75 group-hover/mini:opacity-100 group-hover/mini:scale-115"
                                style={{
                                  background: `radial-gradient(ellipse at center, ${theme.orbColor} 0%, rgba(255,255,255,0.22) 38%, transparent 74%)`,
                                }}
                              />
                              <img
                                src={miniImgSrc}
                                alt={mini.name}
                                loading="lazy"
                                decoding="async"
                                className="relative z-10 h-full w-full object-contain p-0.5 transition-all duration-500 ease-out group-hover/mini:scale-116 group-hover/mini:-translate-y-0.5 group-hover/mini:-rotate-2 drop-shadow-[0_10px_16px_rgba(0,0,0,0.55)]"
                                style={{
                                  WebkitMaskImage:
                                    "radial-gradient(ellipse 84% 84% at center, #000 52%, transparent 98%)",
                                  maskImage:
                                    "radial-gradient(ellipse 84% 84% at center, #000 52%, transparent 98%)",
                                }}
                              />
                            </div>

                            {isSingleSpotlight ? (
                              <div className="min-w-0 flex-1 space-y-1.5 text-left">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="rounded-md bg-white/12 border border-white/18 px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase text-white/90">
                                    {mini.brand}
                                  </span>
                                  {mini.itemCode && (
                                    <span className="font-mono text-[10px] font-bold text-white/70">
                                      #{mini.itemCode}
                                    </span>
                                  )}
                                </div>
                                <div className="font-display text-sm sm:text-base font-extrabold text-white line-clamp-2 leading-snug">
                                  {mini.name}
                                </div>
                                <div className="flex items-center justify-between gap-2 pt-0.5">
                                  <span
                                    className={`font-mono text-xs font-extrabold ${theme.miniPriceClass}`}
                                  >
                                    {mini.priceOnRequest ? "Price on Request" : formatLKR(mini.priceLKR)}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/12 group-hover/mini:bg-white group-hover/mini:text-[#0b0d12] px-2.5 py-1 text-[10px] font-extrabold text-white transition">
                                    <span>Inspect</span>
                                    <ArrowUpRight className="h-3 w-3" />
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="mt-1.5 w-full text-center">
                                <div className="text-[9.5px] sm:text-[10.5px] font-bold text-white/95 truncate group-hover/mini:text-white transition">
                                  {mini.name.split(" ").slice(0, 2).join(" ")}
                                </div>
                                <div className="mt-0.5 inline-flex items-center justify-center gap-1">
                                  <span
                                    className={`font-mono text-[9px] sm:text-[10px] font-extrabold ${theme.miniPriceClass}`}
                                  >
                                    {mini.priceOnRequest ? "Quote" : formatLKR(mini.priceLKR)}
                                  </span>
                                  <ArrowUpRight className="h-2.5 w-2.5 opacity-0 -translate-x-1 group-hover/mini:opacity-100 group-hover/mini:translate-x-0 text-white transition-all duration-300" />
                                </div>
                              </div>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {/* Smooth Slide-Up Detail Drawer on Hover / Tap */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between bg-[#090b10]/95 backdrop-blur-md border-t border-white/15 px-4 py-4 text-white shadow-2xl transition-all duration-300 ease-out ${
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
      {/* 7. TONE: COOL METALLIC SLATE — INNOVATIVE INTERACTIVE SHOWROOM HUB       */}
      {/*    Expanding 3-Panel Showroom Curtain + 5-Column Kinetic Division Dock   */}
      {/* ======================================================================== */}
      <section className="cv-auto relative overflow-hidden bg-gradient-to-b from-[#d8e0ec] via-[#e2e8f2] to-[#cfd8e6] border-b border-slate-400/45 py-12 sm:py-16">
        <WatermarkDisplay
          text="SHOWROOM"
          tone="light"
          className="absolute -top-3 right-6 text-[clamp(3.2rem,9.5vw,7.5rem)]"
        />

        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 space-y-7 sm:space-y-8">
          {/* Editorial Top Header + Live Showroom Visit CTA */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E11D2E] to-[#B01220] px-3.5 py-1 text-[10.5px] sm:text-xs font-mono font-extrabold uppercase tracking-wider text-white shadow-sm">
                <Store className="h-3.5 w-3.5 text-amber-200" />
                <span>Inside Hands Holding Showroom</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0d1320] leading-[1.08] tracking-tight">
                {siteContent.shopIntroTitle}
              </h2>
              <p className="text-xs sm:text-[15px] text-slate-700 leading-relaxed max-w-2xl">
                {siteContent.shopIntroBody}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0d1320] hover:bg-[#E11D2E] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md transition"
              >
                <MapPin className="h-4 w-4 text-[#ff5a67]" />
                <span>3D Showroom Map</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={`tel:${(siteContent.servicePhone || "0722042204").replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-400/70 bg-white/80 hover:bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#0d1320] shadow-xs transition"
              >
                <Phone className="h-4 w-4 text-[#D91A1A]" />
                <span className="font-mono">{siteContent.servicePhone || "072 204 2204"}</span>
              </a>
            </div>
          </div>

          {/* CENTERPIECE: INTERACTIVE EXPANDING 3-PANEL SHOWROOM CURTAIN GALLERY */}
          <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 lg:h-[370px]">
            {[
              {
                num: "01",
                badge: "Flagship Showroom",
                title: "Electronics, Robotics & Wholesale Counter",
                caption:
                  "Walk-in counter stocked with Arduino, ESP32, IC spares, precision soldering labs & wholesale supply.",
                image: CLOUDINARY_FLAGSHIP_BANNER,
                href: "/shop",
                cta: "Explore Catalog",
                rail: "from-[#FF2A3C] via-[#ff7a85] to-[#8F1D1E]",
                pillBg: "bg-[#E11D2E]",
              },
              {
                num: "02",
                badge: "Electrical & Spares",
                title: "Switches, LED Lighting & Workshop Tools",
                caption:
                  "Genuine AKRA & BIXTON lighting, copper cabling, relays, power modules & heavy-duty repair tools.",
                image: CLOUDINARY_NEW_ARRIVALS_BANNER,
                href: "/shop?category=electrical-equipment",
                cta: "Browse Spares",
                rail: "from-[#0ea5e9] via-[#67e8f9] to-[#2563eb]",
                pillBg: "bg-[#0284c7]",
              },
              {
                num: "03",
                badge: "Technical Crew",
                title: "Certified AC Servicing & Repair Lab",
                caption:
                  "Same-day Negombo dispatch for SHARP AC installs, deep chemical wash, R32/R410A gas & inverter PCBs.",
                image: CLOUDINARY_AC_SERVICE,
                href: "/services?mode=ac",
                cta: "Book Service",
                rail: "from-[#10b981] via-[#34d399] to-[#0284c7]",
                pillBg: "bg-[#059669]",
              },
            ].map((panel, idx) => {
              const isExpanded = activeShowroomPanel === idx;
              return (
                <div
                  key={panel.num}
                  onMouseEnter={() => setActiveShowroomPanel(idx)}
                  onClick={() => setActiveShowroomPanel(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveShowroomPanel(idx);
                    }
                  }}
                  className={`group/panel relative overflow-hidden rounded-3xl border bg-[#0c1220] text-white cursor-pointer transition-all duration-500 ease-out shadow-xl min-h-[210px] sm:min-h-[250px] lg:min-h-0 ${
                    isExpanded
                      ? "lg:flex-[2.25] border-white/30 shadow-[0_24px_52px_-14px_rgba(10,16,32,0.7)]"
                      : "lg:flex-[1] border-slate-600/40 hover:border-white/25"
                  }`}
                >
                  {/* Top Neon Accent Laser Bar */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3.5px] bg-gradient-to-r transition-opacity duration-300 ${
                      panel.rail
                    } ${isExpanded ? "opacity-100" : "opacity-55"}`}
                  />

                  <img
                    src={panel.image}
                    alt={panel.title}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-cover transition-all duration-700 ease-out ${
                      isExpanded
                        ? "scale-103 opacity-92"
                        : "scale-100 opacity-68 group-hover/panel:scale-105 group-hover/panel:opacity-82"
                    }`}
                  />

                  {/* Atmospheric Faded Dark Editorial Curtain */}
                  <div
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      isExpanded
                        ? "bg-gradient-to-t from-[#070b14]/95 via-[#070b14]/35 to-black/20"
                        : "bg-gradient-to-t from-[#070b14]/95 via-[#070b14]/65 to-black/40"
                    }`}
                  />

                  {/* Top Corner Index Badge */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-white shadow ${panel.pillBg}`}
                    >
                      <span>{panel.num}</span>
                      <span className="opacity-70">·</span>
                      <span>{panel.badge}</span>
                    </span>
                    <span className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/80 backdrop-blur-md">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Frosted Bottom Glass Overlay Caption */}
                  <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-10 rounded-2xl border border-white/15 bg-[#080d18]/78 p-3.5 sm:p-4 backdrop-blur-md transition-all duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
                      <div className="min-w-0">
                        <h3 className="font-display text-sm sm:text-lg font-extrabold text-white leading-snug">
                          {panel.title}
                        </h3>
                        <p
                          className={`mt-1 text-[11px] sm:text-xs text-slate-200/90 leading-relaxed transition-all duration-300 ${
                            isExpanded ? "line-clamp-2 opacity-100" : "line-clamp-1 lg:hidden"
                          }`}
                        >
                          {panel.caption}
                        </p>
                      </div>
                      <Link
                        href={panel.href}
                        onClick={(e) => e.stopPropagation()}
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-extrabold text-white shadow transition ${
                          isExpanded
                            ? `${panel.pillBg} hover:brightness-110`
                            : "bg-white/15 hover:bg-white/25"
                        }`}
                      >
                        <span>{panel.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 5-COLUMN KINETIC SHOWROOM DIVISION DOCK */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
            {[
              {
                icon: Cpu,
                title: "Electronic Spare Parts",
                desc: "Components, ICs, circuit boards & accessories.",
                href: "/shop?category=electronics-spares",
                iconBg: "from-[#E11D2E] to-[#B01220]",
                topRail: "from-[#FF2A3C] to-rose-400",
                hoverBorder: "hover:border-[#ff4d5a]/75",
              },
              {
                icon: Zap,
                title: "Electrical Spare Parts",
                desc: "Switches, cables, relays & distribution gear.",
                href: "/shop?category=electrical-equipment",
                iconBg: "from-[#0284c7] to-[#2563eb]",
                topRail: "from-[#0ea5e9] to-cyan-300",
                hoverBorder: "hover:border-sky-400/75",
              },
              {
                icon: Lightbulb,
                title: "Lighting Accessories",
                desc: "LED lights, solar floodlights & drivers.",
                href: "/shop?category=lighting-accessories",
                iconBg: "from-[#f59e0b] to-[#d97706]",
                topRail: "from-[#fbbf24] to-amber-400",
                hoverBorder: "hover:border-amber-400/75",
              },
              {
                icon: Wrench,
                title: "Robotics & Arduino",
                desc: "Boards, sensors, modules & DIY STEM kits.",
                href: "/shop?category=arduino-robotic-parts",
                iconBg: "from-[#059669] to-[#10b981]",
                topRail: "from-[#10b981] to-emerald-300",
                hoverBorder: "hover:border-emerald-400/75",
              },
              {
                icon: Laptop,
                title: "Laptops & Computer Accessories",
                desc: "Laptops, desktops, SSDs, RAM & peripherals.",
                href: "/shop?category=laptops-accessories",
                iconBg: "from-[#E11D2E] to-[#6366f1]",
                topRail: "from-[#ff4d5a] via-indigo-400 to-sky-400",
                hoverBorder: "hover:border-indigo-400/75",
              },
            ].map((item, idx) => (
              <Link
                key={item.title}
                href={item.href}
                className={`group/div relative overflow-hidden rounded-2xl border border-slate-600/35 bg-gradient-to-b from-[#172032] via-[#111827] to-[#0b101b] p-4 text-white shadow-lg transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between ${
                  item.hoverBorder
                } ${idx === 4 ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${item.topRail}`}
                />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${item.iconBg} text-white shadow-md transition-transform duration-300 group-hover/div:scale-110 group-hover/div:-rotate-3`}
                    >
                      <item.icon className="h-4.5 w-4.5" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover/div:text-white group-hover/div:translate-x-0.5 group-hover/div:-translate-y-0.5 transition" />
                  </div>
                  <h4 className="mt-3 font-display text-xs sm:text-sm font-extrabold text-white leading-snug">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-[11px] text-slate-300/90 leading-relaxed line-clamp-2">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 group-hover/div:text-white transition">
                  <span>Browse Stock</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover/div:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

          {/* BOTTOM UNIFIED DARK-OBSIDIAN SHOWROOM STRIP */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-600/45 bg-gradient-to-r from-[#0c111d] via-[#151e30] to-[#1f0d14] px-4 sm:px-6 py-4 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-8 w-1 rounded-full bg-gradient-to-b from-[#FF2A3C] to-[#8F1D1E] shrink-0" />
              <div>
                <div className="font-display text-xs sm:text-sm font-extrabold text-white tracking-wide">
                  {siteContent.pageCopy?.homeClosingLine ||
                    "HANDS HOLDING — Everything You Need, All in One Place!"}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#ff4d5a] shrink-0" />
                    {siteContent.address}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-200">
                    <Phone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    Hotline: {siteContent.servicePhone || "072 204 2204"} · Contact:{" "}
                    {siteContent.secondaryPhone}
                  </span>
                </div>
              </div>
            </div>

            <Link
              href="/contact"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-[#E11D2E] border border-white/15 px-4 py-2 text-xs font-extrabold text-white transition"
            >
              <span>Visit Negombo Counter</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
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
                  href="/services?mode=computers"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#ff4d5a]/60 bg-gradient-to-r from-[#E11D2E] to-[#9E121B] hover:brightness-110 px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg transition"
                >
                  <Laptop className="h-4 w-4 text-rose-100" />
                  <span>Zee Computer Solutions</span>
                </Link>
                <Link
                  href="/services?mode=ac"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-3 text-xs sm:text-sm font-extrabold text-[#04121f] shadow-lg transition"
                >
                  <Wind className="h-4 w-4" />
                  <span>Book AC Service</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services?mode=elevators"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-gradient-to-r from-[#15803d]/30 to-[#92400e]/35 hover:from-[#15803d] hover:to-[#92400e] px-4 py-3 text-xs sm:text-sm font-bold text-emerald-100 hover:text-white transition"
                >
                  <Building2 className="h-4 w-4 text-amber-300" />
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
                href="/services?mode=ac"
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
                className="techno-card-dark group overflow-hidden rounded-2xl hover:!border-emerald-400/70 sm:hover:-translate-y-1"
              >
                <div className="aspect-square overflow-hidden border-b border-emerald-400/20 bg-[#07130d]">
                  <img
                    src={CLOUDINARY_ELEVATOR_SERVICE}
                    alt="Elevator & Lift Services"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-amber-300">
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

      {/* 9. ADMIN-MANAGED PROMOTIONAL BANNERS (COOL METALLIC SLATE BAND) */}
      {activeMidBanners.length > 0 && (
        <section className="cv-auto bg-[#cfd7e5] border-b border-slate-400/50 py-9 sm:py-11">
          <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {activeMidBanners.map((banner) => (
              <div
                key={banner.id}
                className="techno-card-dark group relative overflow-hidden rounded-2xl sm:rounded-3xl text-white"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-7 p-5 sm:p-7 space-y-2.5 sm:space-y-3">
                    <span className="inline-block rounded-md bg-sky-500/15 border border-sky-400/35 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-sky-300">
                      {banner.tag}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
                      {banner.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {banner.subtitle}
                    </p>
                    <Link
                      href={banner.ctaLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(225,29,46,0.6)] transition"
                    >
                      <span>{banner.ctaText}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="sm:col-span-5 h-48 sm:h-full overflow-hidden bg-[#0c1220] border-t sm:border-t-0 sm:border-l border-white/10">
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
      {/* 10. TONE: MID-DARK ANODIZED TITANIUM SLATE — NEON-TRIMMED GALLERY BENTO  */}
      {/*     Tight proportional framing (5-col flagship + 7-col 2×2 grid) so      */}
      {/*     every poster & hardware image fills its dark neon card cleanly!      */}
      {/* ======================================================================== */}
      <section className="cv-auto relative overflow-hidden bg-techno-slate text-white py-12 sm:py-16 border-b border-slate-700/60">
        <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ff3b47]/45 bg-[#D91A1A]/18 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#ff939b]">
                <Layers className="h-3 w-3 text-[#ff3b47]" />
                <span>Projects · Visual Showcase</span>
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                Products, Arrivals &amp;{" "}
                <span className="text-[#ff5a67]">Engineering Gallery</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                High-proportion dark-titanium showcase — click any frame to inspect high-resolution details.
              </p>
            </div>

            <HorizontalScrollArea
              theme="dark"
              ariaLabel="Gallery categories"
              className="max-w-full lg:max-w-[590px]"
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
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    galleryTab === tab
                      ? "border-[#ff4757]/80 bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_18px_-4px_rgba(225,29,46,0.55)]"
                      : "border-slate-600/60 bg-[#131a29] text-slate-200 hover:border-sky-400/70 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </HorizontalScrollArea>
          </div>

          {filteredGallery.length > 0 && (
            <ScrollReveal variant="up">
              {(() => {
                const slice = filteredGallery.slice(0, 5);
                const leadItem = slice[0];
                const sideItems = slice.slice(1);
                const unevenSlotClasses = [
                  "lg:col-span-4 min-h-[245px] sm:min-h-[265px]",
                  "lg:col-span-3 min-h-[245px] sm:min-h-[265px]",
                  "lg:col-span-3 min-h-[245px] sm:min-h-[265px]",
                  "lg:col-span-4 min-h-[245px] sm:min-h-[265px]",
                ];
                const getGalleryNeon = (cat: string) =>
                  cat === "Lighting & Cooling"
                    ? {
                        bar: "from-[#0ea5e9] via-[#38bdf8] to-cyan-300",
                        pill: "bg-sky-500/20 border-sky-400/50 text-sky-200",
                        ring: "hover:border-sky-400 hover:ring-2 hover:ring-sky-400/35 hover:shadow-[0_22px_46px_-12px_rgba(14,165,233,0.5)]",
                        glow: "rgba(14, 165, 233, 0.24)",
                      }
                    : cat === "Tools & Robotics"
                      ? {
                          bar: "from-[#f59e0b] via-[#fbbf24] to-orange-300",
                          pill: "bg-amber-500/20 border-amber-400/50 text-amber-200",
                          ring: "hover:border-amber-400 hover:ring-2 hover:ring-amber-400/35 hover:shadow-[0_22px_46px_-12px_rgba(245,158,11,0.5)]",
                          glow: "rgba(245, 158, 11, 0.24)",
                        }
                      : cat === "Engineering & AC"
                        ? {
                            bar: "from-[#10b981] via-[#34d399] to-teal-300",
                            pill: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200",
                            ring: "hover:border-emerald-400 hover:ring-2 hover:ring-emerald-400/35 hover:shadow-[0_22px_46px_-12px_rgba(16,185,129,0.5)]",
                            glow: "rgba(16, 185, 129, 0.24)",
                          }
                        : {
                            bar: "from-[#FF2636] via-[#fb7185] to-rose-300",
                            pill: "bg-rose-500/20 border-rose-400/50 text-rose-200",
                            ring: "hover:border-[#ff4757] hover:ring-2 hover:ring-[#E11D2E]/40 hover:shadow-[0_22px_46px_-12px_rgba(225,29,46,0.52)]",
                            glow: "rgba(225, 29, 46, 0.24)",
                          };

                const leadNeon = getGalleryNeon(leadItem.category);

                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-2 gap-3.5 sm:gap-4">
                    {/* LEFT 5 COLS × 2 ROWS: Full-Height Uneven Flagship Lead Frame */}
                    <article
                      onClick={() => setLightboxItem(leadItem)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setLightboxItem(leadItem);
                        }
                      }}
                      className={`lg:col-span-5 lg:row-span-2 group relative overflow-hidden rounded-3xl border border-slate-500/45 bg-[#0d1320] shadow-[0_22px_50px_-14px_rgba(0,0,0,0.75)] transition-all duration-300 hover:-translate-y-1 cursor-pointer min-h-[340px] lg:min-h-[546px] flex flex-col justify-end ${leadNeon.ring}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3.5px] bg-gradient-to-r ${leadNeon.bar}`}
                      />

                      {/* Full-Bleed Edge-to-Edge Lead Visual */}
                      <img
                        src={leadItem.image}
                        alt={leadItem.title}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b14]/95 via-[#070b14]/25 to-black/25" />

                      <span className="absolute left-3.5 top-3.5 z-10 rounded-lg bg-[#0d1320]/90 border border-white/20 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-white shadow">
                        01 · FEATURED
                      </span>
                      <span className="absolute right-3.5 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-md transition-transform group-hover:scale-110">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>

                      {/* Frosted Glass Bottom Bar */}
                      <div className="relative z-10 m-3 sm:m-4 rounded-2xl border border-white/15 bg-[#090e1a]/82 p-4 sm:p-5 backdrop-blur-md flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <span
                            className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider ${leadNeon.pill}`}
                          >
                            {leadItem.category}
                          </span>
                          <h3 className="mt-1.5 font-display text-base sm:text-xl font-extrabold text-white group-hover:text-sky-200 transition leading-snug">
                            {leadItem.title}
                          </h3>
                          {leadItem.caption && (
                            <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                              {leadItem.caption}
                            </p>
                          )}
                        </div>

                        <span className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] group-hover:from-[#ff2a3c] group-hover:to-[#D91A1A] px-3.5 py-2 text-xs font-extrabold text-white shadow-md transition">
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </article>

                    {/* RIGHT 4 UNEVEN SLOTS (4+3 / 3+4 Asymmetric Bento Rhythm + Faded Studio Stages!) */}
                    {sideItems.map((item, sIdx) => {
                      const neon = getGalleryNeon(item.category);
                      const slotSpan =
                        unevenSlotClasses[sIdx] || "lg:col-span-3 min-h-[245px]";
                      return (
                        <article
                          key={item.id}
                          onClick={() => setLightboxItem(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setLightboxItem(item);
                            }
                          }}
                          className={`${slotSpan} group relative overflow-hidden rounded-3xl border border-slate-500/45 bg-gradient-to-b from-[#1a2335] via-[#131a29] to-[#0c111c] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between ${neon.ring}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r ${neon.bar}`}
                          />

                          {/* Proportion-Matched Faded Studio Stage (Eliminates Ugly White Letterbox Gaps!) */}
                          <div className="relative flex-1 flex items-center justify-center p-4 sm:p-5 overflow-hidden">
                            {/* Ambient Colored Backlight + Soft Feathered Studio Mist */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 transition-opacity duration-500 opacity-75 group-hover:opacity-100"
                              style={{
                                background: `radial-gradient(circle at 50% 52%, ${neon.glow} 0%, transparent 72%)`,
                              }}
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute h-[150px] w-[210px] sm:h-[175px] sm:w-[260px] rounded-full transition-transform duration-500 group-hover:scale-110"
                              style={{
                                background:
                                  "radial-gradient(ellipse at center, rgba(255,255,255,0.92) 0%, rgba(226,232,240,0.52) 48%, transparent 78%)",
                              }}
                            />

                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="relative z-10 max-h-[145px] sm:max-h-[168px] max-w-[88%] w-auto object-contain transition-transform duration-500 ease-out group-hover:scale-108 drop-shadow-[0_12px_20px_rgba(0,0,0,0.35)]"
                              style={{
                                WebkitMaskImage:
                                  "radial-gradient(ellipse 88% 88% at center, #000 62%, transparent 100%)",
                                maskImage:
                                  "radial-gradient(ellipse 88% 88% at center, #000 62%, transparent 100%)",
                              }}
                            />

                            <span className="absolute left-3 top-3 z-20 rounded-lg bg-[#0d1320]/90 border border-white/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-white shadow">
                              {String(sIdx + 2).padStart(2, "0")}
                            </span>
                            <span className="absolute right-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-lg bg-[#0d1320]/85 border border-white/15 text-white group-hover:bg-[#E11D2E] group-hover:border-[#E11D2E] transition">
                              <Maximize2 className="h-3.5 w-3.5" />
                            </span>
                          </div>

                          <div className="relative z-10 border-t border-white/10 bg-[#0b101b]/90 px-4 py-3 flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <span
                                className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider ${neon.pill}`}
                              >
                                {item.category}
                              </span>
                              <h3 className="mt-1 font-display text-xs sm:text-[15px] font-extrabold text-white group-hover:text-sky-200 transition leading-snug line-clamp-1">
                                {item.title}
                              </h3>
                            </div>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#ff5a67] transition" />
                          </div>
                        </article>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Clean Full-Width Gallery Explorer Action Bar */}
              <div className="mt-5 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-500/40 bg-gradient-to-r from-[#131a29] via-[#182235] to-[#111724] px-5 py-4 text-white shadow-xl">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF2636] via-[#0ea5e9] to-emerald-400"
                />
                <div>
                  <div className="font-display text-sm sm:text-base font-extrabold text-white">
                    Explore All {gallery.length} Showroom, Product &amp; Engineering Frames
                  </div>
                  <div className="text-xs text-slate-300">
                    Aligned portfolio bento view with category filters &amp; fullscreen inspector
                  </div>
                </div>
                <Link
                  href="/gallery"
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(225,29,46,0.6)] transition"
                >
                  <span>Open Projects Gallery</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* ======================================================================== */}
      {/* 11. TONE: COOL METALLIC SLATE — HIGH-CONTRAST CRIMSON DISPATCH CTA       */}
      {/* ======================================================================== */}
      <section className="cv-auto bg-[#d6dde8] py-10 sm:py-12">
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
