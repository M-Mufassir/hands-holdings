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
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { HeroVideoCanvas } from "@/components/storefront/HeroVideoCanvas";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { GalleryItem } from "@/lib/types";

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
      {/* 1. CINEMATIC FULL-BLEED VIDEO BACKGROUND HERO (BOTTOM-ANCHORED HEADINGS) */}
      <section className="relative flex min-h-[76svh] sm:min-h-[82vh] lg:min-h-[86vh] w-full flex-col justify-end bg-[#090c11] text-white overflow-hidden">
        {/* Background Adaptive Video Canvas (Instant 35KB WebP Poster + VP9 WebM / Faststart MP4) */}
        <HeroVideoCanvas
          customVideoUrl={siteContent.heroVideo}
          posterUrl="/videos/hero-poster.webp"
          paused={videoPaused}
        />

        {/* Atmospheric Faded Gradient Layers so Video Shines Above & Text Reads Effortlessly Below */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090c11] via-[#090c11]/72 via-42% to-[#090c11]/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090c11]/85 via-[#090c11]/35 to-transparent" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#d4181f]/20 blur-[120px]" />

        {/* Subtle Top Utility Controls (Location Pill + Play/Pause Video) */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 pt-5 sm:pt-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 sm:px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#d4181f] animate-pulse shrink-0" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-white/90 truncate max-w-[230px] sm:max-w-none">
              {siteContent.heroBadge}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={videoPaused ? "Play background video" : "Pause background video"}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 hover:bg-black/70 px-3 py-1.5 text-[11px] font-semibold text-white/85 backdrop-blur-md transition cursor-pointer"
          >
            {videoPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span className="hidden sm:inline">{videoPaused ? "Play" : "Pause"}</span>
          </button>
        </div>

        {/* Spacer allowing the middle canvas to showcase the robotics-to-HH video reveal */}
        <div className="flex-1 min-h-[150px] sm:min-h-[210px] lg:min-h-[240px]" />

        {/* Bottom Content Layer */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 pb-8 sm:pb-12 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            {/* Left Bottom Headings & Primary CTAs */}
            <div className="lg:col-span-8 space-y-4 sm:space-y-5">
              <div className="hidden sm:block">
                <HandsHoldingLogo variant="dark" showTagline={true} />
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.08] drop-shadow-sm">
                {siteContent.heroTitle}{" "}
                <span className="bg-gradient-to-r from-[#ff4d54] via-[#f87171] to-[#fbbf24] bg-clip-text text-transparent">
                  {siteContent.heroHighlight}
                </span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-200/90 leading-relaxed max-w-2xl">
                {siteContent.heroSubtitle}
              </p>

              {/* Thumb-friendly CTA Row */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <Link
                  href="/shop"
                  className="shimmer-hover flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-red-950/50 transition"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white backdrop-blur-md transition"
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
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Direct</span>
                </a>
              </div>
            </div>

            {/* Right Bottom Glass Metrics & Offer Shortcut */}
            <div className="lg:col-span-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 rounded-2xl border border-white/12 bg-black/45 p-3.5 sm:p-4 backdrop-blur-md">
                {[
                  { value: "5,000+", label: "Electronics SKUs" },
                  { value: "3 Nations", label: "LK · Maldives · UAE" },
                  { value: "2 Years", label: "Official Warranty" },
                  { value: "Same-Day", label: "Negombo Dispatch" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl bg-white/5 px-3 py-2">
                    <div className="font-display text-base sm:text-lg font-extrabold text-white">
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
                  className="flex w-full items-center justify-between gap-2.5 rounded-2xl border border-[#e8c56b]/40 bg-gradient-to-r from-[#0c3b2e]/90 to-[#1a0d10]/90 px-4 py-2.5 text-left backdrop-blur-md hover:border-[#e8c56b]/70 transition cursor-pointer"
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

      {/* 2. KEY FEATURES & VALUE ASSURANCE BAR (2x2 on mobile, 4-col on desktop) */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4 gap-px bg-slate-100">
          {[
            {
              icon: Truck,
              title: "Island-Wide Delivery",
              desc: "Same-day Negombo dispatch & 1–3 day courier island-wide.",
              accent: "text-[#d4181f] bg-red-50",
            },
            {
              icon: MessageCircle,
              title: "WhatsApp Ordering",
              desc: "One-click SKU orders & technician help on 072 204 2204.",
              accent: "text-emerald-700 bg-emerald-50",
            },
            {
              icon: ShieldCheck,
              title: "Official Warranties",
              desc: "Authorized AKRA, BIXTON, SHARP, AKKO STAR & STMicro stock.",
              accent: "text-slate-900 bg-slate-100",
            },
            {
              icon: Building2,
              title: "B2B Engineering",
              desc: "Elevators, escalators & HVAC across LK, MV & U.A.E.",
              accent: "text-amber-700 bg-amber-50",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 bg-white p-3.5 sm:p-5"
            >
              <div
                className={`flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl ${feat.accent}`}
              >
                <feat.icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h3 className="font-display text-xs sm:text-sm font-bold text-[#0d1117]">
                  {feat.title}
                </h3>
                <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY GRID — 2-Col Vertical Cards on Mobile, Horizontal on Tablet+ */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-10 sm:py-16">
        <div className="flex items-end justify-between gap-3 mb-5 sm:mb-8">
          <div>
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
              Shop by Category
            </span>
            <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-[#0d1117]">
              Retail &amp; Wholesale Departments
            </h2>
          </div>
          <Link
            href="/shop"
            className="shrink-0 inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#d4181f] sm:text-[#0d1117] hover:text-[#d4181f] transition"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
          {categories.map((cat) => {
            const count = activeProducts.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group relative flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/90 bg-white p-2.5 sm:p-4 transition-all duration-300 sm:hover:-translate-y-1 hover:border-[#d4181f]/40 hover:shadow-xl hover:shadow-slate-900/6"
              >
                <div className="aspect-[16/11] sm:aspect-square w-full sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-lg sm:rounded-xl bg-slate-50 border border-slate-100 p-1.5">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-108"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between sm:justify-start gap-1.5">
                    <span className="rounded-md bg-red-50 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#d4181f] truncate">
                      {cat.shortTag}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-mono text-slate-400 shrink-0">
                      {count} Items
                    </span>
                  </div>
                  <h3 className="mt-1 sm:mt-1.5 font-display text-xs sm:text-base font-bold text-[#0d1117] group-hover:text-[#d4181f] transition leading-snug line-clamp-2">
                    {cat.name}
                  </h3>
                  <p className="mt-1 hidden sm:line-clamp-2 text-xs text-slate-500 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS SHOWCASE — 2-Column Mobile Grid */}
      <section className="bg-white border-y border-slate-200/80 py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
                Flagship Catalog
              </span>
              <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-[#0d1117]">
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
                  className={`shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    productTab === t.key
                      ? "bg-[#0d1117] text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0d1117]"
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

          <div className="mt-8 sm:mt-10 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0d1117] bg-white hover:bg-[#0d1117] px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-[#0d1117] hover:text-white transition"
            >
              <span>Browse Complete Shop ({activeProducts.length} Products)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. SPECIAL OFFERS BANNER SPOTLIGHT (NO COUPONS — DIRECT OFFER BANNER & PRODUCTS) */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-10 sm:py-16">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#e8c56b]/35 bg-[#0a1d17] text-white shadow-2xl">
          <img
            src={christmasPopup.bannerImage || "/images/banners/christmas-holiday-offer.webp"}
            alt={christmasPopup.title || "Special Seasonal Offers"}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071510]/95 via-[#0a211a]/82 to-[#090d12]/70" />

          <div className="relative z-10 p-5 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
              <div className="lg:col-span-7 space-y-3 sm:space-y-4">
                {christmasPopup.badgeText && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#e8c56b]/40 bg-[#e8c56b]/15 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#f8df9b]">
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
                    className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg transition"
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
                    className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/40 hover:bg-black/55 p-3 backdrop-blur-md transition"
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
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-10 shadow-xs">
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#d4181f]">
              <Store className="h-3.5 w-3.5" />
              <span>Inside Hands Holding Showroom</span>
            </span>
            <h2 className="font-display text-xl sm:text-3xl font-extrabold text-[#0d1117] leading-tight">
              {siteContent.shopIntroTitle}
            </h2>
            <p className="text-xs sm:text-[15px] text-slate-600 leading-relaxed">
              {siteContent.shopIntroBody}
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 pt-1">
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
                  className="rounded-xl sm:rounded-2xl border border-slate-100 bg-slate-50/80 p-3 sm:p-3.5"
                >
                  <item.icon className="h-4 w-4 sm:h-5 sm:w-5 text-[#d4181f] mb-1.5" />
                  <h4 className="font-display text-xs sm:text-sm font-bold text-[#0d1117]">
                    {item.title}
                  </h4>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0d1117]">
                <MapPin className="h-4 w-4 text-[#d4181f] shrink-0" />
                {siteContent.address}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0d1117]">
                <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                {siteContent.secondaryPhone} / 072 204 2204
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg">
              <img
                src="/images/banners/hands-holding-flagship.webp"
                alt="Hands Holding Electronics & Robotics Official Banner"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src="/images/banners/electrical-new-arrivals.webp"
                  alt="Latest Electrical & Electronic Spare Parts"
                  loading="lazy"
                  className="h-36 sm:h-48 w-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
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

      {/* 7. COMMERCIAL ENGINEERING & SERVICES DIVISION */}
      <section className="bg-[#0d1117] text-white py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-[#d4181f]/15 px-3.5 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-red-300">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-white transition"
                >
                  <span>Explore Engineering</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services#quote"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 px-5 py-3 text-xs sm:text-sm font-bold text-white transition"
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
                  className="group relative overflow-hidden rounded-2xl border border-white/12 bg-slate-900/90 hover:border-[#d4181f]/60 transition"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={card.img}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-90"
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
        <section className="mx-auto max-w-7xl px-3 sm:px-6 pt-10 sm:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {activeMidBanners.map((banner) => (
              <div
                key={banner.id}
                className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-xl transition"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-7 p-5 sm:p-7 space-y-2.5 sm:space-y-3">
                    <span className="inline-block rounded-md bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#d4181f]">
                      {banner.tag}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0d1117] leading-snug">
                      {banner.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {banner.subtitle}
                    </p>
                    <Link
                      href={banner.ctaLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d1117] hover:bg-[#d4181f] px-4 py-2.5 text-xs font-bold text-white transition"
                    >
                      <span>{banner.ctaText}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="sm:col-span-5 h-48 sm:h-full overflow-hidden bg-slate-100">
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

      {/* 9. INTERACTIVE PRODUCTS & SHOWROOM GALLERY — 2-Col Mobile */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 py-10 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
              Visual Showcase
            </span>
            <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-[#0d1117]">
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
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  galleryTab === tab
                    ? "bg-[#d4181f] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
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
              className="group relative aspect-[4/3] overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200 bg-slate-900 text-left cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-85 group-hover:opacity-95 transition" />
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
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0d1117] hover:text-[#d4181f] transition"
          >
            <span>Open Full Gallery ({gallery.length} Photos)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 10. FINAL DELIVERY & WHATSAPP CTA BAND */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-4">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#0d1117] via-[#1a1f2c] to-[#7c0e13] p-6 sm:p-12 text-white shadow-xl">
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
            className="animate-fade-scale relative max-w-4xl w-full overflow-hidden rounded-3xl bg-[#0d1117] border border-white/15 shadow-2xl"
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
