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
  ChevronRight,
  ChevronDown,
  FolderOpen,
  LayoutGrid,
  MessageCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { CategoryIcon } from "@/lib/category-icons";
import {
  CategoryTreeNode,
  buildCategoryTree,
  getAggregatedProductCount,
  getAncestorCategoryIds,
  getCategoryBreadcrumb,
  getDescendantCategorySlugs,
} from "@/lib/category-tree";

function ShopCatalogContent() {
  const searchParams = useSearchParams();
  const { products, categories, christmasPopup, siteContent } = useStore();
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

  // Build hierarchical Parent -> Child -> Sub-Child category tree
  const categoryTree = useMemo(() => buildCategoryTree(categories), [categories]);

  // Track which parent/child nodes are expanded in the sidebar tree
  const [expandedCatIds, setExpandedCatIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    const firstRoot = categoryTree[0];
    if (firstRoot) initial.add(firstRoot.id);
    if (initialCategory !== "all") {
      for (const ancId of getAncestorCategoryIds(categories, initialCategory)) {
        initial.add(ancId);
      }
      const match = categories.find((c) => c.slug === initialCategory);
      if (match) initial.add(match.id);
    }
    return initial;
  });

  useEffect(() => {
    const nextCat = searchParams.get("category") || "all";
    setSelectedCategory(nextCat);
    if (searchParams.get("q") !== null) {
      setSearchQuery(searchParams.get("q") || "");
    }
    if (searchParams.get("deal") === "christmas") {
      setOnlyChristmas(true);
    }
  }, [searchParams]);

  // Auto-expand ancestor chain whenever selectedCategory or categories update
  useEffect(() => {
    if (selectedCategory === "all") return;
    const ancestors = getAncestorCategoryIds(categories, selectedCategory);
    const activeNode = categories.find((c) => c.slug === selectedCategory);
    setExpandedCatIds((prev) => {
      const next = new Set(prev);
      for (const id of ancestors) next.add(id);
      if (activeNode) next.add(activeNode.id);
      return next;
    });
  }, [selectedCategory, categories]);

  const toggleExpandCategory = (id: string) => {
    setExpandedCatIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectCategory = (slug: string, catId?: string, hasChildren?: boolean) => {
    setSelectedCategory(slug);
    if (catId && hasChildren) {
      setExpandedCatIds((prev) => new Set([...prev, catId]));
    }
  };

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products]
  );

  // Selected category + ALL its descendants (Parent matches Child + Sub-Child items!)
  const selectedCategorySlugSet = useMemo(() => {
    if (selectedCategory === "all") return null;
    return getDescendantCategorySlugs(categories, selectedCategory);
  }, [categories, selectedCategory]);

  const activeBreadcrumb = useMemo(() => {
    if (selectedCategory === "all") return [];
    return getCategoryBreadcrumb(categories, selectedCategory);
  }, [categories, selectedCategory]);

  // Determine active top-level root node (Level 0), active Level-1 group, and Level-2 parts strip!
  const activeRootId = activeBreadcrumb[0]?.id || null;
  const activeLevel1Node = useMemo(() => {
    if (!activeRootId) return null;
    const rootTree = categoryTree.find((r) => r.id === activeRootId);
    if (!rootTree) return null;
    if (activeBreadcrumb.length >= 2) {
      return rootTree.children.find((ch) => ch.id === activeBreadcrumb[1].id) || null;
    }
    return null;
  }, [categoryTree, activeRootId, activeBreadcrumb]);

  const activeRootTreeNode = useMemo(
    () => (activeRootId ? categoryTree.find((r) => r.id === activeRootId) || null : null),
    [categoryTree, activeRootId]
  );

  const level1Categories = activeRootTreeNode?.children || [];
  const level2Categories = activeLevel1Node?.children || [];

  const allBrands = useMemo(
    () => Array.from(new Set(activeProducts.map((p) => p.brand))).sort(),
    [activeProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      if (selectedCategorySlugSet && !selectedCategorySlugSet.has(p.categorySlug)) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (!p.priceOnRequest && p.priceLKR > maxPrice) return false;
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
    selectedCategorySlugSet,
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

  // Recursive Expandable Tree Item renderer for Desktop Sidebar & Mobile Drawer
  const renderSidebarCategoryNode = (node: CategoryTreeNode) => {
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedCatIds.has(node.id);
    const isExactSelected = selectedCategory === node.slug;
    const isAncestorOfSelected =
      !isExactSelected && activeBreadcrumb.some((b) => b.id === node.id);
    const count = getAggregatedProductCount(categories, activeProducts, node.slug);

    return (
      <div key={node.id} className="space-y-0.5">
        <div
          className={`group flex items-center gap-1 rounded-lg transition ${
            isExactSelected
              ? "bg-[#d4181f] text-white shadow-xs"
              : isAncestorOfSelected
                ? "bg-red-50/90 text-[#b91c1c] ring-1 ring-red-200/80"
                : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpandCategory(node.id);
              }}
              aria-label={isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
              className={`flex h-7 w-6 shrink-0 items-center justify-center rounded-md transition cursor-pointer ${
                isExactSelected
                  ? "text-white/90 hover:bg-white/15"
                  : isAncestorOfSelected
                    ? "text-[#d4181f] hover:bg-red-100"
                    : "text-slate-400 hover:text-slate-800"
              }`}
            >
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <span className="w-3 shrink-0" />
          )}

          <button
            type="button"
            onClick={() => handleSelectCategory(node.slug, node.id, hasChildren)}
            className="flex flex-1 items-center justify-between gap-1.5 py-2 pr-2.5 text-left cursor-pointer min-w-0"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <CategoryIcon
                iconKey={node.iconKey}
                className={`h-3.5 w-3.5 shrink-0 ${
                  isExactSelected
                    ? "text-white"
                    : isAncestorOfSelected
                      ? "text-[#d4181f]"
                      : "text-slate-400 group-hover:text-slate-700"
                }`}
              />
              <span
                className={`truncate ${
                  node.depth === 0
                    ? "text-xs font-bold"
                    : node.depth === 1
                      ? "text-[11.5px] font-semibold"
                      : "text-[11px] font-medium"
                }`}
              >
                {node.name}
              </span>
            </span>
            <span
              className={`font-mono text-[10px] shrink-0 ${
                isExactSelected
                  ? "text-white/90 font-bold"
                  : isAncestorOfSelected
                    ? "text-[#b91c1c] font-bold"
                    : "text-slate-400"
              }`}
            >
              {count}
            </span>
          </button>
        </div>

        {hasChildren && isExpanded && (
          <div className="ml-3 pl-2 border-l-2 border-slate-200/90 space-y-0.5 py-0.5">
            {node.children.map((child) => renderSidebarCategoryNode(child))}
          </div>
        )}
      </div>
    );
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

      {/* Expandable Multi-Level Categories Tree */}
      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Categories
          </label>
          {categoryTree.some((r) => r.children.length > 0) && (
            <button
              type="button"
              onClick={() => {
                if (expandedCatIds.size > 0) setExpandedCatIds(new Set());
                else setExpandedCatIds(new Set(categories.map((c) => c.id)));
              }}
              className="text-[10px] font-bold text-slate-400 hover:text-[#d4181f] transition cursor-pointer"
            >
              {expandedCatIds.size > 0 ? "Collapse" : "Expand All"}
            </button>
          )}
        </div>

        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#0d1117] text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>All Departments</span>
            <span className="font-mono text-[11px] opacity-80">{activeProducts.length}</span>
          </button>

          {categoryTree.map((rootNode) => renderSidebarCategoryNode(rootNode))}
        </div>
      </div>

      {/* Special Toggles */}
      <div className="space-y-2.5 border-t border-slate-200 pt-5">
        <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="h-4 w-4 rounded accent-[#d4181f]"
          />
          <span>In Stock Ready to Ship</span>
        </label>
        {offersLive && (
          <label className="flex items-center gap-2.5 text-xs font-semibold text-emerald-800 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyChristmas}
              onChange={(e) => setOnlyChristmas(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0c3b2e]"
            />
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Special Offers Only
            </span>
          </label>
        )}
      </div>

      {/* Max Price */}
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
              Browse by main category switch, drill into spare parts &amp; sub-categories, and
              request official quotes or order directly from Negombo with island-wide delivery.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/quote"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/45 bg-amber-400/15 hover:bg-amber-400/25 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-amber-200 backdrop-blur-md transition"
            >
              <span>Track Quote / Upload Slip →</span>
            </a>
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-[11px] sm:text-xs font-bold backdrop-blur-md">
              {filteredProducts.length} Items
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

      {/* MODERN MAIN CATEGORY HARDWARE SWITCHBOARD (Admin-Controlled Icons + Tactile Toggle Effects) */}
      <div className="space-y-3 mb-5">
        <div className="rounded-2xl border border-slate-300/90 bg-gradient-to-br from-[#0c1220] via-[#101829] to-[#0a0f1a] p-3 sm:p-4 shadow-lg text-white">
          <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#ff4d57] shadow-[0_0_8px_#ff4d57] animate-pulse" />
              <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-300">
                Main Categories — Switch &amp; Filter
              </span>
            </div>
            {selectedCategory !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/8 hover:bg-white/16 px-2 py-0.5 text-[10px] font-bold text-slate-200 transition cursor-pointer"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Show All</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-2">
            {/* All Catalog Master Switch */}
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`group relative flex flex-col justify-between gap-2 rounded-xl border p-2.5 sm:p-3 text-left transition-all duration-200 active:scale-[0.97] cursor-pointer ${
                selectedCategory === "all"
                  ? "border-[#ff6b72]/80 bg-gradient-to-br from-[#d4181f] via-[#b8131a] to-[#7c0c11] text-white shadow-[0_10px_24px_-8px_rgba(212,24,31,0.75)]"
                  : "border-white/12 bg-white/[0.04] hover:bg-white/[0.09] hover:border-white/25 text-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 w-full">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-105 ${
                    selectedCategory === "all"
                      ? "bg-white/20 border-white/30 text-white"
                      : "bg-white/8 border-white/12 text-slate-300"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </span>
                {/* Visual Hardware Toggle Switch Pill */}
                <span
                  className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                    selectedCategory === "all" ? "bg-white/30 justify-end" : "bg-white/12 justify-start"
                  }`}
                >
                  <span
                    className={`h-3 w-3 rounded-full transition-all ${
                      selectedCategory === "all"
                        ? "bg-emerald-300 shadow-[0_0_8px_#6ee7b7]"
                        : "bg-slate-400"
                    }`}
                  />
                </span>
              </div>
              <div className="min-w-0">
                <div className="font-display text-[11.5px] sm:text-xs font-extrabold leading-tight truncate">
                  All Catalog
                </div>
                <div
                  className={`mt-0.5 font-mono text-[10px] font-bold ${
                    selectedCategory === "all" ? "text-white/85" : "text-slate-400"
                  }`}
                >
                  {activeProducts.length} Items
                </div>
              </div>
            </button>

            {/* All Admin-Managed Top-Level Main Categories (7 Excel Main Buttons + Any Admin Additions) */}
            {categoryTree.map((rootNode) => {
              const active = activeRootId === rootNode.id;
              const rootCount = getAggregatedProductCount(categories, activeProducts, rootNode.slug);
              return (
                <button
                  key={rootNode.id}
                  type="button"
                  onClick={() => {
                    if (active && selectedCategory === rootNode.slug) {
                      setSelectedCategory("all");
                    } else {
                      handleSelectCategory(rootNode.slug, rootNode.id, rootNode.children.length > 0);
                    }
                  }}
                  className={`group relative flex flex-col justify-between gap-2 rounded-xl border p-2.5 sm:p-3 text-left transition-all duration-200 active:scale-[0.97] cursor-pointer ${
                    active
                      ? "border-[#ff6b72]/85 bg-gradient-to-br from-[#d4181f] via-[#b8131a] to-[#7c0c11] text-white shadow-[0_10px_24px_-8px_rgba(212,24,31,0.75)]"
                      : "border-white/12 bg-white/[0.04] hover:bg-white/[0.09] hover:border-[#ff7a82]/45 text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 w-full">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-105 ${
                        active
                          ? "bg-white/20 border-white/30 text-white"
                          : "bg-white/8 border-white/12 text-[#ff8b92] group-hover:text-white"
                      }`}
                    >
                      <CategoryIcon iconKey={rootNode.iconKey} className="h-4 w-4" />
                    </span>

                    {/* Tactile Hardware Toggle Switch Indicator */}
                    <span
                      className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                        active ? "bg-white/30 justify-end" : "bg-white/12 justify-start"
                      }`}
                    >
                      <span
                        className={`h-3 w-3 rounded-full transition-all ${
                          active
                            ? "bg-emerald-300 shadow-[0_0_8px_#6ee7b7]"
                            : "bg-slate-400 group-hover:bg-slate-200"
                        }`}
                      />
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="font-display text-[11.5px] sm:text-xs font-extrabold leading-tight line-clamp-2">
                      {rootNode.name}
                    </div>
                    <div
                      className={`mt-0.5 flex items-center justify-between gap-1 font-mono text-[10px] font-bold ${
                        active ? "text-white/85" : "text-slate-400"
                      }`}
                    >
                      <span>{rootCount} SKUs</span>
                      {rootNode.children.length > 0 && (
                        <span className="text-[9px] opacity-80">
                          {rootNode.children.length} sub
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cascading Level-1 (Product Groups) & Level-2 (Parts) Animated Toggle Switch Strip */}
        {activeBreadcrumb.length > 0 && (
          <div className="rounded-2xl border border-slate-200/95 bg-white p-3.5 sm:p-4 shadow-sm space-y-3">
            {/* Clickable Hierarchy Breadcrumb */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-500">
                <FolderOpen className="h-3.5 w-3.5 text-[#d4181f] mr-0.5 shrink-0" />
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className="hover:text-[#0d1117] cursor-pointer"
                >
                  All Catalog
                </button>
                {activeBreadcrumb.map((crumb, idx) => {
                  const isLast = idx === activeBreadcrumb.length - 1;
                  return (
                    <React.Fragment key={crumb.id}>
                      <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
                      <button
                        type="button"
                        onClick={() => handleSelectCategory(crumb.slug, crumb.id, true)}
                        className={`inline-flex items-center gap-1 cursor-pointer transition ${
                          isLast
                            ? "font-extrabold text-[#d4181f]"
                            : "hover:text-[#0d1117]"
                        }`}
                      >
                        <CategoryIcon iconKey={crumb.iconKey} className="h-3 w-3" />
                        <span>{crumb.name}</span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Tap any switch below to drill down
              </span>
            </div>

            {/* Level 1 Toggle Switches (Product Groups & Direct Component Sub-Categories) */}
            {level1Categories.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  {activeRootTreeNode?.name} — Sub-Categories &amp; Product Groups
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      activeRootTreeNode &&
                      handleSelectCategory(activeRootTreeNode.slug, activeRootTreeNode.id, true)
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                      selectedCategory === activeRootTreeNode?.slug
                        ? "border-[#0a0e16] bg-[#0a0e16] text-white shadow-xs"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    <span>All in {activeRootTreeNode?.name}</span>
                  </button>
                  {level1Categories.map((sub) => {
                    const isActiveBranch =
                      selectedCategory === sub.slug || activeLevel1Node?.id === sub.id;
                    const hasGrandchildren = sub.children.length > 0;
                    const subCount = getAggregatedProductCount(categories, activeProducts, sub.slug);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleSelectCategory(sub.slug, sub.id, hasGrandchildren)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition-all active:scale-95 cursor-pointer ${
                          isActiveBranch
                            ? "border-[#d4181f] bg-[#d4181f] text-white shadow-sm shadow-red-600/25"
                            : "border-slate-200 bg-slate-50 hover:border-[#d4181f]/50 hover:bg-red-50/70 text-slate-800"
                        }`}
                      >
                        <CategoryIcon
                          iconKey={sub.iconKey}
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActiveBranch ? "text-white" : "text-[#d4181f]"
                          }`}
                        />
                        <span>{sub.name}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.2 font-mono text-[9.5px] font-bold ${
                            isActiveBranch
                              ? "bg-white/20 text-white"
                              : "bg-slate-200/80 text-slate-600"
                          }`}
                        >
                          {subCount}
                        </span>
                        {hasGrandchildren && (
                          <ChevronDown
                            className={`h-3 w-3 transition-transform ${
                              isActiveBranch ? "rotate-180 text-white" : "text-slate-400"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Level 2 Parts Sub-Switches (e.g. Displays / Modules / Sensors / Motors / Relays OR Fan Blades / Motors / Nuts...) */}
            {level2Categories.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-2.5 sm:p-3 space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#b91c1c]">
                  {activeLevel1Node?.name} — Specific Parts
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {level2Categories.map((part) => {
                    const isPartSelected = selectedCategory === part.slug;
                    const partCount = getAggregatedProductCount(categories, activeProducts, part.slug);
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => handleSelectCategory(part.slug, part.id, false)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-all active:scale-95 cursor-pointer ${
                          isPartSelected
                            ? "border-[#0a0e16] bg-[#0a0e16] text-white shadow-xs"
                            : "border-slate-200 bg-white hover:border-[#0a0e16] text-slate-700"
                        }`}
                      >
                        <CategoryIcon
                          iconKey={part.iconKey}
                          className={`h-3 w-3 shrink-0 ${
                            isPartSelected ? "text-[#ff7a82]" : "text-slate-500"
                          }`}
                        />
                        <span>{part.name}</span>
                        <span
                          className={`font-mono text-[9.5px] ${
                            isPartSelected ? "text-slate-300" : "text-slate-400"
                          }`}
                        >
                          ({partCount})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Desktop Sidebar — Independent Invisible Scroll & Expandable Category Tree */}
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
                <span>Filters &amp; Tree</span>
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
            <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 border border-amber-200 text-amber-700">
                <CategoryIcon
                  iconKey={activeBreadcrumb[activeBreadcrumb.length - 1]?.iconKey}
                  className="h-6 w-6"
                />
              </div>
              <h3 className="font-display text-lg font-extrabold text-[#0d1117]">
                {activeBreadcrumb.length > 0
                  ? `${activeBreadcrumb[activeBreadcrumb.length - 1].name} — Available on Request`
                  : "No matching products found"}
              </h3>
              <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-500 leading-relaxed">
                {activeBreadcrumb.length > 0
                  ? "New stock items in this category are being cataloged online. Message our Negombo parts desk directly on WhatsApp for instant availability & quotation."
                  : "Try clearing a filter or searching another Item Code, brand, or component type."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                {activeBreadcrumb.length > 0 && (
                  <a
                    href={buildWhatsAppUrl(
                      siteContent.whatsappNumber,
                      `Hello Hands Holding! I'm looking for spare parts / pricing under: ${activeBreadcrumb
                        .map((b) => b.name)
                        .join(" › ")}. Please share availability & price.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Request Part &amp; Price on WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl bg-[#0d1117] hover:bg-[#d4181f] px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer"
                >
                  Show All Catalog Items
                </button>
              </div>
            </div>
          ) : viewMode === "list" ? (
            <div className="space-y-4">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} layout="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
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
          className="fixed inset-0 z-[100] flex justify-end bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="animate-slide-right h-full w-full max-w-xs bg-white p-5 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
              <span className="font-display text-base font-extrabold">Filter &amp; Categories</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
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
        <div className="mx-auto max-w-[1800px] px-4 py-16 text-center text-sm text-slate-500">
          Loading Hands Holding catalog...
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
