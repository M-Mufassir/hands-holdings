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

  return (
    <section className="wrap section !pt-0">
      <h2 className="h-section">Brands we stock</h2>
      <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4 lg:grid-cols-6">
        {activeBrands.map((brand) => (
          <li key={brand.id} className="flex min-h-24 flex-col items-center justify-center gap-2 bg-white p-4 text-center last:grow">
            <BrandLogoMark iconKey={brand.iconKey} color={brand.accentColor || "#e11d2e"} customUrl={brand.customIconUrl} name={brand.name} compact />
            <span className="text-sm font-bold">{brand.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
