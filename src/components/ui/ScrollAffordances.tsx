"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";

interface HorizontalScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  trackClassName?: string;
  theme?: "light" | "dark";
  stepRatio?: number;
  showSwipeHint?: boolean;
  ariaLabel?: string;
}

/**
 * Reusable horizontal scroll container with smart Left/Right arrow buttons & edge fade cues
 * that appear dynamically whenever hidden items exist off-screen left or right.
 */
export function HorizontalScrollArea({
  children,
  className = "",
  trackClassName = "",
  theme = "light",
  stepRatio = 0.68,
  showSwipeHint = false,
  ariaLabel = "Scrollable strip",
}: HorizontalScrollAreaProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanLeft(el.scrollLeft > 6);
    setCanRight(maxScroll > 6 && el.scrollLeft < maxScroll - 6);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    measure();

    const onScroll = () => measure();
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);

    const mo = new MutationObserver(() => measure());
    mo.observe(el, { childList: true, subtree: true });

    window.addEventListener("resize", measure, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const scrollStep = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const delta = Math.max(180, Math.round(el.clientWidth * stepRatio));
    el.scrollBy({ left: dir * delta, behavior: "smooth" });
  };

  const isDark = theme === "dark";

  return (
    <div className={`relative group/hscroll ${className}`}>
      {/* Left Fade + Arrow */}
      {canLeft && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-12 rounded-l-lg ${
              isDark
                ? "bg-gradient-to-r from-[#0c1220] via-[#0c1220]/85 to-transparent"
                : "bg-gradient-to-r from-[#f3f5f9] via-[#f3f5f9]/85 to-transparent"
            }`}
          />
          <button
            type="button"
            onClick={() => scrollStep(-1)}
            aria-label={`Scroll ${ariaLabel} left`}
            className={`absolute left-1 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
              isDark
                ? "border-white/25 bg-[#121a2d]/95 hover:bg-[#d4181f] hover:border-[#ff7a82] text-white"
                : "border-slate-300 bg-white/95 hover:bg-[#0d1117] hover:border-[#0d1117] text-slate-800 hover:text-white"
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Scroll Track */}
      <div
        ref={trackRef}
        className={`overflow-x-auto no-scrollbar scroll-smooth ${trackClassName}`}
      >
        {children}
      </div>

      {/* Right Fade + Arrow */}
      {canRight && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-14 rounded-r-lg ${
              isDark
                ? "bg-gradient-to-l from-[#0b101c] via-[#0b101c]/88 to-transparent"
                : "bg-gradient-to-l from-[#f3f5f9] via-[#f3f5f9]/88 to-transparent"
            }`}
          />
          <button
            type="button"
            onClick={() => scrollStep(1)}
            aria-label={`Scroll ${ariaLabel} right`}
            className={`absolute right-1 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
              isDark
                ? "border-[#ff7a82]/50 bg-[#121a2d]/95 hover:bg-[#d4181f] hover:border-[#ff7a82] text-white"
                : "border-slate-300 bg-white/95 hover:bg-[#d4181f] hover:border-[#d4181f] text-slate-800 hover:text-white"
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Optional compact subtle mobile hint when overflowing right */}
      {showSwipeHint && canRight && !canLeft && (
        <div
          aria-hidden="true"
          className="pointer-events-none sm:hidden absolute -bottom-4 right-1 flex items-center gap-0.5 text-[9.5px] font-bold text-slate-500"
        >
          <span>More</span>
          <ChevronRight className="h-3 w-3 animate-pulse text-[#d4181f]" />
        </div>
      )}
    </div>
  );
}

interface VerticalScrollCueProps {
  children: React.ReactNode;
  className?: string;
  scrollClassName?: string;
  theme?: "light" | "dark";
  compact?: boolean;
  downLabel?: string;
  stepPx?: number;
}

/**
 * Reusable vertical scroll container (works seamlessly with invisible scrollbars!)
 * that reveals sleek top ↑ and bottom ↓ arrows + subtle edge fade whenever content
 * extends above or below the visible box.
 */
export function VerticalScrollCue({
  children,
  className = "",
  scrollClassName = "",
  theme = "light",
  compact = false,
  downLabel = "Scroll",
  stepPx = 220,
}: VerticalScrollCueProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [canUp, setCanUp] = useState(false);
  const [canDown, setCanDown] = useState(false);

  const measure = useCallback(() => {
    const el = boxRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    setCanUp(el.scrollTop > 10);
    setCanDown(maxScroll > 12 && el.scrollTop < maxScroll - 10);
  }, []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    measure();

    const onScroll = () => measure();
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);

    const mo = new MutationObserver(() => measure());
    mo.observe(el, { childList: true, subtree: true });

    window.addEventListener("resize", measure, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const scrollVertical = (dir: -1 | 1) => {
    const el = boxRef.current;
    if (!el) return;
    el.scrollBy({ top: dir * stepPx, behavior: "smooth" });
  };

  const isDark = theme === "dark";

  return (
    <div className={`relative flex flex-col min-h-0 ${className}`}>
      {/* Top Edge Fade + Scroll-Up Micro Button */}
      {canUp && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center pt-1.5 pb-4 rounded-t-lg ${
            isDark
              ? "bg-gradient-to-b from-[#0d1321] via-[#0d1321]/85 to-transparent"
              : "bg-gradient-to-b from-white via-white/90 to-transparent"
          }`}
        >
          <button
            type="button"
            onClick={() => scrollVertical(-1)}
            aria-label="Scroll up"
            className={`pointer-events-auto inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-sm transition active:scale-95 cursor-pointer ${
              isDark
                ? "border-white/20 bg-[#1a243b]/95 hover:bg-[#d4181f] text-slate-100"
                : "border-slate-300 bg-white/95 hover:bg-[#0d1117] hover:text-white text-slate-700"
            }`}
          >
            <ChevronUp className="h-3 w-3" />
            {!compact && <span>Up</span>}
          </button>
        </div>
      )}

      {/* Scrollable Inner Box */}
      <div
        ref={boxRef}
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar ${scrollClassName}`}
      >
        {children}
      </div>

      {/* Bottom Edge Fade + Scroll-Down Micro Button */}
      {canDown && (
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center pt-5 pb-1.5 rounded-b-lg ${
            isDark
              ? "bg-gradient-to-t from-[#0d1321] via-[#0d1321]/90 to-transparent"
              : "bg-gradient-to-t from-white via-white/92 to-transparent"
          }`}
        >
          <button
            type="button"
            onClick={() => scrollVertical(1)}
            aria-label="Scroll down for more"
            className={`pointer-events-auto inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold shadow-md transition active:scale-95 cursor-pointer ${
              isDark
                ? "border-[#ff7a82]/45 bg-[#182238]/95 hover:bg-[#d4181f] hover:border-[#ff7a82] text-white"
                : "border-slate-300 bg-white/95 hover:bg-[#d4181f] hover:border-[#d4181f] hover:text-white text-slate-800"
            }`}
          >
            {!compact && <span>{downLabel}</span>}
            <ChevronDown className="h-3 w-3 animate-bounce" />
          </button>
        </div>
      )}
    </div>
  );
}
