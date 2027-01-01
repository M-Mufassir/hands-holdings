"use client";

import React, { Suspense, useMemo, useRef, useState, useEffect } from "react";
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
  ArrowDownRight,
  ArrowUp,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { VerticalScrollCue } from "@/components/ui/ScrollAffordances";
import {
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

const CATEGORY_COLLAGE_FALLBACKS: Record<string, string> = {
  "electronics-spares":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795633/hands-holding/images/categories/cat-electronics-spares-collage.webp",
  "lighting-accessories":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795637/hands-holding/images/categories/cat-lighting-accessories-collage.webp",
  "electrical-equipment":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795641/hands-holding/images/categories/cat-electrical-equipment-collage.webp",
  "air-conditioner-units":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795643/hands-holding/images/categories/cat-air-conditioner-units-collage.webp",
  "laptops-accessories":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795647/hands-holding/images/categories/cat-laptops-accessories-collage.webp",
  "vehicle-decoration-parts":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795651/hands-holding/images/categories/cat-vehicle-decoration-parts-collage.webp",
  "elevator-escalator":
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798795654/hands-holding/images/categories/cat-elevator-escalator-collage.webp",
};

const CATEGORY_MOSAIC_ACCENTS: Record<
  string,
  { bar: string; badge: string; tint: string; ring: string }
> = {
  "electronics-spares": {
    bar: "from-[#FF2636] via-[#D91A1A] to-rose-300",
    badge: "bg-[#D91A1A] text-white",
    tint: "from-[#1a070b]/92 via-[#12090c]/45 to-black/10",
    ring: "ring-[#D91A1A]",
  },
  "lighting-accessories": {
    bar: "from-amber-400 via-orange-400 to-yellow-200",
    badge: "bg-amber-500 text-[#120b02]",
    tint: "from-[#1c1306]/92 via-[#181006]/40 to-black/10",
    ring: "ring-amber-500",
  },
  "electrical-equipment": {
    bar: "from-[#2563eb] via-sky-400 to-[#D91A1A]",
    badge: "bg-[#1d4ed8] text-white",
    tint: "from-[#071326]/92 via-[#09182e]/42 to-black/10",
    ring: "ring-blue-600",
  },
  "air-conditioner-units": {
    bar: "from-[#0284c7] via-[#38bdf8] to-cyan-200",
    badge: "bg-[#0284c7] text-white",
    tint: "from-[#041a2b]/90 via-[#07263d]/35 to-black/5",
    ring: "ring-sky-500",
  },
  "laptops-accessories": {
    bar: "from-[#00a8ff] via-indigo-400 to-[#D91A1A]",
    badge: "bg-gradient-to-r from-[#0284c7] to-[#D91A1A] text-white",
    tint: "from-[#050d21]/92 via-[#0a1530]/42 to-black/10",
    ring: "ring-cyan-500",
  },
  "vehicle-decoration-parts": {
    bar: "from-[#ef4444] via-[#f97316] to-sky-400",
    badge: "bg-[#dc2626] text-white",
    tint: "from-[#17080a]/92 via-[#140a10]/40 to-black/10",
    ring: "ring-red-500",
  },
  "elevator-escalator": {
    bar: "from-emerald-400 via-slate-200 to-[#D91A1A]",
    badge: "bg-[#0f172a] border border-white/25 text-white",
    tint: "from-[#090d14]/92 via-[#0f151f]/42 to-black/10",
    ring: "ring-emerald-500",
  },
};

const EDITORIAL_MOSAIC_SLOTS = [
  "col-span-2 lg:col-span-5 lg:row-span-2 min-h-[215px] sm:min-h-[250px] lg:min-h-[390px]",
  "col-span-1 lg:col-span-4 min-h-[165px] sm:min-h-[190px]",
  "col-span-1 lg:col-span-3 min-h-[165px] sm:min-h-[190px]",
  "col-span-1 lg:col-span-3 min-h-[165px] sm:min-h-[190px]",
  "col-span-1 lg:col-span-4 min-h-[165px] sm:min-h-[190px]",
  "col-span-1 lg:col-span-6 min-h-[175px] sm:min-h-[210px]",
  "col-span-1 lg:col-span-6 min-h-[175px] sm:min-h-[210px]",
];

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

  const mosaicTopRef = useRef<HTMLDivElement | null>(null);
  const catalogSectionRef = useRef<HTMLDivElement | null>(null);

  const scrollToCatalog = () => {
    window.requestAnimationFrame(() => {
      catalogSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const scrollToMosaic = () => {
    mosaicTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
    if (nextCat !== "all") {
      const t = window.setTimeout(() => {
        catalogSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 180);
      return () => window.clearTimeout(t);
    }
    return undefined;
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

  const handleSelectCategory = (
    slug: string,
    catId?: string,
    hasChildren?: boolean,
    autoScroll = false
  ) => {
    setSelectedCategory(slug);
    if (catId && hasChildren) {
      setExpandedCatIds((prev) => new Set([...prev, catId]));
    }
    if (autoScroll) {
      scrollToCatalog();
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

  // Helper to guarantee every Main Category mosaic tile displays its multi-product studio collage
  const getCategoryVisualImage = (node: CategoryTreeNode): string => {
    if (CATEGORY_COLLAGE_FALLBACKS[node.slug]) {
      // Prefer custom admin-uploaded category artwork if it's NOT one of the legacy single-item seed photos
      const img = (node.image || "").trim();
      if (
        img.length > 4 &&
        !img.includes("/seed/products/") &&
        !img.includes("/seed/banners/") &&
        !img.includes("/seed/services/")
      ) {
        return img;
      }
      return CATEGORY_COLLAGE_FALLBACKS[node.slug];
    }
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

  // Recursive Expandable Tree Item renderer for Dark-Titanium Sidebar & Mobile Drawer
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
              ? "bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_16px_-4px_rgba(225,29,46,0.5)]"
              : isAncestorOfSelected
                ? "bg-sky-500/18 text-sky-200 ring-1 ring-sky-400/45"
                : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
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
                    ? "text-sky-300 hover:bg-sky-500/20"
                    : "text-slate-400 hover:text-white"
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
                      ? "text-sky-300"
                      : "text-slate-400 group-hover:text-sky-300"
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
                    ? "text-sky-200 font-bold"
                    : "text-slate-400"
              }`}
            >
              {count}
            </span>
          </button>
        </div>

        {hasChildren && isExpanded && (
          <div className="ml-3 pl-2 border-l border-slate-600/50 space-y-0.5 py-0.5">
            {node.children.map((child) => renderSidebarCategoryNode(child))}
          </div>
        )}
      </div>
    );
  };

  const FilterPanel = (
    <div className="space-y-6 text-white">
      {/* Search inside shop */}
      <div>
        <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-300">
          Search Catalog
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Item Code (01209), name, SKU..."
            className="w-full rounded-xl border border-slate-600/70 bg-[#0d1320] py-2.5 pl-9 pr-3 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Expandable Multi-Level Categories Tree */}
      <div>
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-300">
            Categories
          </label>
          {categoryTree.some((r) => r.children.length > 0) && (
            <button
              type="button"
              onClick={() => {
                if (expandedCatIds.size > 0) setExpandedCatIds(new Set());
                else setExpandedCatIds(new Set(categories.map((c) => c.id)));
              }}
              className="text-[10px] font-bold text-slate-400 hover:text-[#ff5a67] transition cursor-pointer"
            >
              {expandedCatIds.size > 0 ? "Collapse" : "Expand All"}
            </button>
          )}
        </div>

        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-gradient-to-r from-[#0284c7] to-[#2563eb] text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.5)]"
                : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            <span>All Departments</span>
            <span className="font-mono text-[11px] opacity-85">{activeProducts.length}</span>
          </button>

          {categoryTree.map((rootNode) => renderSidebarCategoryNode(rootNode))}
        </div>
      </div>

      {/* Special Toggles */}
      <div className="space-y-2.5 border-t border-white/10 pt-5">
        <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="h-4 w-4 rounded accent-[#E11D2E]"
          />
          <span>In Stock Ready to Ship</span>
        </label>
        {offersLive && (
          <label className="flex items-center gap-2.5 text-xs font-semibold text-amber-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyChristmas}
              onChange={(e) => setOnlyChristmas(e.target.checked)}
              className="h-4 w-4 rounded accent-[#E11D2E]"
            />
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Special Offers Only
            </span>
          </label>
        )}
      </div>

      {/* Max Price */}
      <div className="border-t border-white/10 pt-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-bold uppercase tracking-wider text-sky-300">Max Price</span>
          <span className="font-mono font-bold text-white">{formatLKR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={250000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-[#E11D2E] cursor-pointer"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
          <span>Rs. 1,000</span>
          <span>Rs. 250,000</span>
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-white/10 pt-5">
        <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-300">
          Brands ({allBrands.length})
        </label>
        <VerticalScrollCue
          theme="dark"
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
                className="h-4 w-4 rounded accent-[#E11D2E]"
              />
              <span className="text-xs font-medium text-slate-300 hover:text-white">{brand}</span>
            </label>
          ))}
        </VerticalScrollCue>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] py-2.5 text-xs font-extrabold text-white shadow-[0_8px_18px_-6px_rgba(225,29,46,0.55)] transition cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Reset All Filters</span>
      </button>
    </div>
  );

  return (
    <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-5 sm:py-8">
      {/* Dark Obsidian × Hands Crimson Catalog Header */}
      <div className="bg-techno-dark relative overflow-hidden rounded-3xl border border-white/12 p-5 sm:p-7 text-white mb-6 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.4)]">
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
            className="absolute right-0 top-0 h-full w-full sm:w-2/3 object-cover opacity-22"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d] via-[#090a0d]/88 to-[#090a0d]/35" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D91A1A]/45 bg-[#D91A1A]/15 px-3 py-1 backdrop-blur-md">
              <img
                src="/images/brand/hands-holding-icon-dark.webp"
                alt="Hands Holding"
                className="h-4 w-4 sm:h-5 sm:w-5 object-contain"
              />
              <span className="text-[10px] sm:text-xs font-mono font-extrabold uppercase tracking-[0.18em] text-[#ff8b92]">
                {siteContent.pageCopy?.shopBadge || "Hands Holding Retail & Wholesale Store"}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold text-white">
              {siteContent.pageCopy?.shopTitle || "Electronics, Lighting, AC & Spare Parts"}
            </h1>
            <p className="mt-1.5 sm:mt-2 max-w-2xl text-xs sm:text-sm text-zinc-300">
              {siteContent.pageCopy?.shopSubtitle ||
                "Select any visual department below to explore spare parts & sub-categories, add items to your cart, and submit a Request to Buy."}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 font-mono text-[11px] sm:text-xs font-extrabold text-white backdrop-blur-md">
              {filteredProducts.length} Items Available
            </span>
          </div>
        </div>
      </div>

      {/* Inline Mobile / Tablet Portrait Dark-Titanium Search Bar */}
      <div className="desk:hidden relative mb-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#ff5a67]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Item Code (e.g. 01209), Arduino, ESP32, SHARP AC..."
          className="w-full rounded-xl border border-slate-600/60 bg-[#141c2c] py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-slate-400 shadow-md focus:border-sky-400 focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* INNOVATIVE EDITORIAL LOOKBOOK MOSAIC CATEGORIES (AUTO-SCROLLS TO PRODUCTS & CHILD CATEGORIES) */}
      <ScrollReveal variant="zoom" className="mb-8">
        <div ref={mosaicTopRef} className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#C81623]">
                <Sparkles className="h-3 w-3 text-[#E11D2E]" />
                <span>Shop by Department · Editorial Visual Index</span>
              </span>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#0d1320]">
                Choose a Category to Jump Straight to Products
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  scrollToCatalog();
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  selectedCategory === "all"
                    ? "border-[#ff4757]/80 bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_18px_-4px_rgba(225,29,46,0.55)]"
                    : "border-slate-500/60 bg-[#141c2c] text-white hover:border-sky-400 hover:bg-[#1a253b]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>All Catalog ({activeProducts.length})</span>
              </button>
            </div>
          </div>

          {/* Asymmetric 12-Column Editorial Magazine Mosaic Grid (Zero Old Scrolling Strip!) */}
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
            {categoryTree.map((rootNode, idx) => {
              const active = activeRootId === rootNode.id;
              const rootCount = getAggregatedProductCount(categories, activeProducts, rootNode.slug);
              const imgSrc = getCategoryVisualImage(rootNode);
              const accent =
                CATEGORY_MOSAIC_ACCENTS[rootNode.slug] || CATEGORY_MOSAIC_ACCENTS["electronics-spares"];
              const slotCls =
                EDITORIAL_MOSAIC_SLOTS[idx % EDITORIAL_MOSAIC_SLOTS.length] ||
                "col-span-1 lg:col-span-4 min-h-[180px]";
              const isLeadTile = idx === 0;

              return (
                <button
                  key={rootNode.id}
                  type="button"
                  onClick={() =>
                    handleSelectCategory(rootNode.slug, rootNode.id, rootNode.children.length > 0, true)
                  }
                  className={`group relative overflow-hidden rounded-3xl bg-[#0e1016] text-left transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between ${slotCls} ${
                    active
                      ? `ring-2 ${accent.ring} ring-offset-2 ring-offset-[#f2f3f6] shadow-2xl -translate-y-0.5`
                      : "border border-slate-300/75 hover:border-[#D91A1A] hover:-translate-y-1 shadow-md hover:shadow-xl"
                  }`}
                >
                  {/* Full-Bleed Multi-Product Group Studio Collage */}
                  <img
                    src={imgSrc}
                    alt={rootNode.name}
                    loading={idx < 3 ? "eager" : "lazy"}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />

                  {/* Clean Directional Editorial Gradient Overlay for Crisp Typography */}
                  <div className={`absolute inset-0 bg-gradient-to-t ${accent.tint}`} />

                  {/* Signature Color Accent Rim */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3.5px] bg-gradient-to-r ${accent.bar}`}
                  />

                  {/* Top Row: Category Icon + SKU / Sub-Category Pills */}
                  <div className="relative z-10 flex items-center justify-between gap-2 p-3 sm:p-4">
                    <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-black/55 backdrop-blur-md border border-white/25 text-white transition-transform duration-300 group-hover:scale-110">
                      <CategoryIcon iconKey={rootNode.iconKey} className="h-4 w-4" />
                    </span>

                    <div className="flex items-center gap-1.5">
                      {active ? (
                        <span className="rounded-full bg-[#D91A1A] px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white shadow">
                          Selected ✓
                        </span>
                      ) : rootNode.children.length > 0 ? (
                        <span className="rounded-full bg-black/60 border border-white/20 px-2 py-0.5 font-mono text-[9.5px] font-bold text-white backdrop-blur-sm">
                          {rootNode.children.length} sub
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-extrabold shadow-xs ${accent.badge}`}
                      >
                        {rootCount} SKUs
                      </span>
                    </div>
                  </div>

                  {/* Bottom Editorial Title & Jump-to-Shop Cue */}
                  <div className="relative z-10 p-3.5 sm:p-5 pt-6 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h3
                        className={`font-display font-extrabold text-white leading-tight drop-shadow-sm ${
                          isLeadTile
                            ? "text-lg sm:text-2xl lg:text-[28px]"
                            : "text-sm sm:text-lg"
                        }`}
                      >
                        {rootNode.name}
                      </h3>
                      {isLeadTile && rootNode.description && (
                        <p className="mt-1.5 hidden sm:line-clamp-2 text-xs text-white/85 max-w-md leading-relaxed">
                          {rootNode.description}
                        </p>
                      )}
                    </div>

                    <span className="shrink-0 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/95 text-[#0b0d12] shadow-md transition-all duration-300 group-hover:bg-[#D91A1A] group-hover:text-white group-hover:translate-y-0.5">
                      <ArrowDownRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* AUTO-SCROLL ANCHOR: SELECTED CHILD CATEGORIES + PRODUCTS SHOP */}
      <div ref={catalogSectionRef} id="shop-products-anchor" className="scroll-mt-24 space-y-4">
        {/* DYNAMIC CHILD & SUB-CHILD CATEGORIES DIRECTLY ABOVE PRODUCTS */}
        {activeRootNode && (
          <div className="animate-fade-scale techno-card-dark rounded-2xl p-4 sm:p-5 space-y-3 border-l-4 border-l-[#E11D2E] text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#E11D2E] to-[#B01220] text-white shadow-sm">
                  <CategoryIcon iconKey={activeRootNode.iconKey} className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-white">
                    {activeRootNode.name}
                    {activeRootNode.children.length > 0 ? " — Sub-Categories" : ""}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {activeRootNode.children.length > 0
                      ? "Tap any child category below to narrow down products"
                      : "Showing all available products in this department"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={scrollToMosaic}
                className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#0ea5e9] hover:to-[#3b82f6] px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-sm transition cursor-pointer"
              >
                <ArrowUp className="h-3 w-3" />
                <span>Switch Department</span>
              </button>
            </div>

            {activeRootNode.children.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(activeRootNode.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    selectedCategory === activeRootNode.slug
                      ? "border-sky-300/80 bg-gradient-to-r from-[#0284c7] to-[#2563eb] text-white shadow-sm"
                      : "border-slate-600/70 bg-white/[0.06] hover:border-sky-400 text-slate-200 hover:text-white"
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
                          ? "border-[#ff4757]/80 bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_16px_-4px_rgba(225,29,46,0.55)]"
                          : "border-slate-600/70 bg-white/[0.05] hover:border-[#ff4757]/70 hover:bg-[#E11D2E]/15 text-slate-200 hover:text-white"
                      }`}
                    >
                      <CategoryIcon iconKey={child.iconKey} className="h-3.5 w-3.5 shrink-0" />
                      <span>{child.name}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                          childSelected
                            ? "bg-white/20 text-white"
                            : "bg-black/35 text-slate-300"
                        }`}
                      >
                        {childCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeChildNode && activeChildNode.children.length > 0 && (
              <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-sky-300 mr-1">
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
                          ? "border-[#ff4757] bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-sm"
                          : "border-slate-600/70 bg-white/[0.06] hover:border-sky-400 text-slate-200 hover:text-white"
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

      <div className="grid grid-cols-1 desk:grid-cols-12 gap-5 lg:gap-6">
        {/* Desktop & Tablet Landscape Dark-Titanium Filter Sidebar */}
        <aside className="hidden desk:block desk:col-span-3 xl:col-span-2">
          <div className="techno-card-dark sticky top-24 max-h-[calc(100vh-7rem)] flex flex-col overflow-hidden rounded-2xl">
            <VerticalScrollCue
              theme="dark"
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
          {/* Dark-Titanium Toolbar */}
          <div className="techno-card-dark flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 mb-4 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex desk:hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#0ea5e9] hover:to-[#3b82f6] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-white" />
                <span>Filters &amp; Sub-Categories</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#E11D2E] px-1 font-mono text-[10px] font-extrabold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <span className="text-xs sm:text-sm font-medium text-slate-300">
                Showing <strong className="text-white">{filteredProducts.length}</strong> of{" "}
                {activeProducts.length} items
              </span>
              {activeBreadcrumb.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  title="Clear category filter"
                  className="inline-flex items-center gap-1 rounded-full bg-[#E11D2E]/20 border border-[#ff4757]/50 px-2.5 py-0.5 text-[11px] font-bold text-rose-200 hover:bg-[#E11D2E] hover:text-white transition cursor-pointer"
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
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 px-2.5 py-0.5 text-[11px] font-bold text-slate-200 transition cursor-pointer"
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
                className="rounded-xl border border-slate-600/70 bg-[#0d1320] px-3 py-2 text-xs font-semibold text-white focus:border-sky-400 focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>

              <div className="hidden sm:inline-flex rounded-xl border border-slate-600/70 p-0.5 bg-[#0d1320]">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`rounded-lg p-1.5 cursor-pointer transition ${
                    viewMode === "grid"
                      ? "bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                  aria-label="Grid view"
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg p-1.5 cursor-pointer transition ${
                    viewMode === "list"
                      ? "bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="techno-card-dark rounded-3xl p-8 sm:p-12 text-center space-y-3 text-white">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/18 border border-amber-400/40 text-amber-300">
                <CategoryIcon
                  iconKey={activeBreadcrumb[activeBreadcrumb.length - 1]?.iconKey}
                  className="h-6 w-6"
                />
              </div>
              <h3 className="font-display text-lg font-extrabold text-white">
                {activeBreadcrumb.length > 0
                  ? `${activeBreadcrumb[activeBreadcrumb.length - 1].name} — Available on Request`
                  : "No matching products found"}
              </h3>
              <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeBreadcrumb.length > 0
                  ? "New stock items in this category are being cataloged online. Message our Negombo parts desk directly on WhatsApp for instant availability & pricing."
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
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#059669] hover:from-[#22c55e] hover:to-[#10b981] px-5 py-2.5 text-xs font-bold text-white shadow-md transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Request Part &amp; Price on WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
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
      </div>

      {/* Mobile / Tablet Portrait Dark-Titanium Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/70 backdrop-blur-xs desk:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="animate-slide-right h-full w-full max-w-xs bg-[#111724] border-l border-slate-700/70 p-5 overflow-y-auto shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
              <span className="font-display text-base font-extrabold text-white">
                Filter &amp; Categories
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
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
