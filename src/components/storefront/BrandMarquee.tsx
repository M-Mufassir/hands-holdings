"use client";

import React from "react";
import { BrandIconKey, MarqueeBrand } from "@/lib/types";
import { INITIAL_BRAND_MARQUEE } from "@/lib/seed-data";

export function BrandLogoMark({
  iconKey,
  color,
  customUrl,
  name,
  compact = false,
}: {
  iconKey: BrandIconKey;
  color: string;
  customUrl?: string;
  name: string;
  compact?: boolean;
}) {
  if (customUrl) {
    return (
      <img
        src={customUrl}
        alt={name}
        className={
          compact
            ? "h-8 max-w-[82px] w-auto object-contain"
            : "h-9 sm:h-10 lg:h-11 max-w-[96px] sm:max-w-[116px] lg:max-w-[128px] w-auto object-contain"
        }
        loading="lazy"
      />
    );
  }

  const iconCls = "h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8";

  switch (iconKey) {
    case "arduino":
      return (
        <svg viewBox="0 0 36 22" className="h-6 w-8 sm:h-7 sm:w-9 lg:h-8 lg:w-10" fill="none" aria-hidden="true">
          <path
            d="M10.5 4.5C6.9 4.5 4 7.4 4 11s2.9 6.5 6.5 6.5c3.8 0 6-3.6 7.5-6.5 1.5-2.9 3.7-6.5 7.5-6.5 3.6 0 6.5 2.9 6.5 6.5s-2.9 6.5-6.5 6.5c-3.8 0-6-3.6-7.5-6.5-1.5-2.9-3.7-6.5-7.5-6.5Z"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M8.5 11h4M23.5 11h4M25.5 9v4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "esp32":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <rect x="7" y="7" width="14" height="14" rx="2.5" stroke={color} strokeWidth="2.1" />
          <path
            d="M10 3v4M14 3v4M18 3v4M10 21v4M14 21v4M18 21v4M3 10h4M3 14h4M3 18h4M21 10h4M21 14h4M21 18h4"
            stroke="#94a3b8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M11 15.5a4.2 4.2 0 0 1 6 0M12.7 17.5a1.9 1.9 0 0 1 2.6 0" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="14" cy="11.8" r="1.3" fill={color} />
        </svg>
      );

    case "raspberry":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <rect x="4" y="6" width="20" height="16" rx="3" stroke={color} strokeWidth="2" />
          <circle cx="9.5" cy="12" r="2" fill={color} />
          <circle cx="15" cy="12" r="2" fill="#fff" opacity="0.85" />
          <rect x="8" y="16.5" width="12" height="2.4" rx="1" fill="#94a3b8" />
          <circle cx="20" cy="10" r="1.2" fill="#22c55e" />
        </svg>
      );

    case "chip":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <rect x="6" y="6" width="16" height="16" rx="2.5" fill={color} fillOpacity="0.22" stroke="#60a5fa" strokeWidth="2" />
          <rect x="10.5" y="10.5" width="7" height="7" rx="1" fill="#fff" />
          <path d="M9 2.5v3.5M14 2.5v3.5M19 2.5v3.5M9 22v3.5M14 22v3.5M19 22v3.5" stroke="#60a5fa" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case "sharp":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <rect x="3" y="6" width="22" height="11" rx="2.5" stroke={color} strokeWidth="2.1" />
          <path d="M7 13h14" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9 20l-1 4M14 20v4.5M19 20l1 4" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "solar":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="5" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="2" />
          <path
            d="M14 3v3M14 22v3M3 14h3M22 14h3M6.2 6.2l2.1 2.1M19.7 19.7l2.1 2.1M21.8 6.2l-2.1 2.1M8.3 19.7l-2.1 2.1"
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "led":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <path
            d="M9.5 17.5a6.5 6.5 0 1 1 9 0c-1 1-1.5 2-1.5 3H11c0-1-.5-2-1.5-3Z"
            fill={color}
            fillOpacity="0.25"
            stroke={color}
            strokeWidth="2"
          />
          <path d="M11 23.5h6M12.5 13l1.5-2.5 1.5 2.5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "fan":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="2.6" fill="#fff" />
          <path
            d="M14 11.4C14 7 18 4 20 6c1.5 1.5-.8 5.4-3.4 6.7M16.6 14C21 14 24 18 22 20c-1.5 1.5-5.4-.8-6.7-3.4M14 16.6C14 21 10 24 8 22c-1.5-1.5.8-5.4 3.4-6.7M11.4 14C7 14 4 10 6 8c1.5-1.5 5.4.8 6.7 3.4"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );

    case "welder":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <path
            d="M16 3L7 15h6l-1 10 9-12h-6l1-10Z"
            fill={color}
            fillOpacity="0.28"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "meter":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <rect x="6" y="3.5" width="16" height="21" rx="3" stroke={color} strokeWidth="2" />
          <rect x="9" y="6.5" width="10" height="5" rx="1" fill="#38bdf8" fillOpacity="0.35" stroke="#38bdf8" strokeWidth="1.3" />
          <circle cx="14" cy="17.5" r="3.2" stroke="#fff" strokeWidth="1.7" />
          <path d="M14 17.5l2-1.8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "bolt":
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="10" stroke={color} strokeWidth="2" strokeDasharray="3 2" />
          <path d="M15.2 7.5L10 15h4l-1.2 5.5L18 13h-4l1.2-5.5Z" fill={color} />
        </svg>
      );

    case "sensor":
    default:
      return (
        <svg viewBox="0 0 28 28" className={iconCls} fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="3.2" fill={color} />
          <path
            d="M8.5 8.5a7.8 7.8 0 0 0 0 11M19.5 8.5a7.8 7.8 0 0 1 0 11M5.2 5.5a12.5 12.5 0 0 0 0 17M22.8 5.5a12.5 12.5 0 0 1 0 17"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      );
  }
}

