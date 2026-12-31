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
import { VerticalScrollCue } from "@/components/ui/ScrollAffordances";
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

  // Top-level active root node for highlighting the compact Main Categories bar
  const activeRootId = activeBreadcrumb[0]?.id || null;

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
              ? "bg-brand text-white shadow-xs"
              : isAncestorOfSelected
                ? "bg-red-50/90 text-brand-dark ring-1 ring-red-200/80"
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
                    ? "text-brand hover:bg-red-100"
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
                      ? "text-brand"
                      : "text-slate-400 group-hover:text-slate-700"
                }`}
              />
              <span
                className={`truncate ${
                  node.depth === 0
                    ? "text-xs font-bold"
                    : node.depth === 1
                      ? "text-xs font-semibold"
                      : "text-xs font-medium"
                }`}
              >
                {node.name}
              </span>
            </span>
            <span
              className={`font-mono text-xs shrink-0 ${
                isExactSelected
                  ? "text-white/90 font-bold"
                  : isAncestorOfSelected
                    ? "text-brand-dark font-bold"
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
        <label className="text-xs font-bold text-slate-500">
          Search Catalog
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Item Code (01209), name, SKU..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {/* Expandable Multi-Level Categories Tree */}
      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-500">
            Categories
          </label>
          {categoryTree.some((r) => r.children.length > 0) && (
            <button
              type="button"
              onClick={() => {
                if (expandedCatIds.size > 0) setExpandedCatIds(new Set());
                else setExpandedCatIds(new Set(categories.map((c) => c.id)));
              }}
              className="text-xs font-bold text-slate-400 hover:text-brand transition cursor-pointer"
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
                ? "bg-ink text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>All Departments</span>
            <span className="font-mono text-xs opacity-80">{activeProducts.length}</span>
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
            className="h-4 w-4 rounded accent-brand"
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
          <span className="font-bold text-slate-500">Max Price</span>
          <span className="font-mono font-bold text-ink">{formatLKR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={250000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-brand cursor-pointer"
        />
        <div className="mt-1 flex justify-between font-mono text-xs text-slate-400">
          <span>Rs. 1,000</span>
          <span>Rs. 250,000</span>
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-slate-200 pt-5">
        <label className="text-xs font-bold text-slate-500">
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
                className="h-4 w-4 rounded accent-brand"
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
    <div className="wrap pb-16 pt-6 lg:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            {siteContent.pageCopy?.shopTitle || "Electronics, Lighting, AC & Spare Parts"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            {siteContent.pageCopy?.shopSubtitle || "Order online or on WhatsApp, with island-wide delivery from Negombo."}
          </p>
        </div>
        <a href="/quote" className="btn btn-line">Track quote or upload slip</a>
      </div>

      <div className="relative mt-4 lg:hidden">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name or item code"
          aria-label="Search products"
          className="h-11 w-full rounded-xl border border-line pl-10 pr-3 text-sm focus:border-ink focus:outline-none"
        />
      </div>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Main categories">
        {[{ id: "all", slug: "all", name: "All products", iconKey: undefined, children: [] }, ...categoryTree].map((root) => {
          const active = root.slug === "all" ? selectedCategory === "all" : activeRootId === root.id;
          return (
            <button
              key={root.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectCategory(root.slug, root.id, root.children.length > 0)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold ${active ? "border-cobalt bg-cobalt text-white" : "border-line bg-white hover:border-cobalt"}`}
            >
              {root.slug === "all" ? <LayoutGrid className="h-4 w-4" /> : <CategoryIcon iconKey={root.iconKey} className="h-4 w-4" />}
              {root.name}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 desk:grid-cols-[250px_minmax(0,1fr)]">
        {/* Desktop & Tablet Landscape Sidebar — Independent Invisible Scroll WITH Smart ↑/↓ Scroll Cues */}
        <aside className="hidden desk:block">
          <div className="techno-card sticky top-36 max-h-[calc(100vh-10rem)] flex flex-col overflow-hidden rounded-2xl">
            <VerticalScrollCue
              theme="light"
              downLabel="More filters"
              stepPx={240}
              className="max-h-[calc(100vh-10rem)]"
              scrollClassName="p-4"
            >
              {FilterPanel}
            </VerticalScrollCue>
          </div>
        </aside>

        {/* Main Products Grid */}
        <div className="min-w-0">
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex desk:hidden items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-brand" />
                <span>Filters &amp; Sub-Categories</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-brand px-1 font-mono text-xs font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <span className="text-xs sm:text-sm font-medium text-slate-600">
                Showing <strong className="text-ink">{filteredProducts.length}</strong> of{" "}
                {activeProducts.length} items
              </span>
              {activeBreadcrumb.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  title="Clear category filter"
                  className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-bold text-brand-dark hover:bg-red-100 transition cursor-pointer"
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
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-300 px-2.5 py-0.5 text-xs font-bold text-slate-700 transition cursor-pointer"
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
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-ink focus:outline-none"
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
                    viewMode === "grid" ? "bg-white text-ink shadow-xs" : "text-slate-400"
                  }`}
                  aria-label="Grid view"
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg p-1.5 cursor-pointer ${
                    viewMode === "list" ? "bg-white text-ink shadow-xs" : "text-slate-400"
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
              <h3 className="font-display text-lg font-bold text-ink">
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
                  className="rounded-xl bg-ink hover:bg-brand px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer"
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
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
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
              <span className="font-display text-base font-bold">Filter &amp; Categories</span>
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
        <div className="wrap py-16 text-center text-sm text-slate-500">
          Loading Hands Holding catalog...
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
