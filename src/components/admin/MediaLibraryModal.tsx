"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { GalleryItem } from "@/lib/types";

export interface MediaLibraryAsset {
  url: string;
  title: string;
  category: string;
  usages: string[];
  galleryId?: string;
  createdAt?: string;
}

interface MediaLibraryModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string, asset?: MediaLibraryAsset) => void;
  currentUrl?: string;
  uploadFolder?: string;
  defaultFilter?: "All" | "Gallery" | "Product" | "Banner" | "Brand" | "Category";
  title?: string;
  registerUploadInGallery?: boolean;
  defaultGalleryCategory?: GalleryItem["category"];
}

const FILTER_TABS: Array<{
  key: "All" | "Gallery" | "Product" | "Banner" | "Brand" | "Category";
  label: string;
}> = [
  { key: "All", label: "All Media" },
  { key: "Gallery", label: "Gallery" },
  { key: "Product", label: "Products" },
  { key: "Banner", label: "Banners & Offers" },
  { key: "Brand", label: "Brands & Logos" },
  { key: "Category", label: "Categories" },
];

export function MediaLibraryModal({
  open,
  onClose,
  onSelect,
  currentUrl,
  uploadFolder = "gallery",
  defaultFilter = "All",
  title = "Single-Source Gallery & Cloud Media Library",
  registerUploadInGallery = true,
  defaultGalleryCategory = "Showroom & Arrivals",
}: MediaLibraryModalProps) {
  const { uploadMedia } = useStore();
  const [assets, setAssets] = useState<MediaLibraryAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<typeof defaultFilter>(defaultFilter);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { assets?: MediaLibraryAsset[] };
        if (Array.isArray(data.assets)) {
          setAssets(data.assets);
        }
      }
    } catch {
      // Ignore transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setActiveFilter(defaultFilter);
      setSearch("");
      loadAssets();
    }
  }, [open, defaultFilter, loadAssets]);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (activeFilter !== "All") {
        if (activeFilter === "Banner") {
          if (!a.usages.includes("Banner") && !a.usages.includes("Offer")) return false;
        } else if (activeFilter === "Brand") {
          if (!a.usages.includes("Brand") && !a.usages.includes("Logo")) return false;
        } else if (!a.usages.includes(activeFilter)) {
          return false;
        }
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.url.toLowerCase().includes(q) ||
        a.usages.some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [assets, activeFilter, search]);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const res = await uploadMedia(file, uploadFolder, {
      addToGallery: registerUploadInGallery,
      galleryCategory: defaultGalleryCategory,
    });
    setUploading(false);
    e.target.value = "";
    if (res?.url) {
      onSelect(res.url, {
        url: res.url,
        title: res.galleryItem?.title || file.name,
        category: res.galleryItem?.category || defaultGalleryCategory,
        usages: registerUploadInGallery ? ["Gallery"] : [],
        galleryId: res.galleryItem?.id,
      });
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-fade-scale w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-[#0d111a] via-[#172033] to-[#2c1218] px-5 py-4 text-white">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-sky-300">
              <Sparkles className="h-3 w-3 text-[#ff5a67]" />
              <span>Zero-Duplicate Cloudinary Single Source</span>
            </div>
            <h2 className="mt-0.5 font-display text-base sm:text-lg font-extrabold text-white truncate">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-3.5 py-2 text-xs font-extrabold text-white shadow-md transition cursor-pointer">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>
                {uploading
                  ? "Optimizing WebP..."
                  : registerUploadInGallery
                    ? "Upload New (Auto-Adds to Gallery)"
                    : "Upload New WebP"}
              </span>
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={handleDirectUpload}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={loadAssets}
              disabled={loading}
              title="Refresh media library"
              className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 p-2 text-white transition cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/20 bg-white/10 hover:bg-[#D91A1A] p-2 text-white transition cursor-pointer"
              aria-label="Close media picker"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_TABS.map((t) => {
              const active = activeFilter === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveFilter(t.key)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    active
                      ? "border-[#141416] bg-[#141416] text-white shadow-2xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Gallery, product, banner..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-[#141416] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
            />
          </div>
        </div>

        {/* Asset Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#f3f5f9]">
          {loading && assets.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-[#D91A1A]" />
              <span>Loading your unified Cloudinary &amp; Gallery library...</span>
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500 space-y-2">
              <ImageIcon className="mx-auto h-9 w-9 text-slate-300" />
              <div className="font-bold text-slate-700">No matching images found</div>
              <p>Try switching tabs, clearing search, or uploading a new image above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredAssets.map((asset) => {
                const selected = currentUrl === asset.url;
                return (
                  <button
                    key={asset.url}
                    type="button"
                    onClick={() => {
                      onSelect(asset.url, asset);
                      onClose();
                    }}
                    className={`group relative flex flex-col overflow-hidden rounded-xl border-2 bg-white text-left transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                      selected
                        ? "border-[#D91A1A] ring-2 ring-red-500/25 shadow-md"
                        : "border-slate-200 hover:border-sky-500"
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center p-2 overflow-hidden">
                      <OptimizedImage
                        src={asset.url}
                        alt={asset.title}
                        loading="lazy"
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                      {selected && (
                        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#D91A1A] text-white shadow">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 border-t border-slate-100 space-y-1 flex-1 flex flex-col justify-between">
                      <div
                        className="text-[11px] font-bold text-[#141416] line-clamp-1"
                        title={asset.title}
                      >
                        {asset.title}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {asset.usages.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className={`rounded px-1.5 py-0.2 text-[9px] font-extrabold uppercase ${
                              tag === "Gallery"
                                ? "bg-rose-50 text-[#B41C1C]"
                                : tag === "Product"
                                  ? "bg-sky-50 text-sky-700"
                                  : tag === "Banner" || tag === "Offer"
                                    ? "bg-amber-50 text-amber-800"
                                    : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            Showing <strong className="text-[#141416]">{filteredAssets.length}</strong> of{" "}
            {assets.length} unique cloud assets · Reusing existing images creates zero duplicates.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
