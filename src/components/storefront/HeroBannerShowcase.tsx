"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Pause,
  Play,
  Gift,
} from "lucide-react";
import { PromoBanner } from "@/lib/types";

interface HeroBannerShowcaseProps {
  slides: PromoBanner[];
  christmasEnabled?: boolean;
  christmasHighlight?: string;
  christmasCode?: string;
  onOpenChristmas?: () => void;
}

export function HeroBannerShowcase({
  slides,
  christmasEnabled,
  christmasHighlight,
  christmasCode,
  onOpenChristmas,
}: HeroBannerShowcaseProps) {
  const activeSlides = slides.filter((s) => s.active);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = activeSlides.length > 0 ? index % activeSlides.length : 0;
  const current = activeSlides[safeIndex];

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, activeSlides.length]);

  if (!current) return null;

  const goPrev = () =>
    setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % activeSlides.length);

  return (
    <div
      className="relative space-y-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Main Framed Banner Preview Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#121721] shadow-2xl shadow-black/50">
        {/* Top Browser/Showcase Header Strip */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0c1017]/90 px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 rounded-full bg-[#d4181f] shrink-0" />
            <span className="truncate text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
              {current.tag}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[11px] text-slate-400 mr-1">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(activeSlides.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play banner showcase" : "Pause banner showcase"}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous banner"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next banner"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Uncropped Crisp Banner Display Stage with Ambient Backdrop */}
        <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#0a0e14]">
          {/* Soft ambient blurred fill so any poster aspect ratio looks tailored */}
          <img
            key={`bg-${current.id}`}
            src={current.image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/45" />

          {/* Actual Crisp Hands Holding Banner / Poster (Never cropped!) */}
          <Link
            href={current.ctaLink || "/shop"}
            className="relative z-10 flex h-full w-full items-center justify-center p-3 sm:p-4"
          >
            <img
              key={`fg-${current.id}`}
              src={current.image}
              alt={current.title}
              className="animate-fade-scale max-h-full max-w-full rounded-xl object-contain shadow-2xl ring-1 ring-white/15"
            />
          </Link>
        </div>

        {/* Bottom Caption & Direct Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 bg-[#0c1017]/95 px-4 sm:px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="font-display text-sm sm:text-[15px] font-bold text-white truncate">
              {current.title}
            </h3>
            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{current.subtitle}</p>
          </div>
          <Link
            href={current.ctaLink || "/shop"}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-4 py-2 text-xs font-bold text-white transition"
          >
            <span>{current.ctaText || "Explore"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Interactive Banner Thumbnail Preview Rail */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {activeSlides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndex(idx)}
              className={`group relative aspect-[16/11] overflow-hidden rounded-xl border-2 bg-[#121721] transition cursor-pointer ${
                isActive
                  ? "border-[#d4181f] ring-2 ring-[#d4181f]/35 scale-[1.02]"
                  : "border-white/12 opacity-65 hover:opacity-100 hover:border-white/30"
              }`}
              title={slide.title}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="h-full w-full object-cover"
              />
              {isActive && (
                <div className="absolute inset-x-0 bottom-0 h-1 bg-[#d4181f]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Subtle Festive Quick-Trigger Bar (doesn't overlap banner artwork!) */}
      {christmasEnabled && onOpenChristmas && (
        <button
          type="button"
          onClick={onOpenChristmas}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#e8c56b]/35 bg-gradient-to-r from-[#0c3b2e]/90 via-[#102620]/90 to-[#2b0c10]/90 px-4 py-2.5 text-left transition hover:border-[#e8c56b]/70 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e8c56b]/20 text-[#f8df9b]">
              <Gift className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#f8df9b]">
                Christmas Season Offer
              </div>
              <div className="truncate text-xs font-bold text-white">
                {christmasHighlight} • Apply Code{" "}
                <span className="font-mono text-[#f8df9b]">{christmasCode}</span>
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">
            Open Offer →
          </span>
        </button>
      )}
    </div>
  );
}
