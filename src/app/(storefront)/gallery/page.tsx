"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Camera,
  Sparkles,
  LayoutGrid,
  Columns3,
  MessageCircle,
  Search,
  Play,
  Pause,
  ArrowUpRight,
  MapPin,
  Layers,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { HorizontalScrollArea } from "@/components/ui/ScrollAffordances";
import { buildWhatsAppUrl } from "@/lib/utils";

const TABS = [
  "All",
  "Showroom & Arrivals",
  "Lighting & Cooling",
  "Tools & Robotics",
  "Engineering & AC",
] as const;

type ViewMode = "masonry" | "bento";

export default function GalleryPage() {
  const { gallery, siteContent } = useStore();
  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("masonry");
  const [spotlightIndex, setSpotlightIndex] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: gallery.length };
    for (const item of gallery) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [gallery]);

  const items = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return gallery.filter((g) => {
      const matchTab = activeTab === "All" || g.category === activeTab;
      if (!matchTab) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.caption.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [gallery, activeTab, searchQuery]);

  // Keep spotlight index in bounds when filters change
  const safeSpotlightIdx = items.length > 0 ? spotlightIndex % items.length : 0;
  const spotlightItem = items[safeSpotlightIdx] ?? null;
  const currentLightboxItem = lightboxIndex !== null ? items[lightboxIndex] ?? null : null;

  // Auto-advance spotlight stage when not paused & lightbox closed
  useEffect(() => {
    if (!autoPlay || lightboxIndex !== null || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % items.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [autoPlay, lightboxIndex, items.length]);

  const goLightboxPrev = useCallback(() => {
    if (items.length === 0) return;
    setLightboxIndex((prev) => (prev === null ? 0 : (prev - 1 + items.length) % items.length));
  }, [items.length]);

  const goLightboxNext = useCallback(() => {
    if (items.length === 0) return;
    setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % items.length));
  }, [items.length]);

  // Keyboard navigation in fullscreen lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowLeft") goLightboxPrev();
      else if (e.key === "ArrowRight") goLightboxNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, goLightboxPrev, goLightboxNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent, onSwipeLeft: () => void, onSwipeRight: () => void) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta > 0) onSwipeLeft();
    else onSwipeRight();
  };

  return (
    <div className="min-h-screen">
      {/* === 1. DARK ARCHITECTURAL HERO + LIVE INTERACTIVE SPOTLIGHT STAGE === */}
      <section className="relative bg-techno-dark text-white overflow-hidden border-b border-white/10">
        {/* Subtle ambient crimson/cyan lighting glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[#d4181f]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-sky-500/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 pt-8 pb-9 sm:pt-12 sm:pb-14">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7 sm:mb-9">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/35 bg-[#d4181f]/15 pl-2 pr-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-red-300">
                <img
                  src="/images/brand/hands-holding-icon-dark.webp"
                  alt="Hands Holding"
                  className="h-4 w-4 object-contain shrink-0"
                />
                <span>{siteContent.pageCopy?.galleryBadge || "Hands Holding Showcase • Negombo Flagship"}</span>
              </div>
              <h1 className="mt-3 font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12]">
                {siteContent.pageCopy?.galleryTitle || "Showroom, Products & Technical Gallery"}
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                {siteContent.pageCopy?.gallerySubtitle ||
                  "Explore uncropped high-resolution views of our Negombo electronics showroom, solar & LED lighting arrivals, Arduino & ESP32 robotics kits, and certified AC & lift service work."}
              </p>
            </div>

            {/* Live Stats Badges */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="techno-card-dark rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
                <Layers className="h-4 w-4 text-red-400 shrink-0" />
                <div>
                  <div className="font-mono text-sm font-extrabold text-white leading-none">
                    {String(gallery.length).padStart(2, "0")}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Curated Visuals</div>
                </div>
              </div>
              <div className="techno-card-dark rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-sky-400 shrink-0" />
                <div>
                  <div className="font-mono text-sm font-extrabold text-white leading-none">
                    04
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Core Divisions</div>
                </div>
              </div>
              <div className="hidden sm:flex techno-card-dark rounded-2xl px-4 py-2.5 items-center gap-2.5">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-mono text-xs font-extrabold text-white leading-none">
                    Negombo Showroom
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Deen Junction, SL</div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Spotlight Feature Stage (Zero Image Clipping!) */}
          {spotlightItem && (
            <div
              className="techno-card-dark overflow-hidden rounded-2xl sm:rounded-3xl"
              onTouchStart={handleTouchStart}
              onTouchEnd={(e) =>
                handleTouchEnd(
                  e,
                  () => setSpotlightIndex((safeSpotlightIdx + 1) % items.length),
                  () => setSpotlightIndex((safeSpotlightIdx - 1 + items.length) % items.length)
                )
              }
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Ambient-Backed Uncropped Visual Canvas */}
                <div className="lg:col-span-7 relative h-[230px] sm:h-[340px] lg:h-[400px] overflow-hidden bg-[#06090f] flex items-center justify-center group">
                  {/* Ambient blurred fill from the same image so any aspect ratio blends cleanly */}
                  <img
                    src={spotlightItem.image}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-35 saturate-150 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090d14]/80 via-transparent to-[#090d14]/35" />

                  {/* Crisp Full Uncropped Foreground Image */}
                  <img
                    key={spotlightItem.id}
                    src={spotlightItem.image}
                    alt={spotlightItem.title}
                    onClick={() => setLightboxIndex(safeSpotlightIdx)}
                    className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain p-3 sm:p-5 drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)] transition duration-500 group-hover:scale-[1.02] cursor-pointer"
                  />

                  {/* Top-left spotlight counter */}
                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex items-center gap-2">
                    <span className="rounded-lg bg-[#d4181f] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-md">
                      Featured Frame
                    </span>
                    <span className="rounded-lg bg-black/65 border border-white/15 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-200 backdrop-blur-md">
                      {String(safeSpotlightIdx + 1).padStart(2, "0")} /{" "}
                      {String(items.length).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Quick Fullscreen button */}
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(safeSpotlightIdx)}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex h-9 w-9 items-center justify-center rounded-xl bg-black/60 border border-white/15 text-white hover:bg-[#d4181f] hover:border-[#d4181f] backdrop-blur-md transition cursor-pointer"
                    aria-label="Inspect full screen"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>

                  {/* Left / Right Nav on Stage */}
                  {items.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightIndex((safeSpotlightIdx - 1 + items.length) % items.length)
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 border border-white/15 text-white hover:bg-black transition cursor-pointer"
                        aria-label="Previous featured frame"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightIndex((safeSpotlightIdx + 1) % items.length)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 border border-white/15 text-white hover:bg-black transition cursor-pointer"
                        aria-label="Next featured frame"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Right Editorial Details & Filmstrip */}
                <div className="lg:col-span-5 p-4 sm:p-6 lg:p-7 flex flex-col justify-between bg-gradient-to-b from-[#111827]/95 to-[#0b101b] border-t lg:border-t-0 lg:border-l border-white/10">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-red-300">
                        {spotlightItem.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAutoPlay((p) => !p)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-slate-300 transition cursor-pointer"
                        title={autoPlay ? "Pause slideshow" : "Play slideshow"}
                      >
                        {autoPlay ? (
                          <>
                            <Pause className="h-3 w-3 text-red-400" />
                            <span>Auto</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3 text-emerald-400" />
                            <span>Paused</span>
                          </>
                        )}
                      </button>
                    </div>

                    <h2 className="mt-3 sm:mt-4 font-display text-lg sm:text-2xl font-extrabold text-white leading-snug">
                      {spotlightItem.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {spotlightItem.caption}
                    </p>

                    <div className="mt-4 sm:mt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(safeSpotlightIdx)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-100 px-4 py-2.5 text-xs font-bold text-[#0d1117] transition cursor-pointer"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Inspect Fullscreen</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          siteContent.whatsappNumber,
                          `Hello Hands Holding! I saw "${spotlightItem.title}" (${spotlightItem.category}) in your website gallery and would like more details / pricing.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-2.5 text-xs font-bold text-white transition"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Ask on WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  {/* Interactive Mini Filmstrip */}
                  <div className="mt-5 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Quick Preview Reel
                      </span>
                      <span className="text-[10px] text-slate-500">Tap any frame</span>
                    </div>
                    <HorizontalScrollArea
                      theme="dark"
                      ariaLabel="Gallery preview reel"
                      trackClassName="flex gap-2 pb-1"
                    >
                      {items.map((thumb, idx) => (
                        <button
                          key={thumb.id}
                          type="button"
                          onClick={() => {
                            setSpotlightIndex(idx);
                            setAutoPlay(false);
                          }}
                          className={`relative h-12 w-16 sm:h-13 sm:w-20 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer bg-[#070a10] ${
                            idx === safeSpotlightIdx
                              ? "border-[#d4181f] ring-2 ring-red-500/35 opacity-100 scale-[1.03]"
                              : "border-white/10 opacity-60 hover:opacity-100"
                          }`}
                          aria-label={`Preview ${thumb.title}`}
                        >
                          <img
                            src={thumb.image}
                            alt={thumb.title}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </HorizontalScrollArea>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* === 2. STICKY GLASS FILTER DOCK (SINGLE-ROW SWIPEABLE ON MOBILE) === */}
      <div className="sticky top-[64px] sm:top-[72px] z-30 border-b border-slate-300/80 bg-[#e9eef5]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Horizontal swipeable pills with smart Left/Right scroll arrows */}
          <HorizontalScrollArea
            theme="light"
            ariaLabel="Gallery filter categories"
            className="min-w-0 flex-1"
            trackClassName="flex items-center gap-1.5 sm:gap-2 py-0.5"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab;
              const count = categoryCounts[tab] ?? 0;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setSpotlightIndex(0);
                    setLightboxIndex(null);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#0d1117] text-white shadow-md shadow-slate-900/15"
                      : "bg-white/90 border border-slate-300/80 text-slate-700 hover:border-[#d4181f]/50 hover:text-[#0d1117]"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active ? "bg-[#d4181f] text-white" : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </HorizontalScrollArea>

          {/* Search + View Mode Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 md:w-52">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSpotlightIndex(0);
                }}
                placeholder="Filter gallery..."
                className="w-full rounded-xl border border-slate-300/90 bg-white/95 pl-8 pr-3 py-2 text-xs font-medium text-[#0d1117] placeholder:text-slate-400 focus:border-[#0d1117] focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-300/90 bg-white/95 p-1">
              <button
                type="button"
                onClick={() => setViewMode("masonry")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  viewMode === "masonry"
                    ? "bg-[#0d1117] text-white"
                    : "text-slate-600 hover:text-[#0d1117]"
                }`}
                title="Natural Masonry Flow (zero cropping)"
              >
                <Columns3 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Masonry</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("bento")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  viewMode === "bento"
                    ? "bg-[#0d1117] text-white"
                    : "text-slate-600 hover:text-[#0d1117]"
                }`}
                title="Ambient Studio Grid"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Studio Grid</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* === 3. MAIN INNOVATIVE GALLERY SHOWCASE === */}
      <section className="mx-auto max-w-[1800px] lg:px-8 px-3.5 sm:px-6 py-7 sm:py-11">
        {items.length === 0 ? (
          <div className="techno-card rounded-3xl p-10 text-center">
            <Camera className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 font-display text-lg font-bold text-[#0d1117]">
              No matching visuals found
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Try clearing your filter or switching to another gallery division.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl bg-[#0d1117] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Show All Gallery Items
            </button>
          </div>
        ) : viewMode === "masonry" ? (
          /* TRUE NATURAL-ASPECT MASONRY — ZERO TEXT OR LOGO CROPPING! */
          <div className="columns-2 lg:columns-3 gap-3 sm:gap-5 [column-fill:_balance]">
            {items.map((item, idx) => (
              <article
                key={item.id}
                className="mb-3 sm:mb-5 break-inside-avoid techno-card group overflow-hidden rounded-2xl sm:rounded-3xl flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative w-full overflow-hidden bg-[#0b1019] text-left cursor-pointer focus:outline-none"
                >
                  {/* Natural Aspect Ratio — Portrait posters stay tall, wide banners stay wide, squares stay square */}
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="block w-full h-auto transition duration-500 group-hover:scale-[1.03]"
                  />

                  {/* Subtle top/bottom vignette only on hover on desktop */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition duration-300" />

                  {/* Frame Index + Expand Icon */}
                  <span className="absolute top-2 left-2 sm:top-3 sm:left-3 rounded-md sm:rounded-lg bg-black/70 border border-white/15 px-2 py-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-white backdrop-blur-md">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <span className="absolute top-2 right-2 sm:top-3 sm:right-3 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-black/65 border border-white/15 text-white backdrop-blur-md sm:opacity-0 sm:group-hover:opacity-100 group-hover:bg-[#d4181f] group-hover:border-[#d4181f] transition">
                    <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </button>

                <div className="p-3 sm:p-4 lg:p-5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block truncate rounded-md bg-red-50 border border-red-200/70 px-2 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#d4181f]">
                      {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSpotlightIndex(idx);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-500 hover:text-[#0d1117] transition cursor-pointer shrink-0"
                    >
                      <span>Feature</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-display text-xs sm:text-[15px] font-extrabold text-[#0d1117] group-hover:text-[#d4181f] transition leading-snug">
                      {item.title}
                    </h3>
                  </button>

                  <p className="hidden sm:block text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {item.caption}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* AMBIENT STUDIO BENTO GRID — UNIFORM CARDS WITH BLURRED BACKDROP + UNCROPPED FOREGROUND */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {items.map((item, idx) => {
              const isWideBento = idx % 5 === 0 && items.length >= 4;
              return (
                <article
                  key={item.id}
                  className={`techno-card group overflow-hidden rounded-2xl sm:rounded-3xl flex flex-col ${
                    isWideBento ? "sm:col-span-2" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`relative w-full overflow-hidden bg-[#0a0f18] flex items-center justify-center cursor-pointer ${
                      isWideBento ? "h-56 sm:h-72" : "h-52 sm:h-64"
                    }`}
                  >
                    {/* Ambient color-matched blur backdrop */}
                    <img
                      src={item.image}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-40 saturate-150"
                    />
                    <div className="absolute inset-0 bg-black/25" />

                    {/* Uncropped crisp foreground */}
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="relative z-10 max-h-full max-w-full object-contain p-3 sm:p-4 drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] transition duration-500 group-hover:scale-[1.03]"
                    />

                    <span className="absolute top-3 left-3 z-20 rounded-lg bg-black/70 border border-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                      {item.category}
                    </span>
                    <span className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-xl bg-black/65 border border-white/15 text-white backdrop-blur-md group-hover:bg-[#d4181f] group-hover:border-[#d4181f] transition">
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-extrabold text-[#0d1117] group-hover:text-[#d4181f] transition">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {item.caption}
                      </p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-400">
                        FRAME #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0d1117] hover:text-[#d4181f] cursor-pointer"
                      >
                        <span>View Full</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Showroom & Engineering CTA Band */}
        <div className="mt-10 sm:mt-14 rounded-3xl bg-techno-dark border border-white/10 p-6 sm:p-9 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-red-400">
              See It In Person or Book a Technical Team
            </span>
            <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold">
              Visit Our Negombo Showroom or Explore Engineering Services
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
              {siteContent.address} — open 7 days a week for retail, wholesale electronics, AC
              servicing, and technical consultations.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-3 text-xs sm:text-sm font-bold text-white transition"
            >
              <span>Explore Shop</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 px-5 py-3 text-xs sm:text-sm font-bold text-white transition"
            >
              <span>AC &amp; Lift Services</span>
            </Link>
          </div>
        </div>
      </section>

      {/* === 4. CINEMA PRO LIGHTBOX (KEYBOARD + TOUCH SWIPE + FILMSTRIP) === */}
      {currentLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/92 p-2.5 sm:p-5 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="animate-fade-scale relative max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-[#0a0e16] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={(e) => handleTouchEnd(e, goLightboxNext, goLightboxPrev)}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#0d121d]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="rounded-md bg-[#d4181f] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shrink-0">
                  {currentLightboxItem.category}
                </span>
                <span className="font-mono text-xs text-slate-400 shrink-0">
                  {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-[#d4181f] text-white transition cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Image Stage */}
            <div className="relative flex-1 min-h-0 bg-[#05070c] flex items-center justify-center overflow-hidden">
              <img
                src={currentLightboxItem.image}
                alt={currentLightboxItem.title}
                className="max-h-[58vh] sm:max-h-[64vh] w-auto max-w-full object-contain p-2 sm:p-4"
              />

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goLightboxPrev}
                    className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/65 border border-white/15 text-white hover:bg-[#d4181f] transition cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goLightboxNext}
                    className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/65 border border-white/15 text-white hover:bg-[#d4181f] transition cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Caption + WhatsApp CTA + Filmstrip */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0d121d] space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-sm sm:text-lg font-extrabold text-white">
                    {currentLightboxItem.title}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {currentLightboxItem.caption}
                  </p>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    siteContent.whatsappNumber,
                    `Hello Hands Holding! I saw "${currentLightboxItem.title}" in your Gallery and would like pricing / details.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-2.5 text-xs font-bold text-white shrink-0 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>

              {/* Bottom Filmstrip */}
              {items.length > 1 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
                  {items.map((thumb, idx) => (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className={`h-11 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer bg-black ${
                        idx === lightboxIndex
                          ? "border-[#d4181f] opacity-100"
                          : "border-white/10 opacity-50 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={thumb.image}
                        alt={thumb.title}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
