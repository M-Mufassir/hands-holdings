"use client";

import React from "react";
import Link from "next/link";
import { SiArduino, SiEspressif, SiRaspberrypi, SiStmicroelectronics } from "react-icons/si";
import { ArrowUpRight, Fan, Flame, Gauge, Lightbulb, Radio, Sun, Wind, Zap } from "lucide-react";
import { BrandIconKey, MarqueeBrand } from "@/lib/types";
import { INITIAL_BRAND_MARQUEE } from "@/lib/seed-data";

export function BrandLogoMark({
  iconKey,
  color,
  customUrl,
  name,
  compact = false,
  neonDark = false,
}: {
  iconKey: BrandIconKey;
  color: string;
  customUrl?: string;
  name: string;
  compact?: boolean;
  neonDark?: boolean;
}) {
  if (customUrl) {
    return (
      <img
        src={customUrl}
        alt={name}
        className={
          compact
            ? "h-7 max-w-[78px] w-auto object-contain"
            : "h-8 sm:h-9 lg:h-10 max-w-[92px] sm:max-w-[108px] lg:max-w-[120px] w-auto object-contain"
        }
        style={
          neonDark
            ? {
                // Transforms white-background logo scans into luminous transparent neon marks on dark glass!
                filter: "invert(1) hue-rotate(180deg) saturate(1.45) contrast(1.08) brightness(1.08)",
                mixBlendMode: "screen",
              }
            : undefined
        }
        loading="lazy"
        decoding="async"
      />
    );
  }

  const iconCls = "h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7";
  const iconStyle = {
    color,
    filter: neonDark ? `drop-shadow(0 0 8px ${color}99)` : undefined,
  };

  switch (iconKey) {
    case "arduino":
      return <SiArduino className="h-6 w-7 sm:h-7 sm:w-8" style={iconStyle} aria-hidden="true" />;
    case "esp32":
      return <SiEspressif className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "raspberry":
      return <SiRaspberrypi className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "chip":
      return <SiStmicroelectronics className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "sharp":
      return <Wind className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "solar":
      return <Sun className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "led":
      return <Lightbulb className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "fan":
      return <Fan className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "welder":
      return <Flame className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "meter":
      return <Gauge className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "bolt":
      return <Zap className={iconCls} style={iconStyle} aria-hidden="true" />;
    case "sensor":
    default:
      return <Radio className={iconCls} style={iconStyle} aria-hidden="true" />;
  }
}

export function BrandMarquee({ brands }: { brands?: MarqueeBrand[] }) {
  const activeBrands = (brands && brands.length > 0 ? brands : INITIAL_BRAND_MARQUEE).filter(
    (b) => b.active !== false
  );

  if (activeBrands.length === 0) return null;

  const baseTrack =
    activeBrands.length < 6 ? [...activeBrands, ...activeBrands] : activeBrands;
  const loopList = [...baseTrack, ...baseTrack];

  return (
    <section
      aria-label="Stocked Electronics and Hardware Brands"
      className="relative overflow-hidden border-y border-sky-400/20 bg-[#0d121e] text-white"
      style={{
        backgroundImage:
          "radial-gradient(circle at 22% 0%, rgba(225, 29, 46, 0.2), transparent 46%), radial-gradient(circle at 78% 100%, rgba(14, 165, 233, 0.2), transparent 48%), linear-gradient(180deg, #101726 0%, #0b101b 100%)",
      }}
    >
      {/* Top Dual-Tone Neon Crimson -> Electric Cobalt Laser Rail */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-gradient-to-r from-transparent via-[#FF2A3C] via-50% to-[#38BDF8] opacity-95"
      />

      {/* Illuminated Strip Header */}
      <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 pt-3.5 pb-1.5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/12 px-3 py-0.5 text-[9.5px] sm:text-[10px] font-mono font-extrabold uppercase tracking-[0.18em] text-sky-100">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#38bdf8] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff3b4c]" />
          </span>
          <span>Stocked &amp; Supported Brands</span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[10.5px] font-medium text-slate-300">
          <strong className="font-mono font-extrabold text-sky-300">
            {activeBrands.length}+
          </strong>
          <span>Official Hardware Brands</span>
          <span className="text-[#ff3b4c]">•</span>
          <span>Tap any neon brand pod to shop stock</span>
        </span>
      </div>

      {/* Neon Smoked-Glass Infinite Brand Ribbon (Zero Harsh White Boxes!) */}
      <div className="relative py-3.5 sm:py-4 lg:py-4.5">
        {/* Smooth Midnight-Slate Edge Masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-24 lg:w-32 bg-gradient-to-r from-[#0d121e] via-[#0d121e]/92 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-24 lg:w-32 bg-gradient-to-l from-[#0d121e] via-[#0d121e]/92 to-transparent" />

        <div className="animate-marquee items-center gap-3.5 sm:gap-4 lg:gap-5 px-3 will-change-transform">
          {loopList.map((brand, idx) => {
            const accent = brand.accentColor || "#E11D2E";
            return (
              <Link
                key={`${brand.id}-${idx}`}
                href={`/shop?q=${encodeURIComponent(brand.name)}`}
                className="group relative shrink-0 inline-flex items-center gap-3 sm:gap-3.5 rounded-2xl border border-slate-500/30 bg-gradient-to-br from-[#192236] via-[#121929] to-[#0c111d] pl-3 pr-4 py-2 sm:pl-3.5 sm:pr-5 sm:py-2.5 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.75)] transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/75 overflow-hidden"
                style={{
                  boxShadow: `0 10px 26px -12px ${accent}55, inset 0 1px 0 rgba(255,255,255,0.08)`,
                }}
              >
                {/* Brand-Matched Neon Top Accent Line */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-75 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `linear-gradient(90deg, ${accent}, #38bdf8, transparent)`,
                  }}
                />

                {/* Smoked Dark Neon Glass Logo Capsule (ZERO Harsh White Background!) */}
                <span
                  className="relative flex h-10 sm:h-11 lg:h-12 min-w-[64px] sm:min-w-[78px] lg:min-w-[88px] items-center justify-center rounded-xl bg-[#090d16] px-2.5 transition-transform duration-300 group-hover:scale-[1.05] shrink-0 overflow-hidden"
                  style={{
                    border: `1px solid ${accent}55`,
                    boxShadow: `inset 0 0 18px -6px ${accent}66`,
                  }}
                >
                  <BrandLogoMark
                    iconKey={brand.iconKey}
                    color={accent}
                    customUrl={brand.customIconUrl}
                    name={brand.name}
                    neonDark
                  />
                </span>

                {/* Brand Name + Glowing Category Tag */}
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-xs sm:text-sm lg:text-[15px] font-extrabold tracking-tight text-white group-hover:text-sky-200 transition-colors whitespace-nowrap">
                      {brand.name}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#38bdf8] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shrink-0" />
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 group-hover:text-white whitespace-nowrap">
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: accent,
                        boxShadow: `0 0 8px ${accent}`,
                      }}
                    />
                    <span>{brand.category}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Subtle Neon Rail */}
      <div
        aria-hidden="true"
        className="h-[1.5px] w-full bg-gradient-to-r from-[#38BDF8]/50 via-transparent to-[#FF2A3C]/60"
      />
    </section>
  );
}
