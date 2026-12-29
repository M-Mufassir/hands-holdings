"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { Product, ProductStatus } from "@/lib/types";
import { ADMIN_IMAGE_LIBRARY } from "@/lib/seed-data";
import { formatLKR, getDiscountPercent } from "@/lib/utils";

const EMPTY_FORM = {
  itemCode: "",
  name: "",
  sku: "",
  categorySlug: "arduino-boards",
  brand: "Hands Holding",
  priceLKR: 2500,
  compareAtLKR: 0,
  stock: 20,
  status: "active" as ProductStatus,
  badge: "New Arrival",
  featured: true,
  christmasDeal: false,
  warranty: "1 Year Official Warranty",
  shortDescription: "",
  description: "",
  imageUrl: "/images/products/lighting/akra-led-bulbs-pack.webp",
  specsText: "Warranty: 1 Year\nAvailability: Negombo Showroom & Island Delivery",
};

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const confirm = useConfirm();
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    uploadMedia,
  } = useStore();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      openCreateModal();
    }
  }, [searchParams]);

  const openCreateModal = () => {
    const codeNum = `0${Math.floor(1800 + Math.random() * 8000)}`;
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      itemCode: codeNum,
      sku: `HH-${codeNum}`,
    });
    setEditorOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setForm({
      itemCode: product.itemCode || "",
      name: product.name,
      sku: product.sku,
      categorySlug: product.categorySlug,
      brand: product.brand,
      priceLKR: product.priceLKR,
      compareAtLKR: product.compareAtLKR || 0,
      stock: product.stock,
      status: product.status,
      badge: product.badge || "",
      featured: product.featured,
      christmasDeal: product.christmasDeal,
      warranty: product.warranty,
      shortDescription: product.shortDescription,
      description: product.description,
      imageUrl: product.images[0] || "/images/products/lighting/akra-led-bulbs-pack.webp",
      specsText: product.specs.map((s) => `${s.label}: ${s.value}`).join("\n"),
    });
    setEditorOpen(true);
  };

  const [uploadingImg, setUploadingImg] = useState(false);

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

    const payload = {
      itemCode: form.itemCode.trim(),
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      categorySlug: form.categorySlug,
      brand: form.brand.trim() || "Hands Holding",
      priceLKR: Number(form.priceLKR) || 0,
      compareAtLKR: Number(form.compareAtLKR) > Number(form.priceLKR) ? Number(form.compareAtLKR) : undefined,
      stock: Math.max(0, Number(form.stock) || 0),
      status: form.status,
      availability:
        Number(form.stock) === 0
          ? ("pre_order" as const)
          : Number(form.stock) <= 5
          ? ("low_stock" as const)
          : ("in_stock" as const),
      badge: form.badge,
      featured: form.featured,
      christmasDeal: form.christmasDeal,
      warranty: form.warranty.trim() || "Genuine Hands Holding Warranty",
      shortDescription: form.shortDescription.trim() || form.name.trim(),
      description: form.description.trim() || form.shortDescription.trim() || form.name.trim(),
      images: [form.imageUrl.trim() || "/images/products/lighting/akra-led-bulbs-pack.webp"],
      specs,
      rating: 4.8,
      reviewCount: 14,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setEditorOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "all" && p.categorySlug !== catFilter) return false;
      if (statusFilter === "christmas" && !p.christmasDeal) return false;
      else if (statusFilter !== "all" && statusFilter !== "christmas" && p.status !== statusFilter)
        return false;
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
  }, [products, search, catFilter, statusFilter]);

  const previewDiscount = getDiscountPercent(Number(form.priceLKR), Number(form.compareAtLKR));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Products &amp; Catalog Design
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Add new products, customize pricing, badges, imagery, and stock — live on the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#303030] px-4 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Product Table Card */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-[#ebebeb] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { k: "all", l: `All (${products.length})` },
              { k: "active", l: "Active" },
              { k: "draft", l: "Draft" },
              { k: "christmas", l: "Special Offers" },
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
              className="rounded-lg border border-[#d4d4d4] bg-[#fafafa] px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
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

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                <th className="py-3 px-4">Item Code</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Inventory</th>
                <th className="py-3 px-4">Price (LKR)</th>
                <th className="py-3 px-4">Special Offer</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f2f4] text-xs">
              {filtered.map((p) => {
                const cat = categories.find((c) => c.slug === p.categorySlug);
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
                          <div className="font-bold text-[#1a1a1a] line-clamp-1">{p.name}</div>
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
                            p.stock <= 5 ? "text-[#d4181f]" : "text-[#1a1a1a]"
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
                      <div className="font-mono font-bold text-[#1a1a1a]">
                        {formatLKR(p.priceLKR)}
                      </div>
                      {p.compareAtLKR && p.compareAtLKR > p.priceLKR && (
                        <div className="font-mono text-[10px] text-slate-400 line-through">
                          {formatLKR(p.compareAtLKR)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(p.id, {
                            christmasDeal: !p.christmasDeal,
                            badge: !p.christmasDeal ? "Special Offer" : p.badge === "Special Offer" || p.badge === "Christmas Deal" ? "" : p.badge,
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                          p.christmasDeal
                            ? "bg-emerald-900 text-[#f8df9b]"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{p.christmasDeal ? "Deal ON" : "Off"}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-[#4a4a4a] whitespace-nowrap">
                      {cat?.name || p.categorySlug}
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

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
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
                        value={form.brand}
                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#303030]">Category</label>
                      <select
                        value={form.categorySlug}
                        onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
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
                  <div className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                    Pricing, Inventory &amp; Merchandising
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#303030]">Price (LKR) *</label>
                      <input
                        required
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
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                      >
                        <option value="">No Badge</option>
                        <option value="Special Offer">Special Offer</option>
                        <option value="New Arrival">New Arrival</option>
                        <option value="Best Seller">Best Seller</option>
                        <option value="2 Year Warranty">2 Year Warranty</option>
                        <option value="Wholesale Available">Wholesale Available</option>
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
                        value={form.warranty}
                        onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-5 pt-1">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                        className="h-4 w-4 accent-[#1a1a1a]"
                      />
                      <span>Feature on Home Page</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-emerald-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.christmasDeal}
                        onChange={(e) => setForm({ ...form, christmasDeal: e.target.checked })}
                        className="h-4 w-4 accent-[#0c3b2e]"
                      />
                      <span>Include in Special Offers Page (Requires Super Admin Approval for Admins)</span>
                    </label>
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
                      placeholder="/images/products/lighting/..."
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
                          <img src={img.url} alt={img.label} className="h-full w-full object-contain" />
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
                        src={form.imageUrl || "/images/products/lighting/akra-led-bulbs-pack.webp"}
                        alt="Preview"
                        className="h-full w-full object-contain p-3"
                      />
                      {form.badge && (
                        <span
                          className={`absolute left-2.5 top-2.5 rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase text-white ${
                            form.badge.toLowerCase().includes("christmas")
                              ? "bg-emerald-900"
                              : "bg-[#d4181f]"
                          }`}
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
                        <span className="font-mono text-base font-extrabold text-[#0d1117]">
                          {formatLKR(Number(form.priceLKR) || 0)}
                        </span>
                        {Number(form.compareAtLKR) > Number(form.priceLKR) && (
                          <span className="font-mono text-[11px] text-slate-400 line-through">
                            {formatLKR(Number(form.compareAtLKR))}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save Footer inside column */}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="rounded-lg border border-[#d4d4d4] bg-white px-4 py-2.5 text-xs font-bold text-[#303030] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-6 py-2.5 text-xs font-bold text-white transition cursor-pointer"
                  >
                    {editingId ? "Save & Publish Changes" : "Publish Product Live"}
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
    <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading products...</div>}>
      <AdminProductsContent />
    </Suspense>
  );
}