export function BrandMarquee({ brands }: { brands?: MarqueeBrand[] }) {
  const activeBrands = (brands && brands.length > 0 ? brands : INITIAL_BRAND_MARQUEE).filter(
    (b) => b.active !== false
  );

  if (activeBrands.length === 0) return null;

  const loopList = [...activeBrands, ...activeBrands];

  return (
    <div className="relative overflow-hidden border-y border-slate-700/80 bg-[#090d16] py-4 sm:py-5 lg:py-6 text-white">
      {/* Subtle left & right fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 lg:w-28 bg-gradient-to-r from-[#090d16] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 lg:w-28 bg-gradient-to-l from-[#090d16] to-transparent" />

      <div className="animate-marquee items-center gap-3.5 sm:gap-5 lg:gap-6 px-3">
        {loopList.map((brand, idx) => (
          <div
            key={`${brand.id}-${idx}`}
            className="group shrink-0 inline-flex items-center gap-3 sm:gap-3.5 lg:gap-4 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.09] hover:border-white/30 px-3.5 py-2.5 sm:px-4.5 sm:py-3 lg:px-5 lg:py-3.5 transition backdrop-blur-sm shadow-sm"
          >
            <span
              className="flex h-12 sm:h-13 lg:h-14 min-w-[54px] sm:min-w-[64px] items-center justify-center rounded-lg border border-white/10 bg-[#0d1422] px-2.5 sm:px-3 shadow-inner shrink-0"
              style={{ boxShadow: `0 0 24px -8px ${brand.accentColor}` }}
            >
              <BrandLogoMark
                iconKey={brand.iconKey}
                color={brand.accentColor || "#d4181f"}
                customUrl={brand.customIconUrl}
                name={brand.name}
              />
            </span>
            <div className="leading-tight pr-1">
              <div className="font-display text-sm sm:text-[15px] lg:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                {brand.name}
              </div>
              <div className="mt-0.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-300/85 whitespace-nowrap">
                {brand.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
