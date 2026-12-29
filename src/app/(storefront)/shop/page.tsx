"use client";

import React, { Suspense, useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Grid3X3,
  List,
  X,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { formatLKR } from "@/lib/utils";

function ShopCatalogContent() {
  const searchParams = useSearchParams();
  const { products, categories, christmasPopup } = useStore();
  const offersLive = Boolean(christmasPopup.enabled);

  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";
  const initialDeal = searchParams.get("deal") === "christmas";

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(250000);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyChristmas, setOnlyChristmas] = useState<boolean>(initialDeal);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "newest">(
    "featured"
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "all");
    if (searchParams.get("q") !== null) {
      setSearchQuery(searchParams.get("q") || "");
    }
    if (searchParams.get("deal") === "christmas") {
      setOnlyChristmas(true);
    }
  }, [searchParams]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products]
  );

  const allBrands = useMemo(
    () => Array.from(new Set(activeProducts.map((p) => p.brand))).sort(),
    [activeProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (p.priceLKR > maxPrice) return false;
      if (onlyInStock && p.stock <= 0) return false;
      if (offersLive && onlyChristmas && !p.christmasDeal) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          (p.itemCode || "").toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price_asc") return [...list].sort((a, b) => a.priceLKR - b.priceLKR);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.priceLKR - a.priceLKR);
    if (sortBy === "newest")
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [
    activeProducts,
    selectedCategory,
    selectedBrands,
    maxPrice,
    onlyInStock,
    onlyChristmas,
    offersLive,
    searchQuery,
    sortBy,
  ]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSelectedBrands([]);
    setMaxPrice(250000);
    setOnlyInStock(false);
    setOnlyChristmas(false);
    setSortBy("featured");
  };

  const FilterPanel = (
    <div className="space-y-6">
      {/* Search inside shop */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Search Catalog
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Item Code (01209), name, SKU..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-[#0d1117] focus:outline-none"
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Categories
        </label>
        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#0d1117] text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>All Departments</span>
            <span className="font-mono text-[11px] opacity-75">{activeProducts.length}</span>
          </button>
          {categories.map((cat) => {
            const count = activeProducts.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-[#d4181f] text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                <span className="font-mono text-[11px] opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Special Toggles */}
      <div className="space-y-2.5 border-t border-slate-200 pt-5">
        {offersLive && (
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyChristmas}
              onChange={(e) => setOnlyChristmas(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0c3b2e]"
            />
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5 text-[#d4181f]" />
              Special Offers Only
            </span>
          </label>
        )}
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="h-4 w-4 rounded accent-[#0d1117]"
          />
          <span className="text-xs font-semibold text-slate-700">In Stock Ready to Ship</span>
        </label>
      </div>

      {/* Max Price Slider */}
      <div className="border-t border-slate-200 pt-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-slate-500">Max Price</span>
          <span className="font-mono font-bold text-[#0d1117]">{formatLKR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={250000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-[#d4181f] cursor-pointer"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
          <span>Rs. 1,000</span>
          <span>Rs. 250,000</span>
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-slate-200 pt-5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Brands
        </label>
        <div className="mt-2.5 space-y-2 max-h-48 overflow-y-auto no-scrollbar pr-1">
          {allBrands.map((brand) => (
            <label key={brand} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="h-4 w-4 rounded accent-[#d4181f]"
              />
              <span className="text-xs font-medium text-slate-700">{brand}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 py-2.5 text-xs font-bold text-slate-700 transition cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Reset All Filters</span>
      </button>
    </div>
  );

  return (
    <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-5 sm:py-8">
      {/* Crisp Architectural Shop Header — Slightly Curved Corners */}
      <div className="bg-techno-dark relative overflow-hidden rounded-xl border border-slate-700/80 p-5 sm:p-8 text-white mb-5 shadow-lg">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
            alt=""
            aria-hidden="true"
            className="absolute right-0 top-0 h-full w-full sm:w-2/3 object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d1117] via-[#0d1117]/90 to-[#0d1117]/40" />
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#d4181f]/20 blur-[90px]" />
        </div>
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
          <div>
            <div className="inline-flex items-center gap-2">
              <img
                src="/images/brand/hands-holding-icon-dark.webp"
                alt="Hands Holding"
                className="h-5 w-5 sm:h-6 sm:w-6 object-contain"
              />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-red-400">
                Hands Holding Retail &amp; Wholesale Store
              </span>
            </div>
            <h1 className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-extrabold">
              Electronics, Lighting, AC &amp; Spare Parts
            </h1>
            <p className="mt-1.5 sm:mt-2 max-w-2xl text-xs sm:text-sm text-slate-300">
              All prices in LKR. Island-wide courier delivery, instant WhatsApp orders, or
              30-minute Negombo showroom pickup.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-[11px] sm:text-xs font-bold backdrop-blur-md">
              {filteredProducts.length} Products
            </span>
          </div>
        </div>
      </div>

      {/* Inline Mobile Search Bar */}
      <div className="lg:hidden relative mb-3.5">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Item Code (e.g. 01209), Arduino, ESP32, SHARP AC..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm shadow-2xs focus:border-[#0d1117] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Quick Pills — Crisp Slightly Curved */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 sm:pb-4 mb-3 sm:mb-4">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={`shrink-0 rounded-lg px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-bold transition cursor-pointer ${
            selectedCategory === "all"
              ? "bg-[#0d1117] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`shrink-0 rounded-lg px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-bold transition cursor-pointer ${
              selectedCategory === cat.slug
                ? "bg-[#d4181f] text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Desktop Sidebar — Independent Invisible Scroll & Crisp Slightly Curved Corners */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2">
          <div className="techno-card sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain no-scrollbar rounded-lg p-4">
            {FilterPanel}
          </div>
        </aside>

        {/* Main Products Grid */}
        <div className="lg:col-span-9 xl:col-span-10">
          {/* Toolbar */}
          <div className="techno-card flex flex-wrap items-center justify-between gap-3 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex lg:hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
              </button>
              <span className="text-xs sm:text-sm font-medium text-slate-600">
                Showing <strong className="text-[#0d1117]">{filteredProducts.length}</strong> of{" "}
                {activeProducts.length} items
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#0d1117] focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>

              <div className="hidden sm:inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`rounded-lg p-1.5 cursor-pointer ${
                    viewMode === "grid" ? "bg-white text-[#0d1117] shadow-xs" : "text-slate-400"
                  }`}
                  aria-label="Grid view"
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg p-1.5 cursor-pointer ${
                    viewMode === "list" ? "bg-white text-[#0d1117] shadow-xs" : "text-slate-400"
                  }`}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
              <h3 className="font-display text-lg font-bold text-[#0d1117]">
                No matching products found
              </h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Try clearing a filter or searching another brand or component type.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0d1117] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : viewMode === "list" ? (
            <div className="space-y-4">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} layout="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} layout="grid" />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-[95] flex justify-start bg-black/55 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-5">
              <h3 className="font-display text-base font-bold text-[#0d1117]">Filter Products</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1800px] mx-auto px-4 py-20 text-center text-sm text-slate-500">
          Loading Hands Holding catalog...
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
