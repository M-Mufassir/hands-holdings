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
  LayoutGrid,
  MessageCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HorizontalScrollArea, VerticalScrollCue } from "@/components/ui/ScrollAffordances";
import {
  NeonRibbonBackdrop,
  ScrollReveal,
  WatermarkDisplay,
} from "@/components/ui/MotionPrimitives";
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

  // Top-level active root node for highlighting the Image-Backed Main Categories strip
  const activeRootId = activeBreadcrumb[0]?.id || null;
  const activeRootNode = useMemo(
    () => (activeRootId ? categoryTree.find((n) => n.id === activeRootId) || null : null),
    [categoryTree, activeRootId]
  );

  // If a Level-2 child category is selected and has Level-3 sub-children, display them cleanly underneath
  const activeChildNode = useMemo(() => {
    if (!activeRootNode || activeBreadcrumb.length < 2) return null;
    return activeRootNode.children.find((c) => c.id === activeBreadcrumb[1]?.id) || null;
  }, [activeRootNode, activeBreadcrumb]);

  // Helper to guarantee every Main Category visual card has a crisp photo
  const getCategoryVisualImage = (node: CategoryTreeNode): string => {
    if (node.image && node.image.trim().length > 4) return node.image;
    const slugs = getDescendantCategorySlugs(categories, node.slug);
    const match = activeProducts.find((p) => slugs.has(p.categorySlug) && p.images[0]);
    return (
      match?.images[0] ||
      "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
    );
  };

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

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    selectedBrands.length +
    (maxPrice < 250000 ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (offersLive && onlyChristmas ? 1 : 0);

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
          Brands ({allBrands.length})
        </label>
        <VerticalScrollCue
          theme="light"
          compact
          stepPx={120}
          className="mt-2.5 max-h-48"
          scrollClassName="space-y-2 pr-1 py-0.5"
        >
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
        </VerticalScrollCue>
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
      {/* Vibrant Neon Cyber Shop Header with Flowing Ribbons & Particles */}
      <div className="bg-techno-dark relative overflow-hidden rounded-2xl border border-violet-500/35 p-5 sm:p-7 text-white mb-5 shadow-[0_18px_46px_-14px_rgba(139,92,246,0.4)]">
        <NeonRibbonBackdrop variant="cyber" particles={true} />
        <WatermarkDisplay
          text="CATALOG"
          tone="dark"
          className="absolute -bottom-3 right-6 text-[clamp(3rem,9vw,7rem)]"
        />
        <div className="pointer-events-none absolute inset-0">
          <img
            src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
            alt=""
            aria-hidden="true"
            className="absolute right-0 top-0 h-full w-full sm:w-2/3 object-cover opacity-18"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070913] via-[#070913]/88 to-[#070913]/35" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 backdrop-blur-md">
              <img
                src="/images/brand/hands-holding-icon-dark.webp"
                alt="Hands Holding"
                className="h-4 w-4 sm:h-5 sm:w-5 object-contain"
              />
              <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-200">
                {siteContent.pageCopy?.shopBadge || "Hands Holding Retail & Wholesale Store"}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold">
              {siteContent.pageCopy?.shopTitle || "Electronics, Lighting, AC & Spare Parts"}
            </h1>
            <p className="mt-1.5 sm:mt-2 max-w-2xl text-xs sm:text-sm text-slate-300">
              {siteContent.pageCopy?.shopSubtitle ||
                "Select any visual category below to explore spare parts & sub-categories, then request official quotes or order directly from Negombo with island-wide delivery."}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/quote"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/55 bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/35 hover:to-orange-500/35 px-3.5 py-2 text-[11px] sm:text-xs font-extrabold text-amber-200 backdrop-blur-md transition"
            >
              <span>Track Quote / Upload Slip →</span>
            </a>
            <span className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 font-mono text-[11px] sm:text-xs font-extrabold text-cyan-100 backdrop-blur-md">
              {filteredProducts.length} Items
            </span>
          </div>
        </div>
      </div>

      {/* Inline Mobile / Tablet Portrait Search Bar */}
      <div className="desk:hidden relative mb-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Item Code (e.g. 01209), Arduino, ESP32, SHARP AC..."
          className="w-full rounded-xl border border-violet-200 bg-white py-2.5 pl-10 pr-9 text-sm shadow-sm focus:border-violet-500 focus:outline-none"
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

      {/* AURATECH-INSPIRED IMAGE-BACKED SELECTABLE MAIN CATEGORIES SHOWCASE */}
      <ScrollReveal variant="zoom" className="mb-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-[0.18em] text-violet-700">
                <Sparkles className="h-3 w-3 text-[#d91a1a]" />
                <span>Select Visual Category</span>
              </span>
              <h2 className="font-display text-base sm:text-xl font-extrabold text-[#0a0e16]">
                Popular Departments &amp; Categories
              </h2>
            </div>

            {selectedCategory !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-1.5 rounded-full border border-violet-300 bg-white hover:bg-violet-600 hover:text-white px-3 py-1 text-xs font-extrabold text-violet-800 shadow-2xs transition cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Show All ({activeProducts.length})</span>
              </button>
            )}
          </div>

          <HorizontalScrollArea
            theme="light"
            showSwipeHint
            ariaLabel="Visual category selector"
            trackClassName="flex items-stretch gap-2.5 sm:gap-3.5 py-1.5 px-0.5"
          >
            {/* Card 0: All Catalog Visual Card */}
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`group relative shrink-0 w-[132px] sm:w-[158px] lg:w-[176px] h-[112px] sm:h-[132px] lg:h-[144px] overflow-hidden rounded-2xl text-left transition-all duration-300 cursor-pointer ${
                selectedCategory === "all"
                  ? "ring-2 ring-[#ff2e54] ring-offset-2 shadow-[0_14px_30px_-8px_rgba(255,46,84,0.55)] -translate-y-0.5"
                  : "border border-slate-300/80 hover:border-violet-400 hover:-translate-y-1 shadow-sm hover:shadow-lg"
              }`}
            >
              <img
                src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
                alt="All Catalog"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-112"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070913]/95 via-[#1e1b4b]/55 to-[#ff2e54]/20" />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#ff2e54] via-[#a855f7] to-[#22d3ee]"
              />
              <div className="relative z-10 flex h-full flex-col justify-between p-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 backdrop-blur-md border border-white/25 text-white">
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </span>
                  {selectedCategory === "all" && (
                    <span className="rounded-full bg-[#ff2e54] px-2 py-0.5 text-[9px] font-extrabold uppercase text-white shadow">
                      Active
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight">
                    All Catalog
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] font-bold text-cyan-200">
                    {activeProducts.length} Products
                  </div>
                </div>
              </div>
            </button>

            {/* Photo-Backed Selectable Main Category Cards */}
            {categoryTree.map((rootNode, idx) => {
              const active = activeRootId === rootNode.id;
              const rootCount = getAggregatedProductCount(categories, activeProducts, rootNode.slug);
              const imgSrc = getCategoryVisualImage(rootNode);
              const neonBorders = [
                {
                  activeRing:
                    "ring-2 ring-[#ff2e54] ring-offset-2 shadow-[0_14px_30px_-8px_rgba(255,46,84,0.6)]",
                  bar: "from-[#ff2e54] to-[#f97316]",
                  tint: "from-[#070913]/94 via-[#4c0519]/45 to-transparent",
                  pill: "bg-[#ff2e54]",
                  subText: "text-rose-200",
                },
                {
                  activeRing:
                    "ring-2 ring-cyan-400 ring-offset-2 shadow-[0_14px_30px_-8px_rgba(6,182,212,0.6)]",
                  bar: "from-[#22d3ee] to-[#3b82f6]",
                  tint: "from-[#070913]/94 via-[#083344]/45 to-transparent",
                  pill: "bg-cyan-500",
                  subText: "text-cyan-200",
                },
                {
                  activeRing:
                    "ring-2 ring-violet-500 ring-offset-2 shadow-[0_14px_30px_-8px_rgba(168,85,247,0.6)]",
                  bar: "from-[#a855f7] to-[#ec4899]",
                  tint: "from-[#070913]/94 via-[#2e1065]/45 to-transparent",
                  pill: "bg-violet-600",
                  subText: "text-violet-200",
                },
                {
                  activeRing:
                    "ring-2 ring-amber-400 ring-offset-2 shadow-[0_14px_30px_-8px_rgba(245,158,11,0.6)]",
                  bar: "from-[#f59e0b] to-[#ef4444]",
                  tint: "from-[#070913]/94 via-[#451a03]/45 to-transparent",
                  pill: "bg-amber-500",
                  subText: "text-amber-200",
                },
                {
                  activeRing:
                    "ring-2 ring-emerald-400 ring-offset-2 shadow-[0_14px_30px_-8px_rgba(16,185,129,0.6)]",
                  bar: "from-[#10b981] to-[#06b6d4]",
                  tint: "from-[#070913]/94 via-[#064e3b]/45 to-transparent",
                  pill: "bg-emerald-500",
                  subText: "text-emerald-200",
                },
              ];
              const tone = neonBorders[idx % neonBorders.length];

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
                  className={`group relative shrink-0 w-[138px] sm:w-[164px] lg:w-[184px] h-[112px] sm:h-[132px] lg:h-[144px] overflow-hidden rounded-2xl bg-[#0d111d] text-left transition-all duration-300 cursor-pointer ${
                    active
                      ? `${tone.activeRing} -translate-y-0.5`
                      : "border border-slate-300/80 hover:border-violet-400 hover:-translate-y-1 shadow-sm hover:shadow-lg"
                  }`}
                >
                  {/* Full-bleed Category Image with Smooth Hover Zoom */}
                  <img
                    src={imgSrc}
                    alt={rootNode.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-112"
                  />
                  {/* High-contrast Neon Dark Bottom Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-t ${tone.tint}`} />
                  {/* Top Neon Accent Strip */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${tone.bar}`}
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between p-3">
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/50 backdrop-blur-md border border-white/25 text-white transition-transform duration-300 group-hover:scale-110">
                        <CategoryIcon iconKey={rootNode.iconKey} className="h-3.5 w-3.5" />
                      </span>
                      {active ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase text-white shadow ${tone.pill}`}
                        >
                          Selected
                        </span>
                      ) : rootNode.children.length > 0 ? (
                        <span className="rounded-full bg-black/50 border border-white/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-200 backdrop-blur-sm">
                          {rootNode.children.length} sub
                        </span>
                      ) : null}
                    </div>

                    <div>
                      <div className="font-display text-xs sm:text-[13.5px] font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
                        {rootNode.name}
                      </div>
                      <div className={`mt-0.5 font-mono text-[10px] font-bold ${tone.subText}`}>
                        {rootCount} SKUs
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </HorizontalScrollArea>

          {/* DYNAMIC SUB-CATEGORIES & PRODUCT GROUPS LISTED DIRECTLY UNDER SELECTED VISUAL CATEGORY */}
          {activeRootNode && activeRootNode.children.length > 0 && (
            <div className="animate-fade-scale rounded-2xl border border-violet-200/90 bg-white/95 p-3 sm:p-4 shadow-md backdrop-blur-md space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0a0e16]">
                  <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#ff2e54] to-[#a855f7]" />
                  <span>{activeRootNode.name} — Sub-Categories</span>
                </div>
                <span className="text-[11px] font-medium text-slate-500">
                  Tap any sub-category to narrow the products below
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(activeRootNode.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    selectedCategory === activeRootNode.slug
                      ? "border-[#0a0e16] bg-[#0a0e16] text-white shadow-sm"
                      : "border-slate-300 bg-slate-50 hover:border-violet-400 text-slate-700"
                  }`}
                >
                  <span>All in {activeRootNode.name}</span>
                </button>

                {activeRootNode.children.map((child) => {
                  const childSelected =
                    selectedCategory === child.slug ||
                    activeBreadcrumb.some((b) => b.id === child.id);
                  const childCount = getAggregatedProductCount(
                    categories,
                    activeProducts,
                    child.slug
                  );
                  return (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() =>
                        handleSelectCategory(child.slug, child.id, child.children.length > 0)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        childSelected
                          ? "border-violet-600 bg-gradient-to-r from-[#d91a1a] via-[#9333ea] to-[#2563eb] text-white shadow-sm"
                          : "border-slate-200 bg-white hover:border-violet-400 hover:bg-violet-50/70 text-slate-700"
                      }`}
                    >
                      <CategoryIcon iconKey={child.iconKey} className="h-3.5 w-3.5 shrink-0" />
                      <span>{child.name}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                          childSelected
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {childCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Optional Level-3 Sub-Child Row (e.g. Electronics Spares -> Arduino & Robotics -> Sensors) */}
              {activeChildNode && activeChildNode.children.length > 0 && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-violet-700 mr-1">
                    {activeChildNode.name}:
                  </span>
                  {activeChildNode.children.map((subChild) => {
                    const isSubSel = selectedCategory === subChild.slug;
                    const subCount = getAggregatedProductCount(
                      categories,
                      activeProducts,
                      subChild.slug
                    );
                    return (
                      <button
                        key={subChild.id}
                        type="button"
                        onClick={() => setSelectedCategory(subChild.slug)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                          isSubSel
                            ? "border-cyan-500 bg-cyan-600 text-white shadow-2xs"
                            : "border-slate-200 bg-slate-50 hover:border-cyan-400 text-slate-700"
                        }`}
                      >
                        <span>{subChild.name}</span>
                        <span className="font-mono text-[10px] opacity-80">({subCount})</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 desk:grid-cols-12 gap-5 lg:gap-6">
        {/* Desktop & Tablet Landscape Sidebar — Independent Invisible Scroll WITH Smart ↑/↓ Scroll Cues */}
        <aside className="hidden desk:block desk:col-span-3 xl:col-span-2">
          <div className="techno-card sticky top-24 max-h-[calc(100vh-7rem)] flex flex-col overflow-hidden rounded-lg">
            <VerticalScrollCue
              theme="light"
              downLabel="More filters"
              stepPx={240}
              className="max-h-[calc(100vh-7rem)]"
              scrollClassName="p-4"
            >
              {FilterPanel}
            </VerticalScrollCue>
          </div>
        </aside>

        {/* Main Products Grid */}
        <div className="desk:col-span-9 xl:col-span-10">
          {/* Toolbar */}
          <div className="techno-card flex flex-wrap items-center justify-between gap-3 rounded-lg p-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex desk:hidden items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#d4181f]" />
                <span>Filters &amp; Sub-Categories</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#d4181f] px-1 font-mono text-[10px] font-extrabold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <span className="text-xs sm:text-sm font-medium text-slate-600">
                Showing <strong className="text-[#0d1117]">{filteredProducts.length}</strong> of{" "}
                {activeProducts.length} items
              </span>
              {activeBreadcrumb.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  title="Clear category filter"
                  className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-[11px] font-bold text-[#c4141b] hover:bg-red-100 transition cursor-pointer"
                >
                  <span className="truncate max-w-[180px] sm:max-w-[280px]">
                    {activeBreadcrumb.map((b) => b.name).join(" › ")}
                  </span>
                  <X className="h-3 w-3 shrink-0" />
                </button>
              )}
              {activeFilterCount > (activeBreadcrumb.length > 0 ? 1 : 0) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-300 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 transition cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Clear Filters ({activeFilterCount})</span>
                </button>
              )}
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

      {/* Mobile / Tablet Portrait Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/60 backdrop-blur-xs desk:hidden"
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
