"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  MessageCircle,
  Globe2,
  Gift,
  Building2,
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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HeroVideoCanvas } from "@/components/storefront/HeroVideoCanvas";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { GalleryItem } from "@/lib/types";

const TECHNO_TICKER_ITEMS = [
  "SHARP 12,000 BTU AIR CONDITIONERS",
  "AKRA 50W SOLAR LIGHTING",
  "8000W PULSE SPOT WELDERS",
  "ARDUINO & SCHOOL ROBOTICS",
  "BIXTON LED SERIES",
  "ELEVATORS & ESCALATORS",
  "AUTOMATED CAR PARKING",
  "SRI LANKA · MALDIVES · U.A.E",
  "SAME-DAY NEGOMBO DISPATCH",
];

export default function HomePage() {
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

  const [productTab, setProductTab] = useState<"featured" | "offers" | "new" | "bestsellers">(
    "featured"
  );
  const [galleryTab, setGalleryTab] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products]
  );

  const offerProducts = useMemo(
    () => activeProducts.filter((p) => p.christmasDeal),
    [activeProducts]
  );

  const displayedProducts = useMemo(() => {
    if (productTab === "offers") {
      return offerProducts.slice(0, 8);
    }
    if (productTab === "new") {
      return activeProducts
        .filter((p) => p.badge?.toLowerCase().includes("new"))
        .concat(activeProducts)
        .filter((v, idx, arr) => arr.findIndex((x) => x.id === v.id) === idx)
        .slice(0, 8);
    }
    if (productTab === "bestsellers") {
      return [...activeProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 8);
    }
    return activeProducts.filter((p) => p.featured).slice(0, 8);
  }, [activeProducts, offerProducts, productTab]);

  const filteredGallery = useMemo(() => {
    const list =
      galleryTab === "All" ? gallery : gallery.filter((g) => g.category === galleryTab);
    return list.slice(0, 8);
  }, [gallery, galleryTab]);

  const activeMidBanners = useMemo(
    () => banners.filter((b) => b.active && b.position === "mid_page"),
    [banners]
  );

  const toggleVideoPlayback = () => {
    setVideoPaused((prev) => !prev);
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. CRYSTAL-CLEAR VIDEO HERO CANVAS (MINIMAL BOTTOM BLEND ONLY) */}
      <section className="relative flex min-h-[78svh] sm:min-h-[85vh] lg:min-h-[90vh] w-full flex-col justify-end bg-[#080b10] text-white overflow-hidden">
        {/* Background Adaptive Video Canvas — 100% Vivid & Unobscured in Center/Top */}
        <HeroVideoCanvas
          customVideoUrl={siteContent.heroVideo}
          posterUrl="/videos/hero-poster.webp"
          paused={videoPaused}
        />

        {/* Light Localized Top Hairline & Minimal Bottom Fade Shelf Only (Leaves Middle Video Clear!) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] sm:h-[44%] bg-gradient-to-t from-[#080b10]/94 via-[#080b10]/48 to-transparent" />

        {/* Subtle Top Utility Controls */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 pt-4 sm:pt-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 sm:px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#d4181f] animate-pulse shrink-0" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-white truncate max-w-[230px] sm:max-w-none">
              {siteContent.heroBadge}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={videoPaused ? "Play background video" : "Pause background video"}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 hover:bg-black/65 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition cursor-pointer"
          >
            {videoPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span className="hidden sm:inline">{videoPaused ? "Play" : "Pause"}</span>
          </button>
        </div>

        {/* Generous Open Video Viewing Window so the Robot Assembly & HH Logo Shine Clearly */}
        <div className="flex-1 min-h-[210px] sm:min-h-[270px] lg:min-h-[340px]" />

        {/* Compact Bottom Layer — Headings, CTAs & Sleek Glass Metrics */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 pb-7 sm:pb-10 lg:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end">
            {/* Left Bottom Headings & Primary CTAs */}
            <div className="lg:col-span-8 space-y-3 sm:space-y-4">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.06] drop-shadow-[0_3px_14px_rgba(0,0,0,0.75)]">
                {siteContent.heroTitle}{" "}
                <span className="bg-gradient-to-r from-[#ff4d54] via-[#fb7185] to-[#fbbf24] bg-clip-text text-transparent">
                  {siteContent.heroHighlight}
                </span>
              </h1>

              <p className="text-xs sm:text-base text-slate-100/95 leading-relaxed max-w-2xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                {siteContent.heroSubtitle}
              </p>

              {/* Thumb-friendly CTA Row */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <Link
                  href="/shop"
                  className="shimmer-hover flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-red-950/60 ring-1 ring-white/20 transition"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-black/45 hover:bg-black/65 px-4 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white backdrop-blur-md transition"
                >
                  <Building2 className="h-4 w-4 text-red-400 shrink-0" />
                  <span>{siteContent.heroSecondaryCta}</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    siteContent.whatsappNumber,
                    "Hello Hands Holding! I'd like to inquire about your products & services."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg ring-1 ring-white/15 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Direct</span>
                </a>
              </div>
            </div>

            {/* Right Bottom Glass Metrics & Offer Shortcut */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/20 bg-black/50 p-3 backdrop-blur-md shadow-xl">
                {[
                  { value: "5,000+", label: "Electronics SKUs" },
                  { value: "3 Nations", label: "LK · Maldives · UAE" },
                  { value: "2 Years", label: "Official Warranty" },
                  { value: "Same-Day", label: "Negombo Dispatch" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/10 bg-white/8 px-3 py-2"
                  >
                    <div className="font-display text-sm sm:text-base font-extrabold text-white">
                      {stat.value}
                    </div>
                    <div className="text-[10px] sm:text-[11px] font-medium text-slate-300">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {christmasPopup.enabled && (
                <button
                  type="button"
                  onClick={() => setChristmasModalOpen(true)}
                  className="flex w-full items-center justify-between gap-2.5 rounded-2xl border border-[#e8c56b]/45 bg-gradient-to-r from-[#0c3b2e]/90 to-[#1f0d12]/90 px-4 py-2.5 text-left backdrop-blur-md hover:border-[#e8c56b]/80 transition cursor-pointer shadow-lg"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Gift className="h-4 w-4 text-[#f8df9b] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-[#f8df9b]">
                        Special Offers Live
                      </div>
                      <div className="truncate text-xs font-bold text-white">
                        {christmasPopup.title} • {christmasPopup.highlightText}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#f8df9b] shrink-0" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* TECHNO MARQUEE TICKER STRIP (Bridges Hero into Page with High-Tech Energy) */}
      <div className="relative overflow-hidden border-y border-slate-700/80 bg-[#0b1019] py-3 text-white">
        <div className="animate-marquee items-center gap-8">
          {[...TECHNO_TICKER_ITEMS, ...TECHNO_TICKER_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 font-mono text-[11px] sm:text-xs font-bold tracking-[0.16em] text-slate-200 whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#d4181f] shadow-[0_0_8px_#d4181f]" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. KEY FEATURES & VALUE ASSURANCE BAR (Shaded Outlined Cards on Diagonal Techno Stripes) */}
      <section className="bg-techno-stripes-light border-b border-slate-300/80 py-6 sm:py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 px-3 sm:px-6">
          {[
            {
              icon: Truck,
              title: "Island-Wide Delivery",
              desc: "Same-day Negombo dispatch & 1–3 day courier island-wide.",
              accent: "text-[#d4181f] bg-red-100/90 border-red-200",
            },
            {
              icon: MessageCircle,
              title: "WhatsApp Ordering",
              desc: "One-click SKU orders & technician help on 072 204 2204.",
              accent: "text-emerald-700 bg-emerald-100/90 border-emerald-200",
            },
            {
              icon: ShieldCheck,
              title: "Official Warranties",
              desc: "Authorized AKRA, BIXTON, SHARP, AKKO STAR & STMicro stock.",
              accent: "text-slate-900 bg-slate-200/90 border-slate-300",
            },
            {
              icon: Building2,
              title: "B2B Engineering",
              desc: "Elevators, escalators & HVAC across LK, MV & U.A.E.",
              accent: "text-amber-800 bg-amber-100/90 border-amber-200",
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
                <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY GRID (Blueprint Grid Canvas + Shaded Outlined Cards) */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-8 sm:py-12">
        <div className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-red-100/90 border border-red-200 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4141b]">
              Shop by Category
            </span>
            <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
              Retail &amp; Wholesale Departments
            </h2>
          </div>
          <Link
            href="/shop"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:border-[#d4181f] hover:text-[#d4181f] px-3 sm:px-4 py-2 text-xs font-bold text-[#0a0e16] shadow-xs transition"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {categories.map((cat) => {
            const count = activeProducts.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="techno-card group relative flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 overflow-hidden rounded-xl sm:rounded-2xl p-2.5 sm:p-4 sm:hover:-translate-y-1"
              >
                <div className="product-stage-bg aspect-[16/11] sm:aspect-square w-full sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-lg sm:rounded-xl border border-slate-300/80 p-1.5">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-contain drop-shadow-sm transition-transform duration-500 group-hover:scale-108"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between sm:justify-start gap-1.5">
                    <span className="rounded-md bg-red-100/90 border border-red-200/80 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#c4141b] truncate">
                      {cat.shortTag}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 shrink-0">
                      {count} SKUs
                    </span>
                  </div>
                  <h3 className="mt-1 sm:mt-1.5 font-display text-xs sm:text-base font-extrabold text-[#0a0e16] group-hover:text-[#d4181f] transition leading-snug line-clamp-2">
                    {cat.name}
                  </h3>
                  <p className="mt-1 hidden sm:line-clamp-2 text-xs text-slate-600 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS SHOWCASE (Diagonal Metallic Stripe Band + Outlined Cards) */}
      <section className="bg-techno-stripes-light border-y border-slate-300/90 py-9 sm:py-14">
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0a0e16] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                Flagship Catalog
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0a0e16]">
                Top Electronics, Lighting &amp; Tools
              </h2>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {[
                { key: "featured", label: "Featured" },
                { key: "offers", label: `Special Offers (${offerProducts.length})` },
                { key: "new", label: "New Arrivals" },
                { key: "bestsellers", label: "Best Sellers" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setProductTab(t.key as typeof productTab)}
                  className={`shrink-0 rounded-xl border px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    productTab === t.key
                      ? "border-[#0a0e16] bg-[#0a0e16] text-white shadow-md"
                      : "border-slate-300 bg-white/90 text-slate-700 hover:border-slate-400 hover:bg-white hover:text-[#0a0e16]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0a0e16] bg-[#0a0e16] hover:bg-[#d4181f] hover:border-[#d4181f] px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-md transition"
            >
              <span>Browse Complete Shop ({activeProducts.length} Products)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. SPECIAL OFFERS BANNER SPOTLIGHT (NO COUPONS — DIRECT OFFER BANNER & PRODUCTS) */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-8 sm:py-12">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[#e8c56b]/45 bg-[#0a1d17] text-white shadow-2xl">
          <img
            src={christmasPopup.bannerImage || "/images/banners/christmas-holiday-offer.webp"}
            alt={christmasPopup.title || "Special Seasonal Offers"}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071510]/94 via-[#0a211a]/80 to-[#090d12]/72" />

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

      {/* 6. SHOP EXPLANATION & NEGOMBO SHOWROOM STORY */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-9 sm:pb-12">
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
                  desc: "COD, bank deposit, WhatsApp or 30-min pickup.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl sm:rounded-2xl border border-slate-300/80 bg-gradient-to-br from-white to-slate-100/90 p-3 sm:p-3.5 shadow-2xs"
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
                {siteContent.secondaryPhone} / 072 204 2204
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <div className="overflow-hidden rounded-2xl border-2 border-slate-300/90 bg-slate-950 shadow-lg">
              <img
                src="/images/banners/hands-holding-flagship.webp"
                alt="Hands Holding Electronics & Robotics Official Banner"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="overflow-hidden rounded-2xl border-2 border-slate-300/90 bg-slate-100 shadow-sm">
                <img
                  src="/images/banners/electrical-new-arrivals.webp"
                  alt="Latest Electrical & Electronic Spare Parts"
                  loading="lazy"
                  className="h-36 sm:h-48 w-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border-2 border-slate-300/90 bg-slate-100 shadow-sm">
                <img
                  src="/images/services/ac-service-repair.webp"
                  alt="Hands Holding Certified AC Service & Repair"
                  loading="lazy"
                  className="h-36 sm:h-48 w-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. COMMERCIAL ENGINEERING & SERVICES DIVISION (DEEP CARBON TECHNO GRID BAND) */}
      <section className="bg-techno-dark border-y-2 border-[#d4181f]/50 text-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-[#d4181f]/18 px-3.5 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-red-300">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Sri Lanka · Maldives · U.A.E</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
                Commercial Elevators, Escalators &amp; HVAC Engineering
              </h2>
              <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
                Beyond retail electronics, Hands Holding engineers, installs, modernizes, and
                maintains vertical transportation and climate control infrastructure for hotels,
                shopping malls, hospitals, and corporate towers across three countries.
              </p>

              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {[
                  "Passenger, Panoramic & Hospital Elevators (MRL & Traction)",
                  "Commercial Escalators, Moving Travelators & Dumbwaiters",
                  "Automated Multi-Level Car Parking & Hydraulic Platforms",
                  "Commercial VRF/Chiller & Residential AC Service & Gas Refilling",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#d4181f] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-2">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg ring-1 ring-white/15 transition"
                >
                  <span>Explore Engineering</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services#quote"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-500/60 bg-white/8 hover:bg-white/15 px-5 py-3 text-xs sm:text-sm font-bold text-white transition"
                >
                  <span>Request B2B Quote</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
              {[
                {
                  title: "Elevators & Escalators",
                  tag: "Turnkey Install & AMC",
                  desc: "MRL passenger lifts, panoramic glass lifts & escalators to EN-81 safety.",
                  img: "/images/services/commercial-elevators-escalators.webp",
                },
                {
                  title: "AC & Commercial HVAC",
                  tag: "24/7 Rapid Response",
                  desc: "Deep cleaning, gas refilling, inverter PCB repairs & split/VRF installs.",
                  img: "/images/services/ac-service-repair.webp",
                },
                {
                  title: "Car Parking & Hydraulics",
                  tag: "Space Optimization",
                  desc: "Multi-tier mechanical car stackers, hydraulic platforms & dumbwaiters.",
                  img: "/images/services/automated-car-parking.webp",
                },
                {
                  title: "Electrical Spare Supply",
                  tag: "Negombo · Malé · Dubai",
                  desc: "BOQ estimation, certified install teams & wholesale spare parts chain.",
                  img: "/images/banners/electrical-new-arrivals.webp",
                },
              ].map((card) => (
                <Link
                  key={card.title}
                  href="/services"
                  className="techno-card-dark group relative overflow-hidden rounded-2xl sm:hover:-translate-y-1"
                >
                  <div className="aspect-[16/10] overflow-hidden border-b border-white/10">
                    <img
                      src={card.img}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-95"
                    />
                  </div>
                  <div className="p-3 sm:p-4">
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-red-400">
                      {card.tag}
                    </span>
                    <h3 className="mt-0.5 sm:mt-1 font-display text-xs sm:text-base font-bold text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1 hidden sm:line-clamp-2 text-xs text-slate-400 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. ADMIN-MANAGED PROMOTIONAL BANNERS */}
      {activeMidBanners.length > 0 && (
        <section className="bg-techno-stripes-light border-b border-slate-300/80 py-9 sm:py-12">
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
                  <div className="sm:col-span-5 h-48 sm:h-full overflow-hidden bg-slate-200 border-t sm:border-t-0 sm:border-l border-slate-300/80">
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

      {/* 9. INTERACTIVE PRODUCTS & SHOWROOM GALLERY */}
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
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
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
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {filteredGallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl sm:rounded-2xl border-2 border-slate-400/60 hover:border-[#d4181f] bg-slate-900 text-left shadow-md hover:shadow-xl transition cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/20 to-transparent opacity-90 group-hover:opacity-95 transition" />
              <div className="absolute top-2.5 right-2.5 hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition">
                <Maximize2 className="h-3.5 w-3.5" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-4">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-red-300">
                  {item.category}
                </span>
                <h4 className="mt-0.5 font-display text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2">
                  {item.title}
                </h4>
              </div>
            </button>
          ))}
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

      {/* 10. FINAL DELIVERY & WHATSAPP CTA BAND */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-4">
        <div className="bg-techno-dark relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[#d4181f]/45 p-6 sm:p-11 text-white shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-amber-300">
                <Award className="h-4 w-4" />
                <span>Fast Island-Wide Dispatch &amp; B2B Support</span>
              </div>
              <h2 className="font-display text-xl sm:text-3xl font-extrabold">
                Need Wholesale Pricing, Urgent Spare Parts, or Same-Day Delivery?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Chat directly with our Negombo sales desk on WhatsApp or arrange doorstep delivery
                online. Free delivery island-wide on orders above{" "}
                <strong className="text-white">
                  {formatLKR(siteContent.deliveryRates.freeThreshold)}
                </strong>
                .
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  "Hello Hands Holding! I'd like to inquire about wholesale pricing / delivery."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp 072 204 2204</span>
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
              <h3 className="mt-1 font-display text-lg font-bold">{lightboxItem.title}</h3>
              <p className="mt-1 text-sm text-slate-300">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
