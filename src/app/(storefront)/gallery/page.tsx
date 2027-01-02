"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Camera,
  MessageCircle,
  Search,
  ArrowUpRight,
  MapPin,
  Layers,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { MasonryGallery } from "@/components/storefront/MasonryGallery";
import { buildWhatsAppUrl } from "@/lib/utils";

const TABS = [
  "All",
  "Showroom & Arrivals",
  "Lighting & Cooling",
  "Tools & Robotics",
  "Engineering & AC",
] as const;

const TAB_DOT: Record<string, string> = {
  "Showroom & Arrivals": "bg-cyan-300",
  "Lighting & Cooling": "bg-cyan-300",
  "Tools & Robotics": "bg-cyan-300",
  "Engineering & AC": "bg-cyan-300",
};

export default function GalleryPage() {
  const { gallery, siteContent } = useStore();
  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: gallery.length };
    for (const item of gallery) counts[item.category] = (counts[item.category] || 0) + 1;
    return counts;
  }, [gallery]);

  const items = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return gallery.filter((g) => {
      if (activeTab !== "All" && g.category !== activeTab) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.caption.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [gallery, activeTab, searchQuery]);

  // Hero collage: three overlapping frames, each a different size/tilt
  const collage = useMemo(() => gallery.slice(0, 3), [gallery]);

  const current = lightboxIndex !== null ? items[lightboxIndex] ?? null : null;

  const goPrev = useCallback(() => {
    if (!items.length) return;
    setLightboxIndex((p) => (p === null ? 0 : (p - 1 + items.length) % items.length));
  }, [items.length]);
  const goNext = useCallback(() => {
    if (!items.length) return;
    setLightboxIndex((p) => (p === null ? 0 : (p + 1) % items.length));
  }, [items.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, goPrev, goNext]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - (e.changedTouches[0]?.clientX ?? touchStartX.current);
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta > 0) goNext();
    else goPrev();
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-white">
      {/* ===== HERO: editorial headline + overlapping uneven collage ===== */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0a0f1a]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 12% 20%, rgba(225,29,46,0.22), transparent 42%), radial-gradient(circle at 88% 70%, rgba(34,211,238,0.14), transparent 44%)",
          }}
        />
        <div className="relative mx-auto max-w-[1800px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] pl-2 pr-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-slate-200">
              <img
                src="/images/brand/hands-holding-icon-dark.webp"
                alt="Hands Holding"
                className="h-4 w-4 object-contain"
              />
              {siteContent.pageCopy?.galleryBadge || "Projects & Work • Negombo"}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.04] tracking-tight">
              {siteContent.pageCopy?.galleryTitle || "Showroom, Products & Technical Gallery"}
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
              {siteContent.pageCopy?.gallerySubtitle ||
                "A living wall of our Negombo showroom, new arrivals, robotics kits and certified technical work. Tap any frame to explore."}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2 text-xs font-bold">
                <Layers className="h-4 w-4 text-[#ff5a67]" />
                <span className="font-mono">{String(gallery.length).padStart(2, "0")}</span>
                <span className="text-slate-400 font-medium">frames</span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2 text-xs font-bold">
                <MapPin className="h-4 w-4 text-cyan-300" />
                Deen Junction, Negombo
              </span>
            </div>
          </div>

          {/* Overlapping collage */}
          <div className="lg:col-span-5 relative hidden sm:block h-[300px] lg:h-[360px]">
            {collage[0] && (
              <div className="absolute left-[4%] top-[6%] h-[64%] w-[52%] overflow-hidden rounded-2xl ring-1 ring-white/15 shadow-2xl -rotate-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collage[0].image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl opacity-60"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collage[0].image}
                  alt={collage[0].title}
                  className="relative h-full w-full object-contain p-2"
                />
              </div>
            )}
            {collage[1] && (
              <div className="absolute right-[2%] top-0 h-[46%] w-[40%] overflow-hidden rounded-2xl ring-1 ring-white/15 shadow-2xl rotate-3 bg-[#e8edf5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collage[1].image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl opacity-60"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collage[1].image}
                  alt={collage[1].title}
                  className="relative h-full w-full object-contain p-2"
                />
              </div>
            )}
            {collage[2] && (
              <div className="absolute right-[10%] bottom-0 h-[48%] w-[58%] overflow-hidden rounded-2xl ring-1 ring-[#ff4d5a]/50 shadow-[0_24px_50px_-14px_rgba(225,29,46,0.55)] rotate-1 bg-[#e8edf5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collage[2].image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl opacity-60"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collage[2].image}
                  alt={collage[2].title}
                  className="relative h-full w-full object-contain p-2"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== FILTER DOCK ===== */}
      <div className="sticky top-[60px] sm:top-[70px] z-30 border-b border-white/10 bg-[#0a0f1a]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1800px] px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setLightboxIndex(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer border ${
                    active
                      ? "bg-[#E11D2E] border-[#E11D2E] text-white shadow-[0_8px_22px_-8px_rgba(225,29,46,0.7)]"
                      : "bg-white/[0.04] border-white/12 text-slate-200 hover:border-white/35 hover:bg-white/[0.08]"
                  }`}
                >
                  {tab !== "All" && (
                    <span className={`h-1.5 w-1.5 rounded-full ${TAB_DOT[tab]}`} />
                  )}
                  <span>{tab}</span>
                  <span className={`font-mono text-[10px] ${active ? "text-white/80" : "text-slate-400"}`}>
                    {categoryCounts[tab] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="relative md:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search the gallery…"
              className="w-full rounded-full border border-white/12 bg-white/[0.05] pl-9 pr-4 py-2 text-xs font-medium text-white placeholder:text-slate-400 focus:border-[#ff4d5a] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* ===== MASONRY ===== */}
      <section className="mx-auto max-w-[1800px] px-3.5 sm:px-6 lg:px-8 py-8 sm:py-12">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
            <Camera className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 font-display text-lg font-extrabold">No frames found</h3>
            <p className="mt-1 text-sm text-slate-400">Try another category or clear the search.</p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl bg-[#E11D2E] px-5 py-2.5 text-xs font-extrabold cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <MasonryGallery items={items} onOpen={setLightboxIndex} />
        )}

        <div className="mt-10 sm:mt-14 md:mr-16 relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-r from-[#141b2b] via-[#1a1524] to-[#2a0f16] p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold">
              Want to see it in person?
            </h2>
            <p className="mt-1 text-sm text-slate-300 max-w-xl">
              Visit our Negombo showroom or message us — we reply fast on WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E11D2E] hover:bg-[#ff2a3c] px-5 py-3 text-xs sm:text-sm font-extrabold transition"
            >
              <MapPin className="h-4 w-4" />
              Get directions
            </Link>
            <a
              href={buildWhatsAppUrl(siteContent.whatsappNumber, "Hello Hands Holding! I'd like to visit your showroom.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] hover:bg-white/[0.16] px-5 py-3 text-xs sm:text-sm font-extrabold transition"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      {/* ===== LIGHTBOX ===== */}
      {current && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex flex-col"
          onClick={() => setLightboxIndex(null)}
        >
          {/* blurred ambient backdrop */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.image}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-125 blur-3xl opacity-25"
          />
          <div
            className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider">
                <span className={`h-1.5 w-1.5 rounded-full ${TAB_DOT[current.category] || "bg-[#ff4d5a]"}`} />
                {current.category}
              </span>
              <span className="font-mono text-xs text-slate-400">
                {String(lightboxIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-[#E11D2E] transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="relative z-10 flex-1 min-h-0 flex items-center justify-center px-2 sm:px-16"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={current.id}
              src={current.image}
              alt={current.title}
              className="animate-fade-scale max-h-full max-w-full object-contain rounded-xl shadow-2xl"
            />
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous"
                  className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 border border-white/15 hover:bg-[#E11D2E] transition cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next"
                  className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 border border-white/15 hover:bg-[#E11D2E] transition cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          <div
            className="relative z-10 px-4 sm:px-6 pb-4 pt-3 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-base sm:text-xl font-extrabold">{current.title}</h3>
                {current.caption && (
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-300 line-clamp-2">{current.caption}</p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <Link
                  href="/shop"
                  onClick={() => setLightboxIndex(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-bold transition"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Shop related
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    siteContent.whatsappNumber,
                    `Hello Hands Holding! I saw "${current.title}" in your Gallery and would like details.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-2.5 text-xs font-bold transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Enquire
                </a>
              </div>
            </div>
            {items.length > 1 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {items.map((thumb, idx) => (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer ${
                      idx === lightboxIndex
                        ? "border-[#ff4d5a] opacity-100"
                        : "border-white/10 opacity-50 hover:opacity-100"
                    }`}
                    aria-label={thumb.title}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb.image} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
