"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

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
      <OptimizedImage
        src={customUrl}
        alt={name}
        className={
          compact
            ? "h-7 max-w-[78px] w-auto object-contain"
            : "h-7 sm:h-8 lg:h-9 max-w-[88px] sm:max-w-[104px] lg:max-w-[116px] w-auto object-contain"
        }
        style={
          neonDark
            ? {
                filter: "invert(1) hue-rotate(180deg) saturate(1.35) contrast(1.08) brightness(1.08)",
                mixBlendMode: "screen",
              }
            : undefined
        }
        loading="lazy"
        decoding="async"
      />
    );
  }

  const iconCls = "h-5 w-5 sm:h-6 sm:w-6";
  const iconStyle = {
    color,
    filter: neonDark ? `drop-shadow(0 0 8px ${color}88)` : undefined,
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

function BrandPill({ brand, idx }: { brand: MarqueeBrand; idx: number }) {
  const accent = brand.accentColor || "#E11D2E";
  return (
    <Link
      key={`${brand.id}-${idx}`}
      href={`/shop?q=${encodeURIComponent(brand.name)}`}
      className="group/pill relative shrink-0 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] hover:bg-white/[0.08] hover:border-[#ff4d5a]/65 pl-2.5 pr-4 py-2 transition-all duration-300 hover:-translate-y-0.5"
    >
      <span className="relative flex h-9 sm:h-10 min-w-[60px] sm:min-w-[74px] items-center justify-center rounded-xl bg-[#0b0809] border border-white/10 group-hover/pill:border-white/25 px-2.5 opacity-80 saturate-50 group-hover/pill:opacity-100 group-hover/pill:saturate-125 transition-all duration-300 shrink-0 overflow-hidden">
        <BrandLogoMark
          iconKey={brand.iconKey}
          color={accent}
          customUrl={brand.customIconUrl}
          name={brand.name}
          neonDark
        />
      </span>

      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span className="font-display text-xs sm:text-sm font-extrabold tracking-tight text-slate-200 group-hover/pill:text-white transition-colors whitespace-nowrap">
            {brand.name}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#ff5a67] opacity-0 -translate-x-1 transition-all duration-200 group-hover/pill:opacity-100 group-hover/pill:translate-x-0 shrink-0" />
        </div>
        <div className="mt-0.5 inline-flex items-center gap-1.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-400 group-hover/pill:text-cyan-200 transition-colors whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d5a]/80 group-hover/pill:bg-cyan-300 transition-colors shrink-0" />
          <span>{brand.category}</span>
        </div>
      </div>
    </Link>
  );
}

export function BrandMarquee({ brands }: { brands?: MarqueeBrand[] }) {
  const activeBrands = (brands && brands.length > 0 ? brands : INITIAL_BRAND_MARQUEE).filter(
    (b) => b.active !== false
  );

  if (activeBrands.length === 0) return null;

  const padded = activeBrands.length < 6 ? [...activeBrands, ...activeBrands] : activeBrands;
  const mid = Math.ceil(padded.length / 2);
  const rotated = [...padded.slice(mid), ...padded.slice(0, mid)];

  const rowOne = [...padded, ...padded];
  const rowTwo = [...rotated, ...rotated];

  return (
    <section
      aria-label="Stocked Electronics and Hardware Brands"
      className="marquee-group relative overflow-hidden border-y border-white/10 bg-[#0b0809] text-white py-5 sm:py-6"
    >
      <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 mb-3.5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.2em] text-slate-300">
          <span className="h-2 w-2 rounded-full bg-[#E11D2E]" />
          <span>Stocked &amp; Supported Hardware Brands</span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
          <strong className="font-mono font-extrabold text-white">{activeBrands.length}+</strong>
          <span>verified brands • hover to pause &amp; inspect</span>
        </span>
      </div>

      {/* Two-Row Counter-Direction Kinetic Streams */}
      <div className="relative space-y-2.5 sm:space-y-3">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-28 bg-gradient-to-r from-[#0b0809] via-[#0b0809]/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-28 bg-gradient-to-l from-[#0b0809] via-[#0b0809]/90 to-transparent" />

        <div className="animate-marquee items-center gap-2.5 sm:gap-3.5 px-3 will-change-transform">
          {rowOne.map((brand, idx) => (
            <BrandPill key={`r1-${brand.id}-${idx}`} brand={brand} idx={idx} />
          ))}
        </div>

        <div className="animate-marquee-reverse items-center gap-2.5 sm:gap-3.5 px-3 will-change-transform">
          {rowTwo.map((brand, idx) => (
            <BrandPill key={`r2-${brand.id}-${idx}`} brand={brand} idx={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
