"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  Plus,
  Trash2,
  Tag,
  ShieldCheck,
  Sliders,
  Sparkles,
  Check,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  BadgeColorTone,
  ProductBadgeOption,
  ProductSettingsConfig,
  ProductStatus,
} from "@/lib/types";
import { BADGE_TONE_CLASSES } from "@/lib/category-tree";

const TONE_OPTIONS: { value: BadgeColorTone; label: string; dot: string }[] = [
  { value: "crimson", label: "Crimson Red", dot: "bg-[#d4181f]" },
  { value: "obsidian", label: "Obsidian Dark", dot: "bg-[#0a0e16]" },
  { value: "amber", label: "Amber Gold", dot: "bg-amber-500" },
  { value: "indigo", label: "Indigo Blue", dot: "bg-indigo-600" },
  { value: "emerald", label: "Emerald Green", dot: "bg-emerald-600" },
  { value: "violet", label: "Violet Purple", dot: "bg-violet-600" },
];

export function ProductSettingsPanel() {
  const { hydrated, siteContent, updateProductSettings } = useStore();
  const [draft, setDraft] = useState<ProductSettingsConfig>(siteContent.productSettings);
  const [saving, setSaving] = useState(false);

  // Quick-add forms
  const [newBadgeLabel, setNewBadgeLabel] = useState("");
  const [newBadgeTone, setNewBadgeTone] = useState<BadgeColorTone>("amber");
  const [newWarranty, setNewWarranty] = useState("");
  const [newBrand, setNewBrand] = useState("");

  useEffect(() => {
    if (hydrated && siteContent.productSettings) {
      setDraft(siteContent.productSettings);
    }
  }, [hydrated, siteContent.productSettings]);

  const handleAddBadge = () => {
    const label = newBadgeLabel.trim();
    if (!label) return;
    if (draft.badges.some((b) => b.label.toLowerCase() === label.toLowerCase())) return;
    const item: ProductBadgeOption = {
      id: `bdg-${Date.now()}`,
      label,
      tone: newBadgeTone,
      active: true,
    };
    setDraft((prev) => ({ ...prev, badges: [...prev.badges, item] }));
    setNewBadgeLabel("");
  };

  const handleUpdateBadge = (id: string, patch: Partial<ProductBadgeOption>) => {
    setDraft((prev) => ({
      ...prev,
      badges: prev.badges.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const handleRemoveBadge = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      badges: prev.badges.filter((b) => b.id !== id),
    }));
  };

  const handleAddWarranty = () => {
    const val = newWarranty.trim();
    if (!val || draft.warrantyPresets.includes(val)) return;
    setDraft((prev) => ({ ...prev, warrantyPresets: [...prev.warrantyPresets, val] }));
    setNewWarranty("");
  };

  const handleRemoveWarranty = (val: string) => {
    setDraft((prev) => ({
      ...prev,
      warrantyPresets: prev.warrantyPresets.filter((w) => w !== val),
    }));
  };

  const handleAddBrand = () => {
    const val = newBrand.trim();
    if (!val || draft.brandPresets.some((b) => b.toLowerCase() === val.toLowerCase())) return;
    setDraft((prev) => ({ ...prev, brandPresets: [...prev.brandPresets, val] }));
    setNewBrand("");
  };

  const handleRemoveBrand = (val: string) => {
    setDraft((prev) => ({
      ...prev,
      brandPresets: prev.brandPresets.filter((b) => b !== val),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProductSettings(draft);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-4xl">
      {/* 1. Design Badges Control */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebebeb] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#d4181f]" />
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#1a1a1a]">
                Product Design Badges
              </h2>
              <p className="text-[11px] text-[#616161]">
                Control which badges appear in the Product Editor dropdown &amp; how they render on
                storefront product cards (e.g. For Orders, On Request, New Arrival, Best Seller).
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {draft.badges.map((badge) => (
            <div
              key={badge.id}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5"
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <input
                  type="checkbox"
                  checked={badge.active}
                  onChange={(e) => handleUpdateBadge(badge.id, { active: e.target.checked })}
                  className="h-4 w-4 accent-[#d4181f] cursor-pointer shrink-0"
                  title="Show in product dropdown"
                />
                <input
                  type="text"
                  value={badge.label}
                  onChange={(e) => handleUpdateBadge(badge.id, { label: e.target.value })}
                  className="flex-1 rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 text-xs font-bold"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={badge.tone}
                  onChange={(e) =>
                    handleUpdateBadge(badge.id, { tone: e.target.value as BadgeColorTone })
                  }
                  className="rounded-lg border border-[#d4d4d4] bg-white px-2 py-1.5 text-[11px] font-semibold"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>

                {/* Live Badge Preview */}
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-xs min-w-[96px] justify-center ${
                    BADGE_TONE_CLASSES[badge.tone]
                  } ${!badge.active ? "opacity-40" : ""}`}
                >
                  {badge.label || "Badge"}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemoveBadge(badge.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  title="Delete badge"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Custom Badge Row */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={newBadgeLabel}
            onChange={(e) => setNewBadgeLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddBadge();
              }
            }}
            placeholder="New badge label (e.g. Pre-Order, Limited Stock, Bulk Deal)..."
            className="flex-1 rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
          />
          <select
            value={newBadgeTone}
            onChange={(e) => setNewBadgeTone(e.target.value as BadgeColorTone)}
            className="rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs font-semibold"
          >
            {TONE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddBadge}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#303030] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Badge</span>
          </button>
        </div>
      </div>

      {/* 2. Warranty Presets & Default Warranty */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-[#ebebeb] pb-3">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <div>
            <h2 className="font-display text-sm font-extrabold text-[#1a1a1a]">
              Warranty Presets &amp; Default Warranty
            </h2>
            <p className="text-[11px] text-[#616161]">
              Quick-pick warranty options shown when creating or editing products.
            </p>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-[#303030]">
            Default Warranty for New Products
          </label>
          <select
            value={draft.defaultWarranty}
            onChange={(e) => setDraft({ ...draft, defaultWarranty: e.target.value })}
            className="mt-1 w-full sm:w-96 rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-semibold"
          >
            {draft.warrantyPresets.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {draft.warrantyPresets.map((w) => (
            <span
              key={w}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <span>{w}</span>
              <button
                type="button"
                onClick={() => handleRemoveWarranty(w)}
                className="text-slate-400 hover:text-red-600 cursor-pointer"
                title="Remove preset"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newWarranty}
            onChange={(e) => setNewWarranty(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddWarranty();
              }
            }}
            placeholder="Add warranty preset (e.g. 3 Months Service Warranty)..."
            className="flex-1 rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={handleAddWarranty}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* 3. Inventory Defaults & Brand Suggestions */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-[#ebebeb] pb-3">
          <Sliders className="h-4 w-4 text-[#d4181f]" />
          <div>
            <h2 className="font-display text-sm font-extrabold text-[#1a1a1a]">
              Catalog Defaults, Stock Alerts &amp; Brand Presets
            </h2>
            <p className="text-[11px] text-[#616161]">
              Configure default values applied whenever you click &ldquo;Add Product&rdquo;.
            </p>
          </div>
        </div>

        {/* Default Price on Request Toggle */}
        <label className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-3 cursor-pointer">
          <div>
            <div className="text-xs font-extrabold text-amber-950">
              Default New Products to &ldquo;Price on Request&rdquo;
            </div>
            <p className="text-[11px] text-amber-900/80">
              When enabled, newly added items automatically start as Price on Request until your
              team confirms and publishes fixed LKR pricing.
            </p>
          </div>
          <input
            type="checkbox"
            checked={draft.defaultPriceOnRequest ?? true}
            onChange={(e) =>
              setDraft({ ...draft, defaultPriceOnRequest: e.target.checked })
            }
            className="h-5 w-5 accent-[#d4181f] shrink-0"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="text-xs font-bold text-[#303030]">Default SKU Prefix</label>
            <input
              type="text"
              value={draft.defaultSkuPrefix}
              onChange={(e) => setDraft({ ...draft, defaultSkuPrefix: e.target.value })}
              placeholder="HH-"
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold uppercase"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#303030]">Default Starting Stock</label>
            <input
              type="number"
              min={0}
              value={draft.defaultStock}
              onChange={(e) => setDraft({ ...draft, defaultStock: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#303030]">Low-Stock Alert Threshold</label>
            <input
              type="number"
              min={0}
              value={draft.lowStockThreshold}
              onChange={(e) =>
                setDraft({ ...draft, lowStockThreshold: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#303030]">Default New Status</label>
            <select
              value={draft.defaultStatus}
              onChange={(e) =>
                setDraft({ ...draft, defaultStatus: e.target.value as ProductStatus })
              }
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs font-semibold"
            >
              <option value="active">Active (Published)</option>
              <option value="draft">Draft (Hidden)</option>
            </select>
          </div>
        </div>

        {/* Brand Presets */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#303030]">
            <Tag className="h-3.5 w-3.5 text-slate-500" />
            <span>Quick-Suggest Brand Names</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {draft.brandPresets.map((brand) => (
              <span
                key={brand}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                <span>{brand}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveBrand(brand)}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddBrand();
                }
              }}
              placeholder="Add brand suggestion (e.g. Raspberry Pi, STMicro)..."
              className="flex-1 rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={handleAddBrand}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* Save Action */}
      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] disabled:opacity-60 px-6 py-3 text-xs font-bold text-white shadow-sm transition cursor-pointer"
        >
          {saving ? <Check className="h-4 w-4 animate-pulse" /> : <Save className="h-4 w-4" />}
          <span>{saving ? "Saving Settings..." : "Save Product Settings Live"}</span>
        </button>
      </div>
    </form>
  );
}
