"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import type { GalleryItem } from "@/lib/types";

/**
 * True masonry gallery — every frame keeps its own proportion, so tiles are never
 * the same size and nothing is cropped. Each image is analysed once in the browser:
 *   - "product" (near-white studio background)  -> sits on a light mist tile, blended (multiply)
 *   - "photo"   (posters, banners, showroom)    -> shown whole, full-bleed
 * The admin can override the tile shape per image via `layout` (tall / wide / square).
 */

type Treatment = "product" | "photo";
interface Meta {
  ratio: number; // width / height
  treatment: Treatment;
}

const metaCache = new Map<string, Meta>();

function analyse(src: string): Promise<Meta> {
  const cached = metaCache.get(src);
  if (cached) return Promise.resolve(cached);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
      let treatment: Treatment = "photo";
      try {
        const size = 24;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(img, 0, 0, size, size);
          const points: [number, number][] = [
            [0, 0], [size - 1, 0], [0, size - 1], [size - 1, size - 1],
            [size >> 1, 0], [size >> 1, size - 1], [0, size >> 1], [size - 1, size >> 1],
          ];
          const white = points.filter(([x, y]) => {
            const d = ctx.getImageData(x, y, 1, 1).data;
            return d[3] < 30 || (d[0] > 236 && d[1] > 236 && d[2] > 236);
          }).length;
          if (white >= 7) treatment = "product";
        }
      } catch {
        // CORS-tainted canvas -> keep "photo"
      }
      const meta = { ratio, treatment };
      metaCache.set(src, meta);
      resolve(meta);
    };
    img.onerror = () => resolve({ ratio: 1, treatment: "photo" });
    img.src = src;
  });
}

const CATEGORY_DOT: Record<string, string> = {
  "Showroom & Arrivals": "bg-[#ff4d5a]",
  "Lighting & Cooling": "bg-cyan-300",
  "Tools & Robotics": "bg-amber-300",
  "Engineering & AC": "bg-emerald-300",
};

// Product tiles rotate through different proportions so rows never line up.
const PRODUCT_RATIOS = [1, 0.8, 1.25, 0.92, 1.1, 0.74];

const FORCED_RATIO: Record<string, number> = { tall: 0.72, wide: 1.6, square: 1 };

function Tile({
  item,
  index,
  onOpen,
}: {
  item: GalleryItem;
  index: number;
  onOpen: (index: number) => void;
}) {
  const [meta, setMeta] = useState<Meta | null>(() => metaCache.get(item.image) ?? null);

  useEffect(() => {
    let alive = true;
    analyse(item.image).then((m) => alive && setMeta(m));
    return () => {
      alive = false;
    };
  }, [item.image]);

  const layout = (item as GalleryItem & { layout?: string }).layout || "auto";
  const forced = FORCED_RATIO[layout];
  const treatment: Treatment = meta?.treatment ?? "photo";
  const natural = meta?.ratio ?? 1;

  let ratio: number;
  if (forced) ratio = forced;
  else if (treatment === "product") ratio = PRODUCT_RATIOS[index % PRODUCT_RATIOS.length];
  else ratio = Math.min(Math.max(natural, 0.55), 2.1);

  const needsBackdrop = treatment === "photo" && forced && Math.abs(forced - natural) > 0.08;
  const dot = CATEGORY_DOT[item.category] || "bg-[#ff4d5a]";

  return (
    <article
      onClick={() => onOpen(index)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(index);
        }
      }}
      style={{ animationDelay: `${Math.min(index, 10) * 60}ms` }}
      className="hh-gal-tile group relative mb-3 sm:mb-4 break-inside-avoid overflow-hidden rounded-2xl cursor-pointer isolate
        bg-[#0f1625] ring-1 ring-white/10 transition duration-500 ease-out
        hover:-translate-y-1 hover:ring-2 hover:ring-[#ff4d5a]/80 hover:shadow-[0_22px_48px_-16px_rgba(225,29,46,0.55)]"
    >
      <div
        className={`relative w-full overflow-hidden ${
          treatment === "product"
            ? "bg-gradient-to-br from-[#f1f4f9] via-[#e6ebf3] to-[#d5dce8]"
            : "bg-[#0b1020]"
        }`}
        style={{ aspectRatio: String(ratio) }}
      >
        {needsBackdrop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover scale-125 blur-2xl opacity-55"
          />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className={`relative z-[1] h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
            treatment === "product"
              ? "object-contain p-[9%] mix-blend-multiply"
              : needsBackdrop
                ? "object-contain"
                : "object-cover"
          }`}
        />

        {/* hover vignette + details */}
        <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#060910]/90 via-[#060910]/15 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />

        <span className="absolute left-2.5 top-2.5 z-[3] inline-flex items-center gap-1.5 rounded-full bg-[#060910]/70 px-2.5 py-1 font-mono text-[9.5px] font-bold uppercase tracking-wider text-white backdrop-blur-md border border-white/10">
          <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
          <span className="max-w-[120px] truncate">{item.category}</span>
        </span>

        <span className="absolute right-2.5 top-2.5 z-[3] flex h-8 w-8 items-center justify-center rounded-full bg-[#060910]/70 text-white border border-white/10 backdrop-blur-md opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition duration-300 group-hover:bg-[#E11D2E]">
          <Maximize2 className="h-3.5 w-3.5" />
        </span>

        <div className="absolute inset-x-0 bottom-0 z-[3] p-3 sm:p-3.5">
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-[13px] sm:text-sm font-extrabold text-white leading-snug line-clamp-2 drop-shadow">
                {item.title}
              </h3>
              {item.caption && (
                <p className="mt-0.5 text-[11px] text-slate-200/90 leading-snug line-clamp-2 max-h-0 opacity-0 group-hover:max-h-12 group-hover:opacity-100 transition-all duration-500">
                  {item.caption}
                </p>
              )}
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-white/70 group-hover:text-white transition" />
          </div>
        </div>
      </div>
    </article>
  );
}

export function MasonryGallery({
  items,
  onOpen,
  columnsClass = "columns-2 md:columns-3 xl:columns-4",
}: {
  items: GalleryItem[];
  onOpen: (index: number) => void;
  columnsClass?: string;
}) {
  return (
    <div className={`${columnsClass} gap-3 sm:gap-4 [column-fill:_balance]`}>
      {items.map((item, idx) => (
        <Tile key={item.id} item={item} index={idx} onOpen={onOpen} />
      ))}
    </div>
  );
}
