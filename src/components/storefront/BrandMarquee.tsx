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
            ? "h-8 max-w-[84px] w-auto object-contain"
            : "h-9 sm:h-11 lg:h-12 max-w-[104px] sm:max-w-[124px] lg:max-w-[138px] w-auto object-contain"
        }
        loading="lazy"
      />
    );
  }

  const iconCls = "h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8";
  const iconStyle = { color };

  switch (iconKey) {
    case "arduino":
      return <SiArduino className="h-7 w-8 sm:h-8 sm:w-9" style={iconStyle} aria-hidden="true" />;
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

  // Ensure smooth seamless infinite scroll even when only a few brands are active
  const baseTrack =
    activeBrands.length < 6 ? [...activeBrands, ...activeBrands] : activeBrands;
  const loopList = [...baseTrack, ...baseTrack];

  return (
    <section
      aria-label="Stocked Electronics and Hardware Brands"
      className="relative overflow-hidden border-y-[1.5px] border-[#0D0D0E] bg-white text-[#0D0D0E]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, rgba(13, 13, 14, 0.055) 1px, transparent 0)",
        backgroundSize: "20px 20px",
      }}
    >
      {/* Signature Top Red-to-Black Precision Micro Rail */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#0D0D0E] via-[#D91A1A] to-[#0D0D0E]"
      />

      {/* Compact Editorial Strip Header */}
      <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 pt-3 sm:pt-3.5 pb-1.5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#0D0D0E]/20 bg-white px-2.5 sm:px-3 py-0.5 text-[9.5px] sm:text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#0D0D0E] shadow-[2px_2px_0px_#D91A1A]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D91A1A] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D91A1A]" />
          </span>
          <span>Stocked &amp; Supported Brands</span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#52545a]">
          <strong className="font-mono font-extrabold text-[#0D0D0E]">
            {activeBrands.length}+
          </strong>
          <span>Official Hardware Brands</span>
          <span className="text-[#D91A1A]">•</span>
          <span>Tap any brand to shop stock</span>
        </span>
      </div>

      {/* Seamless Scrolling Light Brand Ribbon */}
      <div className="relative py-2.5 sm:py-3.5 lg:py-4">
        {/* Crisp light left & right edge fade masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 lg:w-28 bg-gradient-to-r from-white via-white/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 lg:w-28 bg-gradient-to-l from-white via-white/90 to-transparent" />

        <div className="animate-marquee items-center gap-3.5 sm:gap-5 lg:gap-6 px-3">
          {loopList.map((brand, idx) => (
            <Link
              key={`${brand.id}-${idx}`}
              href={`/shop?q=${encodeURIComponent(brand.name)}`}
              className="group relative shrink-0 inline-flex items-center gap-3 sm:gap-4 rounded-xl border-[1.5px] border-[#0D0D0E] bg-white pl-3.5 pr-4 py-2 sm:pl-4 sm:pr-5 sm:py-2.5 lg:pl-4.5 lg:pr-5.5 lg:py-3 shadow-[3px_3px_0px_#0D0D0E] transition-all duration-250 hover:-translate-y-0.5 hover:border-[#D91A1A] hover:shadow-[4px_4px_0px_#D91A1A] overflow-hidden"
            >
              {/* Dual-Tone Left Crimson-to-Black Signature Edge Bar */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[4px] bg-gradient-to-b from-[#D91A1A] via-[#B41C1C] to-[#0D0D0E] transition-all duration-250 group-hover:w-[5px]"
              />

              {/* Subtle Top-Right Red Precision Corner Accent */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 bg-gradient-to-bl from-[#D91A1A] via-[#D91A1A] to-transparent opacity-80 group-hover:opacity-100 transition-opacity"
                style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
              />

              {/* Pure White Framed Logo Stage */}
              <span className="flex h-12 sm:h-13 lg:h-14 min-w-[66px] sm:min-w-[82px] lg:min-w-[94px] items-center justify-center rounded-lg border border-[#0D0D0E]/15 bg-white px-2.5 sm:px-3 transition-all duration-250 group-hover:border-[#D91A1A]/45 group-hover:scale-[1.03] shrink-0">
                <BrandLogoMark
                  iconKey={brand.iconKey}
                  color={brand.accentColor || "#D91A1A"}
                  customUrl={brand.customIconUrl}
                  name={brand.name}
                />
              </span>

              {/* Crisp Brand Name + Mono Category Tag */}
              <div className="leading-tight pr-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm sm:text-[15px] lg:text-base font-extrabold tracking-tight text-[#0D0D0E] group-hover:text-[#D91A1A] transition-colors whitespace-nowrap">
                    {brand.name}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#D91A1A] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shrink-0" />
                </div>
                <div className="mt-0.5 inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#52545a] whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D91A1A] shrink-0" />
                  <span>{brand.category}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Thin Crimson Accent Hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#D91A1A]/80 via-[#0D0D0E] to-[#D91A1A]/80"
      />
    </section>
  );
}
