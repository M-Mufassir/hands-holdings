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
  Grid2x2,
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
import { WatermarkDisplay } from "@/components/ui/MotionPrimitives";
import { buildWhatsAppUrl } from "@/lib/utils";

const TABS = [
  "All",
  "Showroom & Arrivals",
  "Lighting & Cooling",
  "Tools & Robotics",
  "Engineering & AC",
] as const;

type ViewMode = "bento" | "grid";

function getCategoryStyle(category: string) {
  switch (category) {
    case "Lighting & Cooling":
      return {
        bar: "from-[#0ea5e9] via-[#38bdf8] to-cyan-300",
        pill: "bg-sky-500/18 border-sky-400/45 text-sky-200",
        ring: "hover:border-sky-400/80 hover:shadow-[0_20px_42px_-14px_rgba(14,165,233,0.45)]",
        dot: "bg-sky-400",
      };
    case "Tools & Robotics":
      return {
        bar: "from-[#f59e0b] via-[#fbbf24] to-orange-300",
        pill: "bg-amber-500/18 border-amber-400/45 text-amber-200",
        ring: "hover:border-amber-400/80 hover:shadow-[0_20px_42px_-14px_rgba(245,158,11,0.45)]",
        dot: "bg-amber-400",
      };
    case "Engineering & AC":
      return {
        bar: "from-[#10b981] via-[#34d399] to-teal-300",
        pill: "bg-emerald-500/18 border-emerald-400/45 text-emerald-200",
        ring: "hover:border-emerald-400/80 hover:shadow-[0_20px_42px_-14px_rgba(16,185,129,0.45)]",
        dot: "bg-emerald-400",
      };
    default:
      return {
        bar: "from-[#FF2636] via-[#fb7185] to-rose-300",
        pill: "bg-rose-500/18 border-rose-400/45 text-rose-200",
        ring: "hover:border-[#ff4757]/80 hover:shadow-[0_20px_42px_-14px_rgba(225,29,46,0.45)]",
        dot: "bg-[#ff4757]",
      };
  }
}

