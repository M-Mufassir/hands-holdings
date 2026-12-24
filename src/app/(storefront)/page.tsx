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
  Copy,
  Check,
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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { HeroBannerShowcase } from "@/components/storefront/HeroBannerShowcase";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { GalleryItem } from "@/lib/types";

export default function HomePage() {
  const {
    categories,
    products,
    siteContent,
    christmasPopup,
    setChristmasModalOpen,
    offers,
    banners,
    gallery,
    applyPromoCode,
  } = useStore();

  const [productTab, setProductTab] = useState<"featured" | "christmas" | "new" | "bestsellers">(
    "featured"
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [galleryTab, setGalleryTab] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products]
  );

  const displayedProducts = useMemo(() => {
    if (productTab === "christmas") {
      return activeProducts.filter((p) => p.christmasDeal).slice(0, 8);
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
  }, [activeProducts, productTab]);

  const filteredGallery = useMemo(() => {
    const list =
      galleryTab === "All"
        ? gallery
        : gallery.filter((g) => g.category === galleryTab);
    return list.slice(0, 8);
  }, [gallery, galleryTab]);

  const heroBanners = useMemo(
    () => banners.filter((b) => b.active && b.position === "hero"),
    [banners]
  );

  const activeMidBanners = useMemo(
    () => banners.filter((b) => b.active && b.position === "mid_page"),
    [banners]
  );

  const activeOffers = useMemo(
    () => offers.filter((o) => o.active).slice(0, 3),
    [offers]
  );

  const handleCopyCode = (code: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    applyPromoCode(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2200);
  };

  return (
    <div className="overflow-x-hidden">
      {/* 1. ARCHITECTURAL EDITORIAL HERO */}
      <section className="relative bg-[#0d1117] text-white overflow-hidden">
        {/* Background texture + subtle crimson/obsidian light */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#d4181f]/18 blur-[120px]" />
          <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-emerald-600/12 blur-[120px]" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Brand Identity */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#d4181f] animate-pulse" />
                <span className="text-xs font-semibold tracking-wide text-slate-200">
                  {siteContent.heroBadge}
                </span>
              </div>

              <div className="pt-1">
                <HandsHoldingLogo variant="dark" className="mb-5 scale-105 origin-left" />
                <h1 className="font-display text-4xl sm:text-5xl xl:text-[54px] font-extrabold tracking-tight text-white leading-[1.08]">
                  {siteContent.heroTitle}{" "}
                  <span className="bg-gradient-to-r from-[#ff4d54] via-[#f87171] to-[#fbbf24] bg-clip-text text-transparent">
                    {siteContent.heroHighlight}
                  </span>
                </h1>
              </div>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {siteContent.heroSubtitle}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="shimmer-hover inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 hover:bg-white/15 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition"
                >
                  <Building2 className="h-4 w-4 text-red-400" />
                  <span>{siteContent.heroSecondaryCta}</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    siteContent.whatsappNumber,
                    "Hello Hands Holding! I'd like to inquire about your products & services."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
                {[
                  { value: "5,000+", label: "Electronics SKUs" },
                  { value: "3 Nations", label: "LK · Maldives · UAE" },
                  { value: "2 Years", label: "Official Warranties" },
                  { value: "Same-Day", label: "Negombo Dispatch" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="font-display text-xl sm:text-2xl font-extrabold text-white">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-medium text-slate-400 mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Official Banners Showcase */}
            <div className="lg:col-span-6 relative">
              <HeroBannerShowcase
                slides={heroBanners}
                christmasEnabled={christmasPopup.enabled}
                christmasHighlight={christmasPopup.highlightText}
                christmasCode={christmasPopup.promoCode}
                onOpenChristmas={() => setChristmasModalOpen(true)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. KEY FEATURES & VALUE ASSURANCE BAR */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 px-4 sm:px-6">
          {[
            {
              icon: Truck,
              title: "Island-Wide Express Delivery",
              desc: "Same-day Negombo dispatch & 1–3 day courier across all 25 districts.",
              accent: "text-[#d4181f] bg-red-50",
            },
            {
              icon: MessageCircle,
              title: "Instant WhatsApp Ordering",
              desc: "One-click SKU orders, quotes & technician advice on 072 204 2204.",
              accent: "text-emerald-700 bg-emerald-50",
            },
            {
              icon: ShieldCheck,
              title: "Genuine Brand Warranties",
              desc: "Authorized supplier for AKRA, BIXTON, SHARP, AKKO STAR & STMicro.",
              accent: "text-slate-900 bg-slate-100",
            },
            {
              icon: Building2,
              title: "B2B Engineering Excellence",
              desc: "Elevators, escalators, parking lifts & HVAC across LK, MV & U.A.E.",
              accent: "text-amber-700 bg-amber-50",
            },
          ].map((feat) => (
            <div key={feat.title} className="flex items-start gap-3.5 py-6 sm:px-5 first:sm:pl-0 last:sm:pr-0">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${feat.accent}`}>
                <feat.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#0d1117]">{feat.title}</h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY GRID */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
              Shop by Category
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
              Retail &amp; Wholesale Electrical Departments
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0d1117] hover:text-[#d4181f] transition"
          >
            <span>Browse All Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const count = activeProducts.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#d4181f]/40 hover:shadow-xl hover:shadow-slate-900/6"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-50 border border-slate-100 p-1.5">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#d4181f]">
                      {cat.shortTag}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">{count} Items</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#0d1117] group-hover:text-[#d4181f] transition">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS SHOWCASE WITH TABS */}
      <section className="bg-white border-y border-slate-200/80 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
                Flagship Catalog
              </span>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
                Top Electronics, Lighting &amp; Tools
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "featured", label: "Featured" },
                { key: "christmas", label: "Christmas Deals" },
                { key: "new", label: "New Arrivals" },
                { key: "bestsellers", label: "Best Sellers" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setProductTab(t.key as typeof productTab)}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0d1117] bg-white hover:bg-[#0d1117] px-7 py-3.5 text-sm font-bold text-[#0d1117] hover:text-white transition"
            >
              <span>View Complete Catalog ({activeProducts.length} Products)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. CHRISTMAS & SEASONAL OFFERS SPOTLIGHT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-16">
        <div className="relative overflow-hidden rounded-3xl border border-[#e8c56b]/35 bg-[#0a231c] text-white shadow-2xl">
          <img
            src={christmasPopup.bannerImage || "/images/banners/christmas-holiday-offer.webp"}
            alt="Christmas Sale Background"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061c15]/95 via-[#0a2920]/88 to-[#1a0a0d]/85" />

          <div className="relative z-10 p-7 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#e8c56b]/40 bg-[#e8c56b]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#f8df9b]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{christmasPopup.badgeText}</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                  {christmasPopup.title} —{" "}
                  <span className="text-[#f8df9b]">{christmasPopup.highlightText}</span>
                </h2>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                  {christmasPopup.subtitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setChristmasModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition cursor-pointer"
                  >
                    <Gift className="h-4 w-4" />
                    <span>Open Festive Voucher Popup</span>
                  </button>
                  <Link
                    href="/offers"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition"
                  >
                    <span>All Active Offers</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Active Voucher Cards */}
              <div className="lg:col-span-5 space-y-3">
                {activeOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/35 p-4 backdrop-blur-md"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#f8df9b]">
                        {offer.badge} • Until {offer.validUntil}
                      </span>
                      <h4 className="mt-0.5 font-display text-sm font-bold text-white truncate">
                        {offer.title}
                      </h4>
                      <p className="text-xs text-white/65 truncate">{offer.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(offer.code)}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#e8c56b]/60 bg-[#e8c56b]/15 hover:bg-[#e8c56b]/25 px-3 py-2 font-mono text-xs font-bold text-[#f8df9b] cursor-pointer transition"
                    >
                      {copiedCode === offer.code ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{offer.code}</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SHOP EXPLANATION & NEGOMBO SHOWROOM STORY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#d4181f]">
              <Store className="h-3.5 w-3.5" />
              <span>Inside Hands Holding Showroom</span>
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117] leading-tight">
              {siteContent.shopIntroTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {siteContent.shopIntroBody}
            </p>

            {/* 4 Pillars of our shop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {[
                {
                  icon: Cpu,
                  title: "School STEM & Makers",
                  desc: "Complete Arduino boards, sensors, robotics modules & project guidance.",
                },
                {
                  icon: Zap,
                  title: "Electrical & Lighting Hub",
                  desc: "LED lamps, solar lights, switches, breakers, cables & fan motors.",
                },
                {
                  icon: Wrench,
                  title: "Pro Repair Workshop Supply",
                  desc: "8000W spot welders, USB irons, Turbo MAP+ torches & semiconductors.",
                },
                {
                  icon: Truck,
                  title: "Flexible Delivery & Pickup",
                  desc: "Cash on delivery, bank deposit, WhatsApp order, or 30-min store pickup.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5"
                >
                  <item.icon className="h-5 w-5 text-[#d4181f] mb-2" />
                  <h4 className="font-display text-sm font-bold text-[#0d1117]">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0d1117]">
                <MapPin className="h-4 w-4 text-[#d4181f]" />
                {siteContent.address}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0d1117]">
                <Phone className="h-4 w-4 text-emerald-600" />
                {siteContent.secondaryPhone} / 072 204 2204
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg">
              <img
                src="/images/banners/hands-holding-flagship.webp"
                alt="Hands Holding Electronics & Robotics Official Banner"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src="/images/banners/electrical-new-arrivals.webp"
                  alt="Latest Electrical & Electronic Spare Parts"
                  className="h-48 w-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src="/images/services/ac-service-repair.webp"
                  alt="Hands Holding Certified AC Service & Repair"
                  className="h-48 w-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. COMMERCIAL ENGINEERING & SERVICES DIVISION (DARK ARCHITECTURAL BAND) */}
      <section className="bg-[#0d1117] text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-[#d4181f]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-red-300">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Sri Lanka · Maldives · U.A.E</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                Commercial Elevators, Escalators &amp; HVAC Engineering
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Beyond retail electronics, Hands Holding engineers, installs, modernizes, and
                maintains vertical transportation and climate control infrastructure for hotels,
                shopping malls, hospitals, and corporate towers across three countries.
              </p>

              <ul className="space-y-2.5 text-sm text-slate-200">
                {[
                  "Passenger, Panoramic & Hospital Elevators (MRL & Traction)",
                  "Commercial Escalators, Moving Travelators & Dumbwaiters",
                  "Automated Multi-Level Car Parking & Hydraulic Platforms",
                  "Commercial VRF/Chiller & Residential AC Service & Gas Refilling",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#d4181f] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-3 pt-3">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-3.5 text-sm font-bold text-white transition"
                >
                  <span>Explore Engineering Services</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services#quote"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 px-5 py-3.5 text-sm font-bold text-white transition"
                >
                  <span>Request B2B Quote</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Elevators & Escalators",
                  tag: "Turnkey Installation & AMC",
                  desc: "Machine-room-less passenger lifts, panoramic glass lifts, escalators & travelators built to EN-81 safety standards.",
                  img: "/images/services/commercial-elevators-escalators.webp",
                },
                {
                  title: "AC Servicing & Commercial HVAC",
                  tag: "24/7 Rapid Response",
                  desc: "Deep chemical cleaning, gas refilling, inverter PCB repairs, genuine spare parts & new split/VRF installations.",
                  img: "/images/services/ac-service-repair.webp",
                },
                {
                  title: "Automated Car Parking & Hydraulics",
                  tag: "Space Optimization",
                  desc: "Multi-tier mechanical car stackers, hydraulic scissor platforms, cargo lifts & hotel kitchen dumbwaiters.",
                  img: "/images/services/automated-car-parking.webp",
                },
                {
                  title: "Electronics & Electrical Supply",
                  tag: "Negombo · Malé · Dubai",
                  desc: "End-to-end engineering design, BOQ estimation, certified installation teams & wholesale spare parts supply chain.",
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
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-90"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                      {card.tag}
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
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
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-14 sm:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeMidBanners.map((banner) => (
              <div
                key={banner.id}
                className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-xl transition"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-7 p-6 sm:p-7 space-y-3">
                    <span className="inline-block rounded-md bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#d4181f]">
                      {banner.tag}
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-[#0d1117] leading-snug">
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
                  <div className="sm:col-span-5 h-52 sm:h-full overflow-hidden bg-slate-100">
                    <img
                      src={banner.image}
                      alt={banner.title}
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
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
              Visual Showcase
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
              Products, New Arrivals &amp; Engineering Gallery
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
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
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredGallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-left cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-85 group-hover:opacity-95 transition" />
              <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition">
                <Maximize2 className="h-3.5 w-3.5" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-300">
                  {item.category}
                </span>
                <h4 className="mt-0.5 font-display text-sm font-bold text-white leading-snug">
                  {item.title}
                </h4>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0d1117] hover:text-[#d4181f] transition"
          >
            <span>Open Full Gallery ({gallery.length} Photos)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 10. FINAL DELIVERY & WHATSAPP CTA BAND */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d1117] via-[#1a1f2c] to-[#7c0e13] p-8 sm:p-12 text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
                <Award className="h-4 w-4" />
                <span>Fast Island-Wide Dispatch &amp; B2B Support</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Need Bulk Wholesale Pricing, Urgent Spare Parts, or Same-Day Delivery?
              </h2>
              <p className="text-sm text-slate-300 max-w-2xl">
                Chat directly with our Negombo technical sales desk on WhatsApp or arrange doorstep
                delivery online. Free delivery island-wide on orders above{" "}
                <strong className="text-white">
                  {formatLKR(siteContent.deliveryRates.freeThreshold)}
                </strong>
                .
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  "Hello Hands Holding! I'd like to inquire about wholesale pricing / delivery."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp 072 204 2204</span>
              </a>
              <Link
                href="/contact"
                className="flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-6 py-3.5 text-sm font-bold text-white transition"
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
