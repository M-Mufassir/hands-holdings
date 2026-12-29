"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MessageCircle,
  Gift,
  Wrench,
  Maximize2,
  X,
  Pause,
  Play,
  Wind,
  Building2,
  Search,
  MapPin,
  Phone,
  Clock,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HeroVideoCanvas } from "@/components/storefront/HeroVideoCanvas";
import { BrandMarquee } from "@/components/storefront/BrandMarquee";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { GalleryItem } from "@/lib/types";

interface BentoLayoutConfig {
  slug: string;
  spanClass: string;
  theme: "dark" | "crimson" | "light";
}

// Asymmetric 2-Row Bento Grid (Matches Editorial Reference Layout)
const BENTO_DEPARTMENTS: BentoLayoutConfig[] = [
  { slug: "arduino-boards", spanClass: "col-span-2 lg:col-span-4", theme: "dark" },
  { slug: "sensors-modules", spanClass: "col-span-2 lg:col-span-4", theme: "light" },
  { slug: "displays-audio", spanClass: "col-span-1 lg:col-span-2", theme: "light" },
  { slug: "soldering-welding-tools", spanClass: "col-span-1 lg:col-span-2", theme: "light" },
  { slug: "motors-wheels", spanClass: "col-span-1 lg:col-span-2", theme: "light" },
  { slug: "solar-pumps", spanClass: "col-span-1 lg:col-span-2", theme: "light" },
  { slug: "led-solar-lighting", spanClass: "col-span-2 lg:col-span-4", theme: "light" },
  { slug: "air-conditioning-fans", spanClass: "col-span-2 lg:col-span-4", theme: "crimson" },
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
  } = useStore();

  const [videoPaused, setVideoPaused] = useState(false);
  const [heroQuery, setHeroQuery] = useState("");
  const [heroFocused, setHeroFocused] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const [productTab, setProductTab] = useState<"featured" | "offers" | "new" | "bestsellers">(
    "featured"
  );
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

  // Curated hero floating Best Seller spotlight cards (Arduino UNO R3, L298N, ESP32-S3)
  const heroSpotlights = useMemo(() => {
    const preferredCodes = ["01209", "01404", "01208", "WL-8000"];
    const picked = preferredCodes
      .map((code) => activeProducts.find((p) => p.itemCode === code))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return picked.length > 0 ? picked : activeProducts.slice(0, 3);
  }, [activeProducts]);

  const currentSpotlight = heroSpotlights[spotlightIndex % Math.max(1, heroSpotlights.length)];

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
      return offerProducts.slice(0, 8);
    }
    if (effectiveProductTab === "new") {
      return activeProducts
        .filter((p) => p.badge?.toLowerCase().includes("new"))
        .concat(activeProducts)
        .filter((v, idx, arr) => arr.findIndex((x) => x.id === v.id) === idx)
        .slice(0, 8);
    }
    if (effectiveProductTab === "bestsellers") {
      return [...activeProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 8);
    }
    // Prioritize crisp flagship + core maker items for the Picked for You showcase
    const topPriority = [
      "01209",
      "01208",
      "01257",
      "WL-DOC90",
      "01302",
      "01404",
      "WL-8000",
      "AC-12000",
    ];
    const priorityItems = topPriority
      .map((code) => activeProducts.find((p) => p.itemCode === code))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const rest = activeProducts.filter(
      (p) => p.featured && !priorityItems.some((pi) => pi.id === p.id)
    );
    return [...priorityItems, ...rest].slice(0, 8);
  }, [activeProducts, offerProducts, effectiveProductTab]);

  // Ordered Bento departments matching categories in DB
  const bentoCards = useMemo(() => {
    const mapped = BENTO_DEPARTMENTS.map((cfg) => {
      const cat = categories.find((c) => c.slug === cfg.slug);
      if (!cat) return null;
      const count = activeProducts.filter((p) => p.categorySlug === cat.slug).length;
      return { ...cfg, cat, count };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));

    // Include any extra custom categories created in Admin
    const extras = categories
      .filter((c) => !BENTO_DEPARTMENTS.some((b) => b.slug === c.slug))
      .map((cat) => ({
        slug: cat.slug,
        spanClass: "col-span-1 lg:col-span-3",
        theme: "light" as const,
        cat,
        count: activeProducts.filter((p) => p.categorySlug === cat.slug).length,
      }));

    return [...mapped, ...extras];
  }, [categories, activeProducts]);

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
      {/* 1. MODERN SPLIT HERO CARD WITH SIDE-BY-SIDE LIVE VIDEO & PROPER BLENDING */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pt-4 sm:pt-6 pb-5 sm:pb-7">
        <div className="relative overflow-hidden rounded-[24px] sm:rounded-[30px] bg-[#0e1116] text-white shadow-[0_24px_60px_-20px_rgba(10,14,22,0.45)] border border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[430px] sm:min-h-[470px]">
            {/* LEFT PANE: Editorial Prompt, Quick Intent Pills & Instant Item-Code Search */}
            <div className="relative z-20 lg:col-span-6 flex flex-col justify-between p-6 sm:p-9 lg:p-11">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f87171]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d4181f] animate-pulse" />
                  <span>{siteContent.tagline || "Your Safety Our Priority"} · Negombo</span>
                </div>

                <h1 className="font-display text-3xl sm:text-[42px] lg:text-[46px] font-extrabold tracking-tight text-white leading-[1.06]">
                  What are you
                  <br />
                  working on today?
                </h1>

                {/* Quick Intent Filter Chips */}
                <div className="flex flex-wrap items-center gap-2">
                  {HERO_INTENT_PILLS.map((pill) => (
                    <Link
                      key={pill.label}
                      href={pill.href}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                        pill.primary
                          ? "bg-[#c8161d] hover:bg-[#a81117] text-white shadow-sm"
                          : "border border-white/20 bg-white/6 hover:bg-white/15 text-slate-200"
                      }`}
                    >
                      {pill.label}
                    </Link>
                  ))}
                  {offersLive && (
                    <button
                      type="button"
                      onClick={() => setChristmasModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 hover:bg-amber-400/25 px-3.5 py-2 text-xs font-bold text-amber-200 transition cursor-pointer"
                    >
                      <Gift className="h-3.5 w-3.5" />
                      <span>Special Offers</span>
                    </button>
                  )}
                </div>

                {/* Live Instant Item-Code / Product Search Bar */}
                <div className="relative max-w-lg pt-1">
                  <form
                    onSubmit={handleHeroSearch}
                    className="flex items-center rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-white/10"
                  >
                    <Search className="ml-3 h-4 w-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={heroQuery}
                      onFocus={() => setHeroFocused(true)}
                      onBlur={() => setTimeout(() => setHeroFocused(false), 180)}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder="Item code (01209) or product name"
                      className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm font-medium text-[#0e1116] placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-xl bg-[#c8161d] hover:bg-[#a81117] px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                    >
                      Find
                    </button>
                  </form>

                  {/* Instant Typeahead Dropdown */}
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
                              <span className="font-mono text-xs font-extrabold text-[#c8161d] shrink-0">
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
              </div>

              {/* Clean Trust Meta Strip */}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] sm:text-xs font-medium text-slate-400">
                <span>5,000+ electronics SKUs</span>
                <span className="hidden sm:inline text-slate-600">·</span>
                <span>2-year warranty</span>
                <span className="hidden sm:inline text-slate-600">·</span>
                <span>Island-wide delivery</span>
              </div>
            </div>

            {/* RIGHT PANE: Crystal-Clear Side Video Canvas with Seamless Left Feather Blending */}
            <div className="relative lg:col-span-6 min-h-[290px] sm:min-h-[360px] lg:min-h-full overflow-hidden bg-[#090c11]">
              <HeroVideoCanvas
                customVideoUrl={siteContent.heroVideo}
                posterUrl="/videos/hero-poster.webp"
                paused={videoPaused}
              />

              {/* Seamless Left-Edge Blend into Dark Left Pane (Leaves 90%+ Video Crystal Clear!) */}
              <div className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#0e1116] via-[#0e1116]/45 to-transparent" />
              {/* Soft Top Blend for Stacked Mobile/Tablet View */}
              <div className="pointer-events-none lg:hidden absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0e1116] via-[#0e1116]/40 to-transparent" />
              {/* Very Light Bottom Shelf Only Behind Floating Card */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

              {/* Pause / Play Video Toggle */}
              <button
                type="button"
                onClick={() => setVideoPaused((v) => !v)}
                aria-label={videoPaused ? "Play hero video" : "Pause hero video"}
                className="absolute right-3.5 top-3.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 hover:bg-black/70 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition cursor-pointer"
              >
                {videoPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                <span>{videoPaused ? "Play" : "Live"}</span>
              </button>

              {/* Floating Clean White Best Seller Spotlight Card */}
              {currentSpotlight && (
                <div className="absolute inset-x-3.5 sm:inset-x-5 bottom-3.5 sm:bottom-5 z-20">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/96 backdrop-blur-md p-2.5 sm:p-3 text-[#0e1116] shadow-2xl border border-white/80">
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
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c8161d]">
                            {currentSpotlight.badge || "Best Seller"}
                          </span>
                          {currentSpotlight.itemCode && (
                            <span className="font-mono text-[10px] font-bold text-slate-400">
                              #{currentSpotlight.itemCode}
                            </span>
                          )}
                        </div>
                        <div className="font-display text-xs sm:text-sm font-bold text-[#0e1116] truncate group-hover:text-[#c8161d] transition">
                          {currentSpotlight.name}
                        </div>
                        <div className="font-mono text-xs sm:text-sm font-extrabold text-[#0e1116] mt-0.5">
                          {formatLKR(currentSpotlight.priceLKR)}
                        </div>
                      </div>
                    </Link>

                    {/* Spotlight Cycle Dots + Arrow */}
                    <div className="flex flex-col items-end gap-1.5 shrink-0 pr-1">
                      <Link
                        href={`/shop/${currentSpotlight.slug}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0e1116] hover:bg-[#c8161d] text-white transition"
                        aria-label="View featured product"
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
                                  ? "w-4 bg-[#c8161d]"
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

      {/* 2. ENLARGED SCROLLING ELECTRONICS BRANDS MARQUEE */}
      <BrandMarquee brands={siteContent.brandMarquee} />

      {/* 3. "PICKED FOR YOU" CLEAN STUDIO PRODUCT SHOWCASE */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-8 sm:py-11">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-6">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0e1116]">
              Picked for you
            </h2>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { key: "featured", label: "Featured" },
                ...(offersLive && offerProducts.length > 0
                  ? [{ key: "offers", label: `Offers (${offerProducts.length})` }]
                  : []),
                { key: "new", label: "New Arrivals" },
                { key: "bestsellers", label: "Best Sellers" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setProductTab(t.key as typeof productTab)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                    effectiveProductTab === t.key
                      ? "bg-[#0e1116] text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:text-[#0e1116]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#c8161d] underline decoration-[#c8161d]/40 underline-offset-4 hover:decoration-[#c8161d] transition self-start sm:self-auto"
          >
            <span>All {activeProducts.length} products</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} layout="showcase" />
          ))}
        </div>
      </section>

      {/* 4. "DEPARTMENTS" ASYMMETRIC MODERN BENTO GRID */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-8 sm:pb-11">
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0e1116]">
            Departments
          </h2>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#c8161d] transition"
          >
            <span>Browse all</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-3.5">
          {bentoCards.map(({ cat, count, spanClass, theme }) => {
            const isDark = theme === "dark";
            const isCrimson = theme === "crimson";
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className={`${spanClass} group relative flex min-h-[138px] sm:min-h-[154px] flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5 transition-all duration-300 hover:-translate-y-0.5 ${
                  isDark
                    ? "bg-[#0e1116] text-white shadow-md hover:shadow-xl border border-white/10"
                    : isCrimson
                    ? "bg-[#c8161d] text-white shadow-md hover:shadow-xl hover:bg-[#b51218]"
                    : "bg-white text-[#0e1116] border border-slate-200/80 shadow-2xs hover:border-[#c8161d]/40 hover:shadow-md"
                }`}
              >
                {/* Top SKU Counter */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      isDark
                        ? "text-slate-400"
                        : isCrimson
                        ? "text-red-100/90"
                        : "text-slate-400"
                    }`}
                  >
                    {count} <span className="font-sans font-semibold text-[10px]">SKUs</span>
                  </span>
                  <ArrowRight
                    className={`h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 ${
                      isDark || isCrimson ? "text-white" : "text-[#c8161d]"
                    }`}
                  />
                </div>

                {/* Subtle Clean Product Visual Accent on Wide Bento Cards */}
                {(spanClass.includes("lg:col-span-4") || isDark || isCrimson) && (
                  <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-20 w-20 sm:h-24 sm:w-24 opacity-20 sm:opacity-25 group-hover:opacity-40 group-hover:scale-108 transition-all duration-500">
                    <img
                      src={cat.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className={`h-full w-full object-contain ${
                        isDark || isCrimson ? "rounded-xl bg-white/95 p-1.5" : "mix-blend-multiply"
                      }`}
                    />
                  </div>
                )}

                {/* Bottom Department Title */}
                <div className="relative z-10 max-w-[85%] pt-4">
                  <h3
                    className={`font-display text-sm sm:text-[15.5px] font-extrabold leading-snug ${
                      isDark || isCrimson
                        ? "text-white"
                        : "text-[#0e1116] group-hover:text-[#c8161d] transition"
                    }`}
                  >
                    {cat.name}
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. BOLD CRIMSON LIMITED-TIME OFFERS BAR (Hidden Globally When Offers Are Paused / On Hold) */}
      {offersLive && (
        <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-8 sm:pb-11">
          <div className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-gradient-to-r from-[#b81219] via-[#c8161d] to-[#dc1c24] px-6 sm:px-10 py-7 sm:py-9 text-white shadow-xl">
            <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-100">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{christmasPopup.badgeText || "Limited-time offers"}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  {christmasPopup.highlightText || christmasPopup.title}
                </h2>
                <p className="text-xs sm:text-sm text-red-50/90 max-w-xl">
                  {offerProducts.length > 0
                    ? `${offerProducts.length} offer products across electronics, solar, lighting and AC.`
                    : christmasPopup.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  href="/offers"
                  className="inline-flex items-center justify-center rounded-xl bg-white hover:bg-slate-100 px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0e1116] shadow-md transition"
                >
                  View all offers
                </Link>
                <button
                  type="button"
                  onClick={() => setChristmasModalOpen(true)}
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 px-4 py-3 text-xs font-bold text-white transition cursor-pointer"
                >
                  Preview banner
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. SPLIT DARK SERVICE CARD: "AC AND LIFT SERVICE IN NEGOMBO" */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-8 sm:pb-11">
        <div className="overflow-hidden rounded-[24px] sm:rounded-[28px] bg-[#0e1116] text-white shadow-xl border border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Copy & WhatsApp CTA */}
            <div className="lg:col-span-6 p-6 sm:p-9 lg:p-11 flex flex-col justify-center space-y-5">
              <div className="space-y-3">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  AC and lift service in Negombo
                </h2>
                <ol className="space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <li>1. Message the service desk with your unit and problem.</li>
                  <li>2. A technician visits for gas refilling, deep cleaning or PCB repair.</li>
                  <li>3. Lift and elevator installation and maintenance on request.</li>
                </ol>
              </div>

              <div className="space-y-3 pt-1">
                <a
                  href={buildWhatsAppUrl(
                    serviceWaNum,
                    "Hello Hands Holding Service Desk! I'd like to book an AC or lift service visit."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] hover:bg-[#16a34a] px-5 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-lg transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Book on WhatsApp · 072 204 2204</span>
                </a>

                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 hover:text-white transition"
                  >
                    <Wind className="h-3.5 w-3.5 text-sky-400" />
                    <span>AC Services &amp; Rates →</span>
                  </Link>
                  <Link
                    href="/services?mode=elevators"
                    className="inline-flex items-center gap-1.5 hover:text-white transition"
                  >
                    <Building2 className="h-3.5 w-3.5 text-red-400" />
                    <span>Elevator &amp; Lift Division →</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Clean Blended Service Visual */}
            <div className="relative lg:col-span-6 min-h-[250px] sm:min-h-[320px] bg-white overflow-hidden">
              <img
                src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/ac-service-repair.webp"
                alt="Hands Holding Certified AC Service & Repair Negombo"
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
              {/* Subtle Left Edge Feather Blend into Obsidian Panel */}
              <div className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0e1116] to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* 7. MODERNIZED SHOWROOM, PRODUCTS & PROJECTS GALLERY (BENTO EDITORIAL GRID) */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-8 sm:pb-11">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0e1116]">
              Showroom &amp; Products Gallery
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
              Inside Deen Junction, Negombo — real stock arrivals, lighting, robotics &amp; service
              work.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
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
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  galleryTab === tab
                    ? "bg-[#0e1116] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:text-[#0e1116]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Asymmetric Editorial Gallery Bento */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredGallery.map((item, idx) => {
            const isHeroTile = idx === 0 && filteredGallery.length >= 4;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#0e1116] text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer ${
                  isHeroTile
                    ? "col-span-2 aspect-[16/9] lg:aspect-auto lg:row-span-2"
                    : "aspect-[4/3]"
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/20 to-transparent" />
                <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition">
                  <Maximize2 className="h-3.5 w-3.5" />
                </div>
                <div className="absolute bottom-0 inset-x-0 p-3.5 sm:p-4">
                  <span className="inline-block rounded-md bg-white/15 backdrop-blur-md px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-red-200">
                    {item.category}
                  </span>
                  <h3
                    className={`mt-1.5 font-display font-bold text-white leading-snug line-clamp-2 ${
                      isHeroTile ? "text-base sm:text-xl" : "text-xs sm:text-sm"
                    }`}
                  >
                    {item.title}
                  </h3>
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

        <div className="mt-5 flex justify-end">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#c8161d] hover:underline"
          >
            <span>Open full gallery ({gallery.length} photos)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Optional Admin-Managed Promotional Banners (Clean Bento Pairing) */}
      {activeMidBanners.length > 0 && (
        <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-8 sm:pb-11">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeMidBanners.map((banner) => (
              <div
                key={banner.id}
                className="techno-card group overflow-hidden rounded-2xl sm:rounded-3xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-7 p-5 sm:p-6 space-y-2.5">
                    <span className="inline-block rounded-md bg-red-50 border border-red-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#c8161d]">
                      {banner.tag}
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0e1116] leading-snug">
                      {banner.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{banner.subtitle}</p>
                    <Link
                      href={banner.ctaLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e1116] hover:bg-[#c8161d] px-4 py-2 text-xs font-bold text-white transition"
                    >
                      <span>{banner.ctaText}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="sm:col-span-5 h-44 sm:h-full overflow-hidden bg-slate-100">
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

      {/* 8. BOTTOM 2-COLUMN CLEAN WHITE SHOWROOM & WHOLESALE CARDS */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-6 sm:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Visit the showroom */}
          <div className="techno-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0e1116]">
                Visit the showroom
              </h2>
              <div className="space-y-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#c8161d] shrink-0 mt-0.5" />
                  <span>{siteContent.address}</span>
                </p>
                <p className="flex items-center gap-2 font-mono text-xs sm:text-[13px] text-slate-700">
                  <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    Orders: 072 202 2402 · Landline: {siteContent.secondaryPhone}
                  </span>
                </p>
                <p className="flex items-center gap-2 text-slate-500">
                  <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>30-minute showroom pickup · {siteContent.openingHours}</span>
                </p>
              </div>
            </div>
            <div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0e1116] hover:text-[#c8161d] transition"
              >
                <span>Directions &amp; showroom contact</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Wholesale or urgent parts? */}
          <div className="techno-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0e1116]">
                Wholesale or urgent parts?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Cash on delivery in the Negombo area, bank transfer across all 25 districts.
                Delivery from{" "}
                <strong className="font-mono text-[#0e1116]">
                  {formatLKR(siteContent.deliveryRates.negombo)}
                </strong>
                .
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                orderWaNum,
                "Hello Hands Holding Orders Desk! I'd like to inquire about wholesale pricing or urgent spare parts."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] hover:bg-[#16a34a] px-5 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp the orders desk</span>
            </a>
          </div>
        </div>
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8161d] hover:bg-[#a81117] px-4 py-2 text-xs font-bold text-white"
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
