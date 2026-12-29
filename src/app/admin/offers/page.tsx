"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Save,
  Gift,
  Eye,
  Power,
  ExternalLink,
  Upload,
  Search,
  Check,
  Image as ImageIcon,
  Type,
  ShieldAlert,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ChristmasOfferCard } from "@/components/storefront/ChristmasOfferPopup";
import { OfferPopupConfig } from "@/lib/types";
import { ADMIN_IMAGE_LIBRARY } from "@/lib/seed-data";
import { formatLKR, getDiscountPercent } from "@/lib/utils";

export default function AdminOffersPage() {
  const {
    hydrated,
    isSuperAdmin,
    christmasPopup,
    updateChristmasPopup,
    products,
    updateOfferProduct,
    siteContent,
    setChristmasModalOpen,
    uploadMedia,
  } = useStore();

  const [popupDraft, setPopupDraft] = useState<OfferPopupConfig>(christmasPopup);
  const [showLibrary, setShowLibrary] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [filterSelectedOnly, setFilterSelectedOnly] = useState(false);
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { priceLKR: number; compareAtLKR: number }>
  >({});

  useEffect(() => {
    if (hydrated) {
      setPopupDraft(christmasPopup);
    }
  }, [hydrated, christmasPopup]);

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    const res = await uploadMedia(file, "banners");
    if (res?.url) {
      setPopupDraft((prev) => ({ ...prev, bannerImage: res.url }));
    }
    setUploadingBanner(false);
    e.target.value = "";
  };

  const handleSavePopup = (e: React.FormEvent) => {
    e.preventDefault();
    updateChristmasPopup(popupDraft);
  };

  const selectedCount = useMemo(
    () => products.filter((p) => p.christmasDeal).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (filterSelectedOnly && !p.christmasDeal) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [products, productSearch, filterSelectedOnly]);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Special Offers, Popup Banner &amp; Featured Deals
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Manage general storewide offers, promotional popup banners, and handpicked featured
            offer products for the storefront /offers page.
          </p>
        </div>
        <Link
          href="/offers"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a] self-start"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>View Live Offers Page</span>
        </Link>
      </div>

      {/* Role Approval Notice for ADMIN users */}
      {!isSuperAdmin && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Approval Required (Admin Role):</strong> Changes you save to the Offer Banner,
              Popup, or Special Offer product deals are submitted to the{" "}
              <strong>Super Admin Approvals Queue</strong> before going live.
            </span>
          </div>
          <Link
            href="/admin/approvals"
            className="shrink-0 rounded-lg bg-amber-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-950"
          >
            View Approvals →
          </Link>
        </div>
      )}

      {/* SECTION 1: GENERAL OFFER BANNER & POPUP STUDIO */}
      <div className="rounded-2xl border border-[#e3e3e3] bg-white p-5 sm:p-6 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ebebeb] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0d1117] text-[#f8df9b]">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-[#1a1a1a]">
                General Promotional Offer Banner &amp; Popup
              </h2>
              <p className="text-xs text-[#616161]">
                Controls both the storefront entry Offer Popup and the hero banner on /offers.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !popupDraft.enabled;
              setPopupDraft({ ...popupDraft, enabled: next });
              updateChristmasPopup({ enabled: next });
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer self-start ${
              popupDraft.enabled
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300"
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>{popupDraft.enabled ? "Popup Active" : "Popup Paused"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
          <form onSubmit={handleSavePopup} className="xl:col-span-5 space-y-4">
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1a1a1a] flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4 text-[#d4181f]" />
                  <span>Upload Promotional Offer Banner</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowLibrary((v) => !v)}
                  className="text-xs font-bold text-[#005bd3] hover:underline cursor-pointer"
                >
                  {showLibrary ? "Hide Store Library" : "Pick from Library"}
                </button>
              </div>

              <label className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#303030] px-4 py-2.5 text-xs font-bold text-white cursor-pointer transition">
                <Upload className="h-4 w-4" />
                <span>
                  {uploadingBanner
                    ? "Compressing to WebP & Uploading..."
                    : "Upload Banner Image (Auto-Optimized WebP)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingBanner}
                  onChange={handleBannerUpload}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={popupDraft.bannerImage}
                onChange={(e) => setPopupDraft({ ...popupDraft, bannerImage: e.target.value })}
                placeholder="Or paste banner image URL..."
                className="w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 font-mono text-[11px]"
              />

              {showLibrary && (
                <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2">
                  {ADMIN_IMAGE_LIBRARY.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => {
                        setPopupDraft({ ...popupDraft, bannerImage: img.url });
                        setShowLibrary(false);
                      }}
                      className={`relative aspect-video overflow-hidden rounded-md border-2 bg-slate-900 cursor-pointer ${
                        popupDraft.bannerImage === img.url
                          ? "border-[#d4181f]"
                          : "border-slate-200"
                      }`}
                      title={img.label}
                    >
                      <img src={img.url} alt={img.label} className="h-full w-full object-cover" />
                      {popupDraft.bannerImage === img.url && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d4181f] text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#e3e3e3] bg-[#fafafa] p-3.5 space-y-2">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="flex items-center gap-2 text-xs font-bold text-[#1a1a1a]">
                  <Type className="h-4 w-4 text-[#d4181f]" />
                  <span>Show Heading &amp; Text Overlay on Banner</span>
                </span>
                <input
                  type="checkbox"
                  checked={popupDraft.showOverlayText}
                  onChange={(e) =>
                    setPopupDraft({ ...popupDraft, showOverlayText: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#1a1a1a]"
                />
              </label>
              <p className="text-[11px] text-[#616161]">
                Turn <strong>OFF</strong> for a pure designed poster banner; turn <strong>ON</strong>{" "}
                for custom headline, highlight, and countdown overlay.
              </p>
            </div>

            {popupDraft.showOverlayText && (
              <div className="space-y-3 rounded-xl border border-[#e3e3e3] p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#303030]">Campaign Badge</label>
                    <input
                      type="text"
                      value={popupDraft.badgeText}
                      onChange={(e) => setPopupDraft({ ...popupDraft, badgeText: e.target.value })}
                      placeholder="e.g. SPECIAL OFFERS"
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#303030]">Discount Highlight</label>
                    <input
                      type="text"
                      value={popupDraft.highlightText}
                      onChange={(e) =>
                        setPopupDraft({ ...popupDraft, highlightText: e.target.value })
                      }
                      placeholder="e.g. UP TO 25% OFF"
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#303030]">Offer Heading</label>
                  <input
                    type="text"
                    value={popupDraft.title}
                    onChange={(e) => setPopupDraft({ ...popupDraft, title: e.target.value })}
                    placeholder="e.g. Mega Electronics & Lighting Sale"
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#303030]">Short Description</label>
                  <textarea
                    rows={2}
                    value={popupDraft.subtitle}
                    onChange={(e) => setPopupDraft({ ...popupDraft, subtitle: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#303030] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={popupDraft.showCountdown}
                      onChange={(e) =>
                        setPopupDraft({ ...popupDraft, showCountdown: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#1a1a1a]"
                    />
                    <span>Show Countdown Timer</span>
                  </label>
                  {popupDraft.showCountdown && (
                    <input
                      type="text"
                      value={popupDraft.endDate}
                      onChange={(e) => setPopupDraft({ ...popupDraft, endDate: e.target.value })}
                      className="w-44 rounded-lg border border-[#d4d4d4] px-2.5 py-1 font-mono text-[11px]"
                    />
                  )}
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#303030]">Action Button Label</label>
              <input
                type="text"
                value={popupDraft.ctaText}
                onChange={(e) => setPopupDraft({ ...popupDraft, ctaText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-3 text-xs font-bold text-white transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>
                  {isSuperAdmin ? "Save & Publish Live" : "Submit Banner for Approval"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setChristmasModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4d4d4] bg-white hover:bg-slate-50 px-4 py-3 text-xs font-bold text-[#1a1a1a] cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>Preview Popup</span>
              </button>
            </div>
          </form>

          {/* Live Preview */}
          <div className="xl:col-span-7">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#616161]">
              <Sparkles className="h-3.5 w-3.5 text-[#d4181f]" />
              <span>Real-Time Offer Banner &amp; Popup Preview</span>
            </div>
            <div className="rounded-2xl bg-[#11151c] p-4 sm:p-6 flex justify-center border border-slate-800">
              <ChristmasOfferCard
                config={popupDraft}
                whatsappNumber={siteContent.whatsappNumber}
                isPreview={true}
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: SELECT OFFER PRODUCTS */}
      <div className="rounded-2xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-[#ebebeb] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#1a1a1a]">
              Featured Offer Products ({selectedCount} Active)
            </h2>
            <p className="text-xs text-[#616161] mt-0.5">
              Select which products appear on <strong>/offers</strong> and configure their special
              offer pricing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterSelectedOnly((v) => !v)}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                filterSelectedOnly
                  ? "bg-emerald-900 text-[#f8df9b]"
                  : "border border-[#d4d4d4] bg-white text-[#303030] hover:bg-slate-50"
              }`}
            >
              {filterSelectedOnly ? `Showing Selected (${selectedCount})` : "Show Selected Only"}
            </button>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-[#d4d4d4] bg-[#fafafa] py-2 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                <th className="py-3 px-4">Offer Status</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Offer Price (LKR)</th>
                <th className="py-3 px-4">Original Price (LKR)</th>
                <th className="py-3 px-4">Savings / Apply</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f2f4] text-xs">
              {filteredProducts.map((p) => {
                const draft = priceDrafts[p.id];
                const curPrice = draft ? draft.priceLKR : p.priceLKR;
                const curCompare = draft ? draft.compareAtLKR : p.compareAtLKR || 0;
                const dirty =
                  draft !== undefined &&
                  (draft.priceLKR !== p.priceLKR ||
                    draft.compareAtLKR !== (p.compareAtLKR || 0));
                const disc = getDiscountPercent(curPrice, curCompare || undefined);

                return (
                  <tr
                    key={p.id}
                    className={`transition ${
                      p.christmasDeal ? "bg-emerald-50/40" : "hover:bg-[#fafafa]"
                    }`}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          updateOfferProduct(p.id, {
                            christmasDeal: !p.christmasDeal,
                            badge: !p.christmasDeal
                              ? "Special Offer"
                              : p.badge === "Special Offer"
                              ? ""
                              : p.badge,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                          p.christmasDeal
                            ? "bg-emerald-700 text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {p.christmasDeal ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>On Offer</span>
                          </>
                        ) : (
                          <span>{isSuperAdmin ? "Add to Offers" : "Request Offer"}</span>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[210px]">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-11 w-11 rounded-lg border border-slate-200 bg-white object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#1a1a1a] line-clamp-1">{p.name}</div>
                          <div className="font-mono text-[11px] text-[#616161]">
                            {p.sku} • {p.brand}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <input
                        type="number"
                        min={0}
                        value={curPrice}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [p.id]: {
                              priceLKR: Math.max(0, Number(e.target.value)),
                              compareAtLKR: curCompare,
                            },
                          }))
                        }
                        className="w-28 rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-[#1a1a1a]"
                      />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <input
                        type="number"
                        min={0}
                        value={curCompare}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [p.id]: {
                              priceLKR: curPrice,
                              compareAtLKR: Math.max(0, Number(e.target.value)),
                            },
                          }))
                        }
                        className="w-28 rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 font-mono text-xs text-slate-600"
                      />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {disc > 0 ? (
                          <span className="rounded-md bg-red-50 border border-red-200 px-2 py-1 font-mono text-[11px] font-bold text-[#d4181f]">
                            -{disc}% ({formatLKR(curCompare - curPrice)})
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Regular</span>
                        )}
                        {dirty && (
                          <button
                            type="button"
                            onClick={async () => {
                              await updateOfferProduct(p.id, {
                                priceLKR: curPrice,
                                compareAtLKR: curCompare > curPrice ? curCompare : undefined,
                              });
                              setPriceDrafts((prev) => {
                                const copy = { ...prev };
                                delete copy[p.id];
                                return copy;
                              });
                            }}
                            className="rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                          >
                            {isSuperAdmin ? "Save" : "Submit"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
