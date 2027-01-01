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
        bar: "from-[#0284c7] via-[#38bdf8] to-sky-200",
        pill: "bg-sky-50 border-sky-200 text-sky-800",
        stageBg: "from-[#f0f9ff] via-[#e6f4fe] to-[#d9eefc]",
        dot: "bg-[#0284c7]",
      };
    case "Tools & Robotics":
      return {
        bar: "from-[#d97706] via-[#f59e0b] to-amber-200",
        pill: "bg-amber-50 border-amber-200 text-amber-800",
        stageBg: "from-[#fffbeb] via-[#fef6d8] to-[#fdeec0]",
        dot: "bg-[#d97706]",
      };
    case "Engineering & AC":
      return {
        bar: "from-[#059669] via-[#10b981] to-emerald-200",
        pill: "bg-emerald-50 border-emerald-200 text-emerald-800",
        stageBg: "from-[#ecfdf5] via-[#def9ec] to-[#ccf4e2]",
        dot: "bg-[#059669]",
      };
    default:
      return {
        bar: "from-[#D91A1A] via-[#fb7185] to-rose-200",
        pill: "bg-red-50 border-red-200 text-[#B41C1C]",
        stageBg: "from-[#fff5f5] via-[#feebeb] to-[#fce1e1]",
        dot: "bg-[#D91A1A]",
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
    <div className="min-h-screen bg-[#f2f4f8]">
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

          {/* Crisp Split Studio Spotlight Stage */}
          {spotlightItem && (
            <div
              className="overflow-hidden rounded-3xl border border-white/15 bg-[#10131b] shadow-2xl"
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
                {/* Left Bright Studio Photography Frame (Eliminates dark hollow voids) */}
                <div
                  className={`lg:col-span-7 relative h-[250px] sm:h-[360px] lg:h-[420px] overflow-hidden bg-gradient-to-br ${
                    getCategoryStyle(spotlightItem.category).stageBg
                  } flex items-center justify-center group`}
                >
                  <img
                    key={spotlightItem.id}
                    src={spotlightItem.image}
                    alt={spotlightItem.title}
                    onClick={() => setLightboxIndex(safeSpotlightIdx)}
                    className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain p-4 sm:p-7 rounded-2xl drop-shadow-xl transition duration-500 group-hover:scale-[1.03] cursor-pointer"
                  />

                  <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2">
                    <span className="rounded-lg bg-[#D91A1A] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                      Featured Frame
                    </span>
                    <span className="rounded-lg bg-[#0b0d12]/85 px-2.5 py-1 font-mono text-[10px] font-bold text-white">
                      {String(safeSpotlightIdx + 1).padStart(2, "0")} /{" "}
                      {String(items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(safeSpotlightIdx)}
                    className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b0d12]/80 text-white hover:bg-[#D91A1A] transition cursor-pointer"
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
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#0b0d12]/75 text-white hover:bg-[#D91A1A] transition cursor-pointer"
                        aria-label="Previous featured frame"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightIndex((safeSpotlightIdx + 1) % items.length)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#0b0d12]/75 text-white hover:bg-[#D91A1A] transition cursor-pointer"
                        aria-label="Next featured frame"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Right Editorial Details & Quick Reel */}
                <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between bg-[#0e1118] border-t lg:border-t-0 lg:border-l border-white/10">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-widest text-[#ff8b92]">
                        {spotlightItem.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAutoPlay((p) => !p)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/12 px-2.5 py-1 text-[10px] font-semibold text-zinc-200 transition cursor-pointer"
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
                    <p className="mt-2 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {spotlightItem.caption}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(safeSpotlightIdx)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#D91A1A] px-4 py-2.5 text-xs font-extrabold text-[#0b0d12] hover:text-white transition cursor-pointer"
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

      {/* === 2. STICKY ARCHITECTURAL LIGHT FILTER DOCK === */}
      <div className="sticky top-[60px] sm:top-[70px] z-30 border-b border-slate-300/80 bg-[#f2f4f8]/94 backdrop-blur-md">
        <div className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                      ? "bg-[#0b0d12] text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-[#D91A1A] hover:text-[#0b0d12]"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active ? "bg-[#D91A1A] text-white" : "bg-slate-100 text-slate-600"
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
                className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-2 text-xs font-medium text-[#0b0d12] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode("bento")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  viewMode === "bento"
                    ? "bg-[#0b0d12] text-white"
                    : "text-slate-500 hover:text-[#0b0d12]"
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
                    ? "bg-[#0b0d12] text-white"
                    : "text-slate-500 hover:text-[#0b0d12]"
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

      {/* === 3. ALIGNED MODERN MULTI-COLOR PORTFOLIO SHOWCASE === */}
      <section className="mx-auto max-w-[1800px] lg:px-8 px-3.5 sm:px-6 py-8 sm:py-12">
        {items.length === 0 ? (
          <div className="techno-card rounded-3xl p-10 text-center">
            <Camera className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 font-display text-lg font-bold text-[#0b0d12]">
              No matching visuals found
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Try clearing your filter or switching to another gallery division.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl bg-[#D91A1A] hover:bg-[#B41C1C] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Show All Gallery Items
            </button>
          </div>
        ) : viewMode === "bento" ? (
          /* Mathematically Aligned Editorial Bento Blocks — Zero Uneven Ragged Columns! */
          <div className="space-y-4 sm:space-y-5">
            {bentoGroups.map((group, gIdx) => {
              const isFullFive = group.length === 5;
              const flipLeadRight = gIdx % 2 === 1;

              return (
                <div
                  key={`bento-group-${gIdx}`}
                  className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch`}
                >
                  {group.map(({ item, idx }, localIdx) => {
                    const style = getCategoryStyle(item.category);
                    const isLead = isFullFive && localIdx === 0;
                    const gridClass = isFullFive
                      ? isLead
                        ? `sm:col-span-2 lg:col-span-6 lg:row-span-2 min-h-[320px] lg:min-h-[470px] ${
                            flipLeadRight ? "lg:order-2" : ""
                          }`
                        : "lg:col-span-3 min-h-[228px]"
                      : group.length === 1
                        ? "sm:col-span-2 lg:col-span-12 min-h-[340px]"
                        : group.length === 2
                          ? "lg:col-span-6 min-h-[300px]"
                          : group.length === 3
                            ? "lg:col-span-4 min-h-[280px]"
                            : "lg:col-span-3 min-h-[260px]";

                    return (
                      <article
                        key={item.id}
                        className={`group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white hover:border-[#D91A1A]/75 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${gridClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r ${style.bar}`}
                        />

                        <button
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          className={`relative flex-1 w-full overflow-hidden bg-gradient-to-br ${style.stageBg} flex items-center justify-center cursor-pointer ${
                            isLead ? "p-6 sm:p-8" : "p-4"
                          }`}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                            className={`w-full object-contain rounded-xl drop-shadow-md transition-transform duration-500 ease-out group-hover:scale-105 ${
                              isLead ? "max-h-[290px] sm:max-h-[340px]" : "h-40 sm:h-44"
                            }`}
                          />

                          <span className="absolute top-3 left-3 rounded-lg bg-[#0b0d12]/85 px-2 py-0.5 font-mono text-[10px] font-extrabold text-white">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 border border-slate-200 text-[#0b0d12] shadow-xs group-hover:bg-[#D91A1A] group-hover:border-[#D91A1A] group-hover:text-white transition">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </span>
                        </button>

                        <div className="p-4 border-t border-slate-100 bg-white flex flex-col justify-between gap-2">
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
                              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-400 hover:text-[#D91A1A] transition cursor-pointer shrink-0"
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
                            <h3
                              className={`font-display font-extrabold text-[#0b0d12] group-hover:text-[#D91A1A] transition leading-snug ${
                                isLead ? "text-base sm:text-xl" : "text-xs sm:text-[15px] line-clamp-1"
                              }`}
                            >
                              {item.title}
                            </h3>
                          </button>

                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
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
          /* Uniform Perfectly Aligned 3-Column Architectural Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {items.map((item, idx) => {
              const style = getCategoryStyle(item.category);
              return (
                <article
                  key={item.id}
                  className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white hover:border-[#D91A1A]/75 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r ${style.bar}`}
                  />

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${style.stageBg} flex items-center justify-center p-5 cursor-pointer`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full object-contain rounded-xl drop-shadow-md transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-lg bg-[#0b0d12]/85 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 border border-slate-200 text-[#0b0d12] shadow-xs group-hover:bg-[#D91A1A] group-hover:border-[#D91A1A] group-hover:text-white transition">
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
                      <h3 className="mt-2 font-display text-sm sm:text-base font-extrabold text-[#0b0d12] group-hover:text-[#D91A1A] transition">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {item.caption}
                      </p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-400">
                        FRAME #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0b0d12] hover:text-[#D91A1A] cursor-pointer"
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
