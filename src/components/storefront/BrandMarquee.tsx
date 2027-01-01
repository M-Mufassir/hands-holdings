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
            ? "h-7 max-w-[78px] w-auto object-contain"
            : "h-8 sm:h-9 lg:h-10 max-w-[92px] sm:max-w-[108px] lg:max-w-[120px] w-auto object-contain"
        }
        loading="lazy"
      />
    );
  }

  const iconCls = "h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7";
  const iconStyle = { color };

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

  // Seamless infinite GPU marquee loop
  const baseTrack =
    activeBrands.length < 6 ? [...activeBrands, ...activeBrands] : activeBrands;
  const loopList = [...baseTrack, ...baseTrack];

  return (
    <section
      aria-label="Stocked Electronics and Hardware Brands"
      className="relative overflow-hidden border-y border-white/10 bg-[#07080b] text-white"
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 0%, rgba(217, 26, 26, 0.14), transparent 58%), radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.04) 1px, transparent 0)",
        backgroundSize: "100% 100%, 24px 24px",
      }}
    >
      {/* Top Crimson Laser Rail */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#D91A1A] to-transparent opacity-90"
      />

      {/* Sleek Dark Strip Header */}
      <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 pt-3 pb-1.5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D91A1A]/45 bg-[#D91A1A]/12 px-3 py-0.5 text-[9.5px] sm:text-[10px] font-mono font-extrabold uppercase tracking-[0.18em] text-zinc-100">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff3b47] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D91A1A]" />
          </span>
          <span>Stocked &amp; Supported Brands</span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[10.5px] font-medium text-zinc-400">
          <strong className="font-mono font-extrabold text-white">
            {activeBrands.length}+
          </strong>
          <span>Official Hardware Brands</span>
          <span className="text-[#D91A1A]">•</span>
          <span>Tap any brand to shop stock</span>
        </span>
      </div>

      {/* Optimized Dark Obsidian Infinite Brand Ribbon */}
      <div className="relative py-3 sm:py-3.5 lg:py-4">
        {/* Smooth Dark Edge Masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-24 lg:w-32 bg-gradient-to-r from-[#07080b] via-[#07080b]/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-24 lg:w-32 bg-gradient-to-l from-[#07080b] via-[#07080b]/90 to-transparent" />

        <div className="animate-marquee items-center gap-3 sm:gap-4 lg:gap-5 px-3 will-change-transform">
          {loopList.map((brand, idx) => (
            <Link
              key={`${brand.id}-${idx}`}
              href={`/shop?q=${encodeURIComponent(brand.name)}`}
              className="group relative shrink-0 inline-flex items-center gap-3 sm:gap-3.5 rounded-xl border border-white/10 bg-gradient-to-br from-[#141720] via-[#0f1118] to-[#0a0b0f] pl-3 pr-4 py-2 sm:pl-3.5 sm:pr-4.5 sm:py-2.5 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D91A1A]/75 hover:shadow-[0_10px_28px_-8px_rgba(217,26,26,0.48)] overflow-hidden"
            >
              {/* Subtle Left Neon Crimson Indicator Bar */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-[#ff3b47] via-[#D91A1A] to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
              />

              {/* Crisp Pure-White Inner Logo Pod (keeps colorful hardware logos razor-sharp on dark cards) */}
              <span className="flex h-10 sm:h-11 lg:h-12 min-w-[60px] sm:min-w-[74px] lg:min-w-[84px] items-center justify-center rounded-lg bg-white px-2.5 shadow-inner ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-[1.04] shrink-0">
                <BrandLogoMark
                  iconKey={brand.iconKey}
                  color={brand.accentColor || "#D91A1A"}
                  customUrl={brand.customIconUrl}
                  name={brand.name}
                />
              </span>

              {/* Brand Name + Technical Category */}
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-xs sm:text-sm lg:text-[15px] font-extrabold tracking-tight text-white group-hover:text-[#ff7a82] transition-colors whitespace-nowrap">
                    {brand.name}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#ff3b47] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shrink-0" />
                </div>
                <div className="mt-0.5 inline-flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 group-hover:text-zinc-300 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D91A1A] shrink-0" />
                  <span>{brand.category}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
