"use client";

import React from "react";
import { SiArduino, SiEspressif, SiRaspberrypi, SiStmicroelectronics } from "react-icons/si";
import { Fan, Flame, Gauge, Lightbulb, Radio, Sun, Wind, Zap } from "lucide-react";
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

  const loopList = [...activeBrands, ...activeBrands];

  return (
    <div className="relative overflow-hidden border-y border-[#262626] bg-[#0D0D0E] py-4 sm:py-5 lg:py-6 text-white">
      {/* Subtle left & right fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 lg:w-28 bg-gradient-to-r from-[#0D0D0E] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 lg:w-28 bg-gradient-to-l from-[#0D0D0E] to-transparent" />

      <div className="animate-marquee items-center gap-3.5 sm:gap-5 lg:gap-6 px-3">
        {loopList.map((brand, idx) => (
          <div
            key={`${brand.id}-${idx}`}
            className="group shrink-0 inline-flex items-center gap-3 sm:gap-3.5 lg:gap-4 rounded-xl border border-white/12 bg-gradient-to-br from-[#212224] to-[#141416] hover:from-[#2c1a1c] hover:to-[#212224] hover:border-[#D91A1A]/65 px-3.5 py-2.5 sm:px-4.5 sm:py-3 lg:px-5 lg:py-3.5 transition backdrop-blur-sm shadow-sm"
          >
            <span className="flex h-12 sm:h-13 lg:h-14 min-w-[54px] sm:min-w-[64px] items-center justify-center rounded-lg border border-white/10 bg-[#0D0D0E] px-2.5 sm:px-3 shadow-inner shrink-0">
              <BrandLogoMark
                iconKey={brand.iconKey}
                color={brand.accentColor || "#D91A1A"}
                customUrl={brand.customIconUrl}
                name={brand.name}
              />
            </span>
            <div className="leading-tight pr-1">
              <div className="font-display text-sm sm:text-[15px] lg:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                {brand.name}
              </div>
              <div className="mt-0.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#BFBFBF] whitespace-nowrap">
                {brand.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
