"use client";

import React, { useMemo, useState } from "react";
import { Maximize2, X, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const TABS = [
  "All",
  "Showroom & Arrivals",
  "Lighting & Cooling",
  "Tools & Robotics",
  "Engineering & AC",
] as const;

export default function GalleryPage() {
  const { gallery } = useStore();
  const [activeTab, setActiveTab] = useState<string>("All");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const items = useMemo(() => {
    if (activeTab === "All") return gallery;
    return gallery.filter((g) => g.category === activeTab);
  }, [gallery, activeTab]);

  const currentItem = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
            <Camera className="h-3.5 w-3.5" />
            <span>Visual Portfolio</span>
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0d1117]">
            Showroom, Products &amp; Engineering Gallery
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Explore our Negombo flagship arrivals, solar &amp; LED lighting range, welding gear,
            Arduino STEM kits, and commercial elevator &amp; HVAC projects.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setSelectedIndex(null);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === tab
                  ? "bg-[#0d1117] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            className="group relative flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white text-left shadow-xs transition sm:hover:-translate-y-1 hover:shadow-xl cursor-pointer"
          >
            <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden bg-slate-900">
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute top-3 right-3 hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition">
                <Maximize2 className="h-4 w-4" />
              </div>
              <span className="absolute left-2 bottom-2 sm:left-3 sm:bottom-3 rounded-md sm:rounded-lg bg-black/70 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                {item.category}
              </span>
            </div>
            <div className="p-3 sm:p-5">
              <h3 className="font-display text-xs sm:text-base font-bold text-[#0d1117] group-hover:text-[#d4181f] transition line-clamp-2">
                {item.title}
              </h3>
              <p className="mt-1 hidden sm:block text-xs text-slate-500 leading-relaxed">
                {item.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {currentItem && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="animate-fade-scale relative max-w-5xl w-full overflow-hidden rounded-3xl border border-white/15 bg-[#0d1117] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedIndex(null)}
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              onClick={() =>
                setSelectedIndex((selectedIndex - 1 + items.length) % items.length)
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              onClick={() => setSelectedIndex((selectedIndex + 1) % items.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="bg-black flex items-center justify-center max-h-[74vh]">
              <img
                src={currentItem.image}
                alt={currentItem.title}
                className="max-h-[74vh] w-auto object-contain"
              />
            </div>

            <div className="p-6 text-white border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                  {currentItem.category}
                </span>
                <h3 className="mt-1 font-display text-lg font-bold">{currentItem.title}</h3>
                <p className="mt-1 text-sm text-slate-300">{currentItem.caption}</p>
              </div>
              <span className="font-mono text-xs text-slate-400 shrink-0">
                {selectedIndex + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