export default function GalleryPage() {
  const { gallery, siteContent } = useStore();
  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("bento");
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

  const safeSpotlightIdx = items.length > 0 ? spotlightIndex % items.length : 0;
  const spotlightItem = items[safeSpotlightIdx] ?? null;
  const currentLightboxItem = lightboxIndex !== null ? items[lightboxIndex] ?? null : null;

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

  const handleTouchEnd = (
    e: React.TouchEvent,
    onSwipeLeft: () => void,
    onSwipeRight: () => void
  ) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta > 0) onSwipeLeft();
    else onSwipeRight();
  };

  // Chunk items into mathematically balanced 5-item Editorial Bento rows (1 tall 6-col hero + 4 crisp 3-col tiles = flush bottom!)
  const bentoGroups = useMemo(() => {
    const groups: { item: (typeof items)[number]; idx: number }[][] = [];
    for (let i = 0; i < items.length; i += 5) {
      groups.push(items.slice(i, i + 5).map((item, offset) => ({ item, idx: i + offset })));
    }
    return groups;
  }, [items]);

  return (
    <div className="min-h-screen bg-techno-slate text-white">
      {/* === 1. MODERN ARCHITECTURAL HERO + STUDIO SPOTLIGHT STAGE === */}
      <section className="relative bg-techno-dark text-white overflow-hidden border-b border-white/10">
        <WatermarkDisplay
          text="PROJECTS"
          tone="dark"
          className="absolute -top-3 right-6 text-[clamp(3.4rem,10.5vw,8.5rem)]"
        />

        <div className="relative mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 pt-8 pb-9 sm:pt-12 sm:pb-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7 sm:mb-9">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D91A1A]/45 bg-[#D91A1A]/15 pl-2 pr-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#ff8b92]">
                <img
                  src="/images/brand/hands-holding-icon-dark.webp"
                  alt="Hands Holding"
                  className="h-4 w-4 object-contain shrink-0"
                />
                <span>
                  {siteContent.pageCopy?.galleryBadge || "Projects & Work • Negombo Flagship"}
                </span>
              </div>
              <h1 className="mt-3 font-display text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.08]">
                {siteContent.pageCopy?.galleryTitle || "Showroom, Products & Technical Gallery"}
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-xl">
                {siteContent.pageCopy?.gallerySubtitle ||
                  "Explore aligned high-resolution views of our Negombo electronics showroom, lighting arrivals, robotics kits, and certified technical work."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="techno-card-dark rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
                <Layers className="h-4 w-4 text-[#ff5a63] shrink-0" />
                <div>
                  <div className="font-mono text-sm font-extrabold text-white leading-none">
                    {String(gallery.length).padStart(2, "0")}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">Curated Frames</div>
                </div>
              </div>
              <div className="techno-card-dark rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-sky-400 shrink-0" />
                <div>
                  <div className="font-mono text-sm font-extrabold text-white leading-none">
                    04
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">Color Divisions</div>
                </div>
              </div>
              <div className="hidden sm:flex techno-card-dark rounded-2xl px-4 py-2.5 items-center gap-2.5">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-mono text-xs font-extrabold text-white leading-none">
                    Negombo Showroom
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">Deen Junction, SL</div>
                </div>
              </div>
            </div>
          </div>

          {/* Crisp Dark-Titanium Studio Spotlight Stage */}
          {spotlightItem && (
            <div
              className="overflow-hidden rounded-3xl border border-slate-600/45 bg-gradient-to-b from-[#1a2335] via-[#131a29] to-[#0e1420] shadow-[0_24px_56px_-14px_rgba(0,0,0,0.75)]"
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
                {/* Left Full-Proportion Studio Bay inside Dark Titanium Shell */}
                <div className="lg:col-span-7 relative p-3 sm:p-4 bg-[#101624] flex items-center justify-center group">
                  <div className="relative w-full h-[260px] sm:h-[360px] lg:h-[420px] overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#f8fafd] via-[#f1f5fb] to-[#e6edf7] flex items-center justify-center p-2 sm:p-3">
                    <img
                      key={spotlightItem.id}
                      src={spotlightItem.image}
                      alt={spotlightItem.title}
                      onClick={() => setLightboxIndex(safeSpotlightIdx)}
                      className="relative z-10 h-full w-full object-contain rounded-xl transition duration-500 group-hover:scale-[1.03] cursor-pointer"
                    />

                    <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-2">
                      <span className="rounded-lg bg-gradient-to-r from-[#E11D2E] to-[#B01220] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                        Featured Frame
                      </span>
                      <span className="rounded-lg bg-[#0d1320]/90 border border-white/15 px-2.5 py-1 font-mono text-[10px] font-bold text-white">
                        {String(safeSpotlightIdx + 1).padStart(2, "0")} /{" "}
                        {String(items.length).padStart(2, "0")}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxIndex(safeSpotlightIdx)}
                      className="absolute top-2.5 right-2.5 z-20 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white hover:from-[#ff2a3c] hover:to-[#D91A1A] shadow-md transition cursor-pointer"
                      aria-label="Inspect full screen"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>

                    {items.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex((safeSpotlightIdx - 1 + items.length) % items.length)
                          }
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#0d1320]/80 border border-white/20 text-white hover:bg-[#E11D2E] transition cursor-pointer"
                          aria-label="Previous featured frame"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex((safeSpotlightIdx + 1) % items.length)
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#0d1320]/80 border border-white/20 text-white hover:bg-[#E11D2E] transition cursor-pointer"
                          aria-label="Next featured frame"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Right Editorial Details & Quick Reel */}
                <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between bg-gradient-to-b from-[#161f30] to-[#0f1522] border-t lg:border-t-0 lg:border-l border-white/10">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/18 border border-sky-400/40 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-widest text-sky-200">
                        {spotlightItem.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAutoPlay((p) => !p)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/12 px-2.5 py-1 text-[10px] font-semibold text-slate-200 transition cursor-pointer"
                      >
                        {autoPlay ? (
                          <>
                            <Pause className="h-3 w-3 text-[#ff5a63]" />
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

                    <h2 className="mt-4 font-display text-lg sm:text-2xl font-extrabold text-white leading-snug">
                      {spotlightItem.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {spotlightItem.caption}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(safeSpotlightIdx)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(225,29,46,0.6)] transition cursor-pointer"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Inspect Fullscreen</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          siteContent.whatsappNumber,
                          `Hello Hands Holding! I saw "${spotlightItem.title}" (${spotlightItem.category}) in your Projects Gallery and would like more details / pricing.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#059669] hover:from-[#22c55e] hover:to-[#10b981] px-4 py-2.5 text-xs font-bold text-white shadow-md transition"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Ask on WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  {/* Interactive Mini Filmstrip */}
                  <div className="mt-5 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                        Quick Preview Reel
                      </span>
                      <span className="text-[10px] text-zinc-500">Tap any frame</span>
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
                          className={`relative h-12 w-16 sm:h-13 sm:w-20 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer bg-white p-0.5 ${
                            idx === safeSpotlightIdx
                              ? "border-[#D91A1A] ring-2 ring-red-500/35 opacity-100 scale-[1.03]"
                              : "border-white/15 opacity-60 hover:opacity-100"
                          }`}
                          aria-label={`Preview ${thumb.title}`}
                        >
                          <img
                            src={thumb.image}
                            alt={thumb.title}
                            className="h-full w-full object-contain"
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

      {/* === 2. STICKY FROSTED DARK-TITANIUM FILTER DOCK === */}
      <div className="sticky top-[60px] sm:top-[70px] z-30 border-b border-slate-700/70 bg-[#101624]/92 backdrop-blur-md">
        <div className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <HorizontalScrollArea
            theme="dark"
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
                      ? "bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_18px_-4px_rgba(225,29,46,0.55)]"
                      : "bg-[#172033] border border-slate-600/60 text-slate-200 hover:border-sky-400/70 hover:text-white"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-black/35 text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </HorizontalScrollArea>

          {/* Search + Aligned View Mode Switcher */}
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
                className="w-full rounded-xl border border-slate-600/70 bg-[#151e30] pl-8 pr-3 py-2 text-xs font-medium text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-600/70 bg-[#151e30] p-1">
              <button
                type="button"
                onClick={() => setViewMode("bento")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  viewMode === "bento"
                    ? "bg-gradient-to-r from-[#0284c7] to-[#2563eb] text-white shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
                title="Aligned Editorial Bento Layout"
              >
                <Grid2x2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Editorial Bento</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-gradient-to-r from-[#0284c7] to-[#2563eb] text-white shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
                title="Uniform Aligned 3-Column Grid"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Uniform Grid</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* === 3. HIGH-PROPORTION DARK-TITANIUM PORTFOLIO SHOWCASE === */}
      <section className="mx-auto max-w-[1800px] lg:px-8 px-3.5 sm:px-6 py-8 sm:py-12">
        {items.length === 0 ? (
          <div className="techno-card-dark rounded-3xl p-10 text-center text-white">
            <Camera className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 font-display text-lg font-bold text-white">
              No matching visuals found
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              Try clearing your filter or switching to another gallery division.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Show All Gallery Items
            </button>
          </div>
        ) : viewMode === "bento" ? (
          /* Mathematically Proportioned Dark-Titanium Bento Blocks (5-col Lead + 7-col 2×2!) */
          <div className="space-y-4 sm:space-y-5">
            {bentoGroups.map((group, gIdx) => {
              const isFullFive = group.length === 5;
              const flipLeadRight = gIdx % 2 === 1;

              if (isFullFive) {
                const leadEntry = group[0];
                const sideEntries = group.slice(1);
                const leadStyle = getCategoryStyle(leadEntry.item.category);

                return (
                  <div
                    key={`bento-group-${gIdx}`}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
                  >
                    {/* Flagship 5-Col Card (Nearly Square — Fills 92%+ cleanly!) */}
                    <article
                      className={`lg:col-span-5 group relative overflow-hidden rounded-3xl border border-slate-500/40 bg-gradient-to-b from-[#1c263a] via-[#131a29] to-[#0d1320] shadow-[0_20px_46px_-14px_rgba(0,0,0,0.7)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${
                        flipLeadRight ? "lg:order-2" : ""
                      } ${leadStyle.ring}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3.5px] bg-gradient-to-r ${leadStyle.bar}`}
                      />

                      <button
                        type="button"
                        onClick={() => setLightboxIndex(leadEntry.idx)}
                        className="relative m-2.5 sm:m-3 mb-0 flex-1 aspect-[4/3] lg:aspect-auto lg:min-h-[370px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#f8fafd] via-[#f1f5fb] to-[#e6edf7] flex items-center justify-center p-2 sm:p-2.5 cursor-pointer"
                      >
                        <img
                          src={leadEntry.item.image}
                          alt={leadEntry.item.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain rounded-xl transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />

                        <span className="absolute top-2.5 left-2.5 rounded-lg bg-[#0d1320]/90 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                          {String(leadEntry.idx + 1).padStart(2, "0")}
                        </span>
                        <span className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-md transition-transform group-hover:scale-110">
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </button>

                      <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider truncate ${leadStyle.pill}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${leadStyle.dot}`} />
                            <span className="truncate">{leadEntry.item.category}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSpotlightIndex(leadEntry.idx);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-300 hover:text-[#ff5a67] transition cursor-pointer shrink-0"
                          >
                            <span>Feature</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setLightboxIndex(leadEntry.idx)}
                          className="text-left cursor-pointer"
                        >
                          <h3 className="font-display text-base sm:text-xl font-extrabold text-white group-hover:text-sky-200 transition leading-snug">
                            {leadEntry.item.title}
                          </h3>
                        </button>

                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                          {leadEntry.item.caption}
                        </p>
                      </div>
                    </article>

                    {/* 7-Col Nested 2×2 Grid of Bold Dark-Titanium Frames */}
                    <div
                      className={`lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 ${
                        flipLeadRight ? "lg:order-1" : ""
                      }`}
                    >
                      {sideEntries.map(({ item, idx }) => {
                        const style = getCategoryStyle(item.category);
                        return (
                          <article
                            key={item.id}
                            className={`group relative overflow-hidden rounded-3xl border border-slate-500/40 bg-gradient-to-b from-[#1a2335] via-[#131a29] to-[#0e1420] shadow-[0_16px_36px_-12px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${style.ring}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r ${style.bar}`}
                            />

                            <button
                              type="button"
                              onClick={() => setLightboxIndex(idx)}
                              className="relative m-2 sm:m-2.5 mb-0 aspect-[16/10] rounded-2xl overflow-hidden bg-gradient-to-b from-[#f8fafd] via-[#f1f5fb] to-[#e6edf7] flex items-center justify-center p-1.5 sm:p-2 cursor-pointer"
                            >
                              <img
                                src={item.image}
                                alt={item.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-contain rounded-xl transition-transform duration-500 ease-out group-hover:scale-105"
                              />

                              <span className="absolute top-2 left-2 rounded-lg bg-[#0d1320]/90 border border-white/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-white">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <span className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-[#0d1320]/85 border border-white/15 text-white group-hover:bg-[#E11D2E] group-hover:border-[#E11D2E] transition">
                                <Maximize2 className="h-3.5 w-3.5" />
                              </span>
                            </button>

                            <div className="p-3.5 sm:p-4 flex flex-col justify-between gap-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider truncate ${style.pill}`}
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                                  <span className="truncate">{item.category}</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSpotlightIndex(idx);
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                  className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-300 hover:text-[#ff5a67] transition cursor-pointer shrink-0"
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
                                <h3 className="font-display text-xs sm:text-[15px] font-extrabold text-white group-hover:text-sky-200 transition leading-snug line-clamp-1">
                                  {item.title}
                                </h3>
                              </button>

                              <p className="text-[11.5px] text-slate-300 leading-relaxed line-clamp-2">
                                {item.caption}
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              // Remainder group (1–4 items) — Crisp Aligned Dark-Titanium Cards
              return (
                <div
                  key={`bento-group-${gIdx}`}
                  className={`grid grid-cols-1 sm:grid-cols-2 ${
                    group.length === 1
                      ? "lg:grid-cols-1"
                      : group.length === 2
                        ? "lg:grid-cols-2"
                        : group.length === 3
                          ? "lg:grid-cols-3"
                          : "lg:grid-cols-4"
                  } gap-3.5 sm:gap-4 items-stretch`}
                >
                  {group.map(({ item, idx }) => {
                    const style = getCategoryStyle(item.category);
                    return (
                      <article
                        key={item.id}
                        className={`group relative overflow-hidden rounded-3xl border border-slate-500/40 bg-gradient-to-b from-[#1a2335] via-[#131a29] to-[#0e1420] shadow-[0_16px_36px_-12px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${style.ring}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r ${style.bar}`}
                        />

                        <button
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          className="relative m-2.5 mb-0 aspect-[16/10] rounded-2xl overflow-hidden bg-gradient-to-b from-[#f8fafd] via-[#f1f5fb] to-[#e6edf7] flex items-center justify-center p-2 cursor-pointer"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain rounded-xl transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          <span className="absolute top-2 left-2 rounded-lg bg-[#0d1320]/90 border border-white/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-white">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-[#0d1320]/85 border border-white/15 text-white group-hover:bg-[#E11D2E] group-hover:border-[#E11D2E] transition">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </span>
                        </button>

                        <div className="p-4 flex flex-col justify-between gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider truncate ${style.pill}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                              <span className="truncate">{item.category}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSpotlightIndex(idx);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-300 hover:text-[#ff5a67] transition cursor-pointer shrink-0"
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
                            <h3 className="font-display text-sm sm:text-base font-extrabold text-white group-hover:text-sky-200 transition leading-snug line-clamp-1">
                              {item.title}
                            </h3>
                          </button>

                          <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                            {item.caption}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ) : (
          /* Uniform Perfectly Aligned 3-Column Dark-Titanium Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {items.map((item, idx) => {
              const style = getCategoryStyle(item.category);
              return (
                <article
                  key={item.id}
                  className={`group relative overflow-hidden rounded-3xl border border-slate-500/40 bg-gradient-to-b from-[#1a2335] via-[#131a29] to-[#0e1420] shadow-[0_16px_36px_-12px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${style.ring}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r ${style.bar}`}
                  />

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="relative m-2.5 mb-0 aspect-[16/10] rounded-2xl overflow-hidden bg-gradient-to-b from-[#f8fafd] via-[#f1f5fb] to-[#e6edf7] flex items-center justify-center p-2 cursor-pointer"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain rounded-xl transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 rounded-lg bg-[#0d1320]/90 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#0d1320]/85 border border-white/15 text-white group-hover:bg-[#E11D2E] group-hover:border-[#E11D2E] transition">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider ${style.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                        <span>{item.category}</span>
                      </span>
                      <h3 className="mt-2 font-display text-sm sm:text-base font-extrabold text-white group-hover:text-sky-200 transition">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed line-clamp-2">
                        {item.caption}
                      </p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-400">
                        FRAME #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-300 hover:text-[#ff5a67] cursor-pointer transition"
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
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#ff7a82]">
              See It In Person or Book a Technical Team
            </span>
            <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold">
              Visit Our Negombo Showroom or Explore Specialized Services
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {siteContent.address} — open 7 days a week for retail, wholesale electronics, AC
              servicing, elevator engineering, and Zee Computer Solutions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D91A1A] hover:bg-[#ff2636] px-5 py-3 text-xs sm:text-sm font-extrabold text-white transition"
            >
              <span>Explore Shop All</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white hover:text-[#0b0d12] border border-white/15 px-5 py-3 text-xs sm:text-sm font-bold text-white transition"
            >
              <span>Our Services</span>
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
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#0d121d]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="rounded-md bg-[#D91A1A] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shrink-0">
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
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-[#D91A1A] text-white transition cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex-1 min-h-0 bg-[#05070c] flex items-center justify-center overflow-hidden">
              <img
                src={currentLightboxItem.image}
                alt={currentLightboxItem.title}
                className="max-h-[58vh] sm:max-h-[64vh] w-auto max-w-full object-contain p-3 sm:p-5"
              />

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goLightboxPrev}
                    className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/65 border border-white/15 text-white hover:bg-[#D91A1A] transition cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goLightboxNext}
                    className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/65 border border-white/15 text-white hover:bg-[#D91A1A] transition cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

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

              {items.length > 1 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
                  {items.map((thumb, idx) => (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className={`h-11 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer bg-white p-0.5 ${
                        idx === lightboxIndex
                          ? "border-[#D91A1A] opacity-100"
                          : "border-white/15 opacity-50 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={thumb.image}
                        alt={thumb.title}
                        className="h-full w-full object-contain"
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
