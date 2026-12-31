"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Copy,
  X,
  Upload,
  Sparkles,
  Star,
  Check,
  ExternalLink,
  Package,
  FolderTree,
  Sliders,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { CategoryTreeManager } from "@/components/admin/CategoryTreeManager";
import { ProductSettingsPanel } from "@/components/admin/ProductSettingsPanel";
import { Product, ProductStatus } from "@/lib/types";
import { ADMIN_IMAGE_LIBRARY } from "@/lib/seed-data";
import { formatLKR, getDiscountPercent } from "@/lib/utils";
import {
  flattenCategoryTree,
  getCategoryPathLabel,
  getDescendantCategorySlugs,
  resolveBadgeClass,
} from "@/lib/category-tree";

type ProductsTab = "catalog" | "categories" | "settings";

const DEFAULT_IMG =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530856/hands-holding/seed/products/lighting/akra-led-bulbs-pack.webp";

const EMPTY_FORM = {
  itemCode: "",
  name: "",
  sku: "",
  categorySlug: "arduino-boards",
  brand: "Hands Holding",
  priceLKR: 0,
  compareAtLKR: 0,
  priceOnRequest: true,
  stock: 20,
  status: "active" as ProductStatus,
  badge: "New Arrival",
  featured: true,
  warranty: "1 Year Official Warranty",
  shortDescription: "",
  description: "",
  imageUrl: DEFAULT_IMG,
  specsText: "Warranty: 1 Year\nAvailability: Negombo Showroom & Island Delivery",
};

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const confirm = useConfirm();
  const {
    products,
    categories,
    siteContent,
    christmasPopup,
    addProduct,
    updateProduct,
    bulkUpdateProductPricing,
    deleteProduct,
    duplicateProduct,
    uploadMedia,
  } = useStore();

  const productSettings = siteContent.productSettings;
  const activeBadges = useMemo(
    () => (productSettings?.badges || []).filter((b) => b.active),
    [productSettings]
  );
  const flatCategories = useMemo(() => flattenCategoryTree(categories), [categories]);

  const [activeTab, setActiveTab] = useState<ProductsTab>("catalog");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const openCreateModal = () => {
    const codeNum = `0${Math.floor(1800 + Math.random() * 8000)}`;
    const prefix = productSettings?.defaultSkuPrefix || "HH-";
    const defaultCategorySlug =
      flatCategories.find((c) => c.slug === "arduino")?.slug ||
      flatCategories[0]?.slug ||
      "arduino-boards";
    const defaultBadge = activeBadges[0]?.label || "";
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      itemCode: codeNum,
      sku: `${prefix}${codeNum}`,
      categorySlug: defaultCategorySlug,
      priceOnRequest: productSettings?.defaultPriceOnRequest ?? true,
      stock: productSettings?.defaultStock ?? 20,
      status: productSettings?.defaultStatus || "active",
      warranty: productSettings?.defaultWarranty || "1 Year Official Warranty",
      badge: defaultBadge,
    });
    setEditorOpen(true);
  };

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "categories" || tabParam === "settings" || tabParam === "catalog") {
      setActiveTab(tabParam);
    }
    if (searchParams.get("new") === "1") {
      setActiveTab("catalog");
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    const cleanedBadge =
      product.badge === "Special Offer" ||
      product.badge === "Christmas Deal" ||
      product.badge === "2 Year Warranty"
        ? ""
        : product.badge || "";
    setForm({
      itemCode: product.itemCode || "",
      name: product.name,
      sku: product.sku,
      categorySlug: product.categorySlug,
      brand: product.brand,
      priceLKR: product.priceLKR,
      compareAtLKR: product.compareAtLKR || 0,
      priceOnRequest: Boolean(product.priceOnRequest),
      stock: product.stock,
      status: product.status,
      badge: cleanedBadge,
      featured: product.featured,
      warranty: product.warranty,
      shortDescription: product.shortDescription,
      description: product.description,
      imageUrl: product.images[0] || DEFAULT_IMG,
      specsText: product.specs.map((s) => `${s.label}: ${s.value}`).join("\n"),
    });
    setEditorOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const res = await uploadMedia(file, "products");
    if (res?.url) {
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
    }
    setUploadingImg(false);
    e.target.value = "";
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) return;

    const specs = form.specsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, ...rest] = line.split(":");
        return { label: label.trim(), value: rest.join(":").trim() || "Included" };
      });

    const lowThreshold = productSettings?.lowStockThreshold ?? 5;
    const payload = {
      itemCode: form.itemCode.trim(),
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      categorySlug: form.categorySlug,
      brand: form.brand.trim() || "Hands Holding",
      priceLKR: Number(form.priceLKR) || 0,
      compareAtLKR:
        Number(form.compareAtLKR) > Number(form.priceLKR) ? Number(form.compareAtLKR) : undefined,
      priceOnRequest: Boolean(form.priceOnRequest),
      stock: Math.max(0, Number(form.stock) || 0),
      status: form.status,
      availability:
        Number(form.stock) === 0
          ? ("pre_order" as const)
          : Number(form.stock) <= lowThreshold
            ? ("low_stock" as const)
            : ("in_stock" as const),
      badge: form.badge,
      featured: form.featured,
      warranty: form.warranty.trim() || productSettings?.defaultWarranty || "Genuine Warranty",
      shortDescription: form.shortDescription.trim() || form.name.trim(),
      description: form.description.trim() || form.shortDescription.trim() || form.name.trim(),
      images: [form.imageUrl.trim() || DEFAULT_IMG],
      specs,
      rating: 4.8,
      reviewCount: 14,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct({ ...payload, christmasDeal: false });
    }
    setEditorOpen(false);
  };

  // Selecting a Parent Category filters all products in that Parent + all its Children & Sub-Children!
  const activeFilterSlugs = useMemo(() => {
    if (catFilter === "all") return null;
    return getDescendantCategorySlugs(categories, catFilter);
  }, [categories, catFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (activeFilterSlugs && !activeFilterSlugs.has(p.categorySlug)) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          (p.itemCode || "").toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, activeFilterSlugs, statusFilter]);

  const previewDiscount = getDiscountPercent(Number(form.priceLKR), Number(form.compareAtLKR));
  const lowThreshold = productSettings?.lowStockThreshold ?? 5;

  // Ensure an existing custom badge on a product remains selectable while editing even if disabled
  const modalBadgeOptions = useMemo(() => {
    const labels = activeBadges.map((b) => b.label);
    if (form.badge && !labels.includes(form.badge)) {
      return [...labels, form.badge];
    }
    return labels;
  }, [activeBadges, form.badge]);

  return (
    <div className="space-y-5">
      {/* Header + Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Products, Categories &amp; Catalog Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Manage products, multi-level category trees, design badges (For Orders, On Request &amp;
            more), warranties, and storefront catalog defaults.
          </p>
        </div>
        {activeTab === "catalog" && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition cursor-pointer self-start"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {/* Integrated Products Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#e3e3e3] bg-white p-1.5 shadow-2xs w-fit">
        {[
          {
            id: "catalog" as const,
            label: "Products Catalog",
            count: products.length,
            icon: Package,
          },
          {
            id: "categories" as const,
            label: "Categories & Tree",
            count: categories.length,
            icon: FolderTree,
          },
          {
            id: "settings" as const,
            label: "Product Settings",
            count: activeBadges.length,
            icon: Sliders,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-[#1a1a1a] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#1a1a1a]"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-[#ff7a82]" : "text-slate-500"}`} />
              <span>{t.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                  active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 2: Multi-Level Categories Manager */}
      {activeTab === "categories" && <CategoryTreeManager />}

      {/* TAB 3: Product Settings Panel */}
      {activeTab === "settings" && <ProductSettingsPanel />}

      {/* TAB 1: Products Table */}
      {activeTab === "catalog" && (
        <div className="rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
          <div className="border-b border-[#ebebeb] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { k: "all", l: `All (${products.length})` },
                { k: "active", l: "Active" },
                { k: "draft", l: "Draft" },
              ].map((t) => (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setStatusFilter(t.k)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    statusFilter === t.k
                      ? "bg-[#1a1a1a] text-white"
                      : "text-[#4a4a4a] hover:bg-[#f1f2f4]"
                  }`}
                >
                  {t.l}
                </button>
              ))}

              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="rounded-lg border border-[#d4d4d4] bg-[#fafafa] px-2.5 py-1.5 text-xs font-semibold max-w-[260px]"
              >
                <option value="all">All Categories (Tree)</option>
                {flatCategories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.indentLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Item Code (01209), title, SKU..."
                className="w-full rounded-lg border border-[#d4d4d4] bg-[#fafafa] py-1.5 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Bulk Pricing Mode Control Bar (Price on Request vs Fixed Price) */}
          <div className="border-b border-[#ebebeb] bg-amber-50/70 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-950">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
              <span>
                <strong>
                  {products.filter((p) => p.priceOnRequest).length} of {products.length}
                </strong>{" "}
                products set to <strong>Price on Request</strong> (customers submit Request to Buy →
                Admin enters prices by hand in POS Billing &amp; contacts via WhatsApp/Call).
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  const res = await confirm({
                    title: "Set All Products to Price on Request?",
                    description:
                      "All products will hide fixed prices on the storefront and show 'Price on Request' (your internal catalog prices stay safely saved for Admin).",
                    confirmLabel: "Set All Price on Request",
                    variant: "warning",
                  });
                  if (res.confirmed) await bulkUpdateProductPricing(true);
                }}
                className="rounded-lg border border-amber-300 bg-white hover:bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-950 cursor-pointer"
              >
                All → Price on Request
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await confirm({
                    title: "Show Fixed Prices on All Products?",
                    description:
                      "All products will display their stored LKR prices publicly on the storefront.",
                    confirmLabel: "Show All Fixed Prices",
                    variant: "info",
                  });
                  if (res.confirmed) await bulkUpdateProductPricing(false);
                }}
                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-800 cursor-pointer"
              >
                All → Fixed Prices
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                  <th className="py-3 px-4">Item Code</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Inventory</th>
                  <th className="py-3 px-4">Price (LKR)</th>
                  <th className="py-3 px-4">Category Path</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f2f4] text-xs">
                {filtered.map((p) => {
                  const categoryPath = getCategoryPathLabel(categories, p.categorySlug);
                  const displayBadge =
                    p.badge && p.badge !== "2 Year Warranty" ? p.badge : "";
                  return (
                    <tr key={p.id} className="hover:bg-[#fafafa] transition">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-block rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] font-extrabold text-white">
                          {p.itemCode || "-"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[240px]">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-11 w-11 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-[#1a1a1a] line-clamp-1">
                                {p.name}
                              </span>
                              {displayBadge && (
                                <span
                                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${resolveBadgeClass(
                                    displayBadge,
                                    productSettings?.badges
                                  )}`}
                                >
                                  {displayBadge}
                                </span>
                              )}
                              {christmasPopup.enabled && p.christmasDeal && (
                                <Link
                                  href="/admin/offers"
                                  title="Managed in Special Offers Manager"
                                  className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[9px] font-extrabold uppercase text-emerald-900 hover:bg-emerald-200 transition"
                                >
                                  <Sparkles className="h-2.5 w-2.5" />
                                  <span>Active Offer</span>
                                </Link>
                              )}
                            </div>
                            <div className="font-mono text-[11px] text-[#616161]">
                              {p.sku} • {p.brand}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            updateProduct(p.id, {
                              status: p.status === "active" ? "draft" : "active",
                            })
                          }
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase cursor-pointer ${
                            p.status === "active"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#e3e3e3] bg-white px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })
                            }
                            className="px-1 text-slate-500 hover:text-black font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span
                            className={`min-w-[28px] text-center font-mono font-bold ${
                              p.stock <= lowThreshold ? "text-[#d4181f]" : "text-[#1a1a1a]"
                            }`}
                          >
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateProduct(p.id, { stock: p.stock + 1 })}
                            className="px-1 text-slate-500 hover:text-black font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          {p.priceOnRequest ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateProduct(p.id, { priceOnRequest: false })
                              }
                              title="Click to switch to Fixed Price publicly"
                              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-900 cursor-pointer"
                            >
                              <span>On Request</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                updateProduct(p.id, { priceOnRequest: true })
                              }
                              title="Click to hide price & switch to Price on Request"
                              className="font-mono font-bold text-[#1a1a1a] hover:text-[#d4181f] cursor-pointer"
                            >
                              {formatLKR(p.priceLKR)}
                            </button>
                          )}
                          {p.priceOnRequest && p.priceLKR > 0 && (
                            <div className="font-mono text-[10px] text-slate-400">
                              Ref: {formatLKR(p.priceLKR)}
                            </div>
                          )}
                          {!p.priceOnRequest && p.compareAtLKR && p.compareAtLKR > p.priceLKR && (
                            <div className="font-mono text-[10px] text-slate-400 line-through">
                              {formatLKR(p.compareAtLKR)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#4a4a4a] max-w-[230px]">
                        <span className="block truncate font-medium" title={categoryPath}>
                          {categoryPath}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-black cursor-pointer"
                            title="Edit product"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateProduct(p.id)}
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-black cursor-pointer"
                            title="Duplicate product"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await confirm({
                                title: `Delete Product "${p.name}"?`,
                                description: `This permanently deletes [${p.itemCode || p.sku}] ${p.name} from the catalog and removes its uploaded Cloudinary image if present.`,
                                confirmLabel: "Delete Product",
                                variant: "danger",
                              });
                              if (res.confirmed) deleteProduct(p.id);
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Shopify-Style Full Product & Design Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setEditorOpen(false)}
        >
          <div
            className="animate-fade-scale my-auto w-full max-w-5xl overflow-hidden rounded-2xl bg-[#f1f2f4] shadow-2xl border border-[#d4d4d4] max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#dcdcdc] bg-white px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#1a1a1a]">
                  {editingId ? "Edit Product & Storefront Card" : "Create New Product"}
                </h2>
                <p className="text-xs text-[#616161]">
                  Changes sync instantly to Home, Shop, Search &amp; Offers pages.
                </p>
              </div>
              <button
                onClick={() => setEditorOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left: Core Fields */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-[#303030]">Product Title *</label>
                    <input
                      required
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. AKRA 100W Solar Flood Light"
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-sm focus:border-[#1a1a1a] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#d4181f]">Item Code *</label>
                      <input
                        required
                        type="text"
                        value={form.itemCode}
                        onChange={(e) => setForm({ ...form, itemCode: e.target.value })}
                        placeholder="e.g. 01209"
                        className="mt-1 w-full rounded-lg border border-red-300 bg-red-50/30 px-3 py-2 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#303030]">SKU *</label>
                      <input
                        required
                        type="text"
                        value={form.sku}
                        onChange={(e) => setForm({ ...form, sku: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#303030]">Brand</label>
                      <input
                        type="text"
                        list="hh-brand-presets"
                        value={form.brand}
                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                      />
                      <datalist id="hh-brand-presets">
                        {(productSettings?.brandPresets || []).map((b) => (
                          <option key={b} value={b} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  {/* Hierarchical Category Picker */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#303030]">
                        Category (Parent › Child › Sub-Child)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setEditorOpen(false);
                          setActiveTab("categories");
                        }}
                        className="text-[11px] font-bold text-[#005bd3] hover:underline cursor-pointer"
                      >
                        Manage Categories →
                      </button>
                    </div>
                    <select
                      value={form.categorySlug}
                      onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs font-medium"
                    >
                      {flatCategories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.indentLabel}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Path:{" "}
                      <span className="font-semibold text-slate-700">
                        {getCategoryPathLabel(categories, form.categorySlug)}
                      </span>
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#303030]">Short Highlight</label>
                    <input
                      type="text"
                      value={form.shortDescription}
                      onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                      placeholder="One-line summary shown on product card..."
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#303030]">Full Description</label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {/* Pricing & Inventory */}
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                      Pricing, Inventory &amp; Merchandising
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditorOpen(false);
                        setActiveTab("settings");
                      }}
                      className="text-[11px] font-bold text-[#005bd3] hover:underline cursor-pointer"
                    >
                      Customize Badges &amp; Presets →
                    </button>
                  </div>

                  {/* Price on Request Mode Toggle */}
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-extrabold text-amber-950">
                        Price on Request (Hide Fixed Price on Storefront)
                      </div>
                      <p className="text-[11px] text-amber-900/85">
                        Enable when the exact price isn&apos;t published yet — customers submit a
                        Request to Buy, and staff enter unit prices by hand in POS Billing after
                        contacting them via WhatsApp or call.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={form.priceOnRequest}
                      onChange={(e) => setForm({ ...form, priceOnRequest: e.target.checked })}
                      className="h-5 w-5 accent-[#d4181f] shrink-0 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#303030]">
                        {form.priceOnRequest ? "Reference Price (LKR, Internal)" : "Price (LKR) *"}
                      </label>
                      <input
                        required={!form.priceOnRequest}
                        type="number"
                        min={0}
                        value={form.priceLKR}
                        onChange={(e) => setForm({ ...form, priceLKR: Number(e.target.value) })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#303030]">
                        Compare-At Price (LKR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.compareAtLKR}
                        onChange={(e) =>
                          setForm({ ...form, compareAtLKR: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#303030]">Stock Quantity</label>
                      <input
                        type="number"
                        min={0}
                        value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#303030]">Design Badge</label>
                      <select
                        value={form.badge}
                        onChange={(e) => setForm({ ...form, badge: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs font-semibold"
                      >
                        <option value="">No Badge</option>
                        {modalBadgeOptions.map((label) => (
                          <option key={label} value={label}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#303030]">Status</label>
                      <select
                        value={form.status}
                        onChange={(e) =>
                          setForm({ ...form, status: e.target.value as ProductStatus })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                      >
                        <option value="active">Active (Published)</option>
                        <option value="draft">Draft (Hidden)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#303030]">Warranty Label</label>
                      <input
                        type="text"
                        list="hh-warranty-presets"
                        value={form.warranty}
                        onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                      />
                      <datalist id="hh-warranty-presets">
                        {(productSettings?.warrantyPresets || []).map((w) => (
                          <option key={w} value={w} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                        className="h-4 w-4 accent-[#1a1a1a]"
                      />
                      <span>Feature on Home Page</span>
                    </label>
                    <Link
                      href="/admin/offers"
                      onClick={() => setEditorOpen(false)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:underline"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Manage Special Offers in Offer Campaigns</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#303030]">
                      Technical Specs (one per line as &ldquo;Label: Value&rdquo;)
                    </label>
                    <textarea
                      rows={3}
                      value={form.specsText}
                      onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Right: Media Picker + Live Card Preview */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                      Product Media
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowGalleryPicker((v) => !v)}
                      className="text-xs font-bold text-[#005bd3] hover:underline cursor-pointer"
                    >
                      {showGalleryPicker ? "Hide Library" : "Choose from Store Library"}
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="https://res.cloudinary.com/..."
                      className="flex-1 rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs font-mono"
                    />
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-[#fafafa] hover:bg-slate-100 px-3 py-2 text-xs font-bold cursor-pointer shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingImg ? "Optimizing..." : "Upload WebP"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingImg}
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {showGalleryPicker && (
                    <div className="grid grid-cols-4 gap-2 max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2">
                      {ADMIN_IMAGE_LIBRARY.map((img) => (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() => {
                            setForm({ ...form, imageUrl: img.url });
                            setShowGalleryPicker(false);
                          }}
                          className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-white p-1 cursor-pointer ${
                            form.imageUrl === img.url ? "border-[#d4181f]" : "border-slate-200"
                          }`}
                          title={img.label}
                        >
                          <img
                            src={img.url}
                            alt={img.label}
                            className="h-full w-full object-contain"
                          />
                          {form.imageUrl === img.url && (
                            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d4181f] text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live Storefront Product Card Design Preview */}
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                    Live Storefront Card Preview
                  </div>
                  <div className="mx-auto max-w-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="relative aspect-[4/3] bg-slate-50 border-b border-slate-100">
                      <img
                        src={form.imageUrl || DEFAULT_IMG}
                        alt="Preview"
                        className="h-full w-full object-contain p-3"
                      />
                      {form.badge && (
                        <span
                          className={`absolute left-2.5 top-2.5 rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase shadow-xs ${resolveBadgeClass(
                            form.badge,
                            productSettings?.badges
                          )}`}
                        >
                          {form.badge}
                        </span>
                      )}
                      {previewDiscount > 0 && (
                        <span className="absolute right-2.5 top-2.5 rounded-lg bg-[#d4181f] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                          -{previewDiscount}%
                        </span>
                      )}
                    </div>
                    <div className="p-3.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold uppercase text-[#d4181f]">
                          {form.brand || "Hands Holding"}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-slate-600 font-semibold">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> 4.9
                        </span>
                      </div>
                      <div className="mt-1 font-display text-sm font-bold text-[#0d1117] line-clamp-2">
                        {form.name || "Your Product Title"}
                      </div>
                      <div className="mt-2 flex items-baseline gap-2">
                        {form.priceOnRequest ? (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-900">
                            Price on Request
                          </span>
                        ) : (
                          <>
                            <span className="font-mono text-base font-extrabold text-[#0d1117]">
                              {formatLKR(Number(form.priceLKR) || 0)}
                            </span>
                            {Number(form.compareAtLKR) > Number(form.priceLKR) && (
                              <span className="font-mono text-[11px] text-slate-400 line-through">
                                {formatLKR(Number(form.compareAtLKR))}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save Footer */}
                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="rounded-xl border border-[#d4d4d4] bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition cursor-pointer"
                  >
                    {editingId ? "Save Changes Live" : "Publish Product Live"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-xs text-slate-500">Loading Products &amp; Catalog...</div>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
