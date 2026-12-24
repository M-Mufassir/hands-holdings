"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Save,
  Plus,
  Trash2,
  Gift,
  Tag,
  Eye,
  Power,
  ExternalLink,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ChristmasOfferCard } from "@/components/storefront/ChristmasOfferPopup";
import { ChristmasPopupConfig, OfferDeal } from "@/lib/types";
import { formatLKR } from "@/lib/utils";

export default function AdminOffersPage() {
  const {
    hydrated,
    christmasPopup,
    updateChristmasPopup,
    offers,
    addOffer,
    updateOffer,
    deleteOffer,
    siteContent,
    setChristmasModalOpen,
  } = useStore();

  const [popupDraft, setPopupDraft] = useState<ChristmasPopupConfig>(christmasPopup);
  const [perksText, setPerksText] = useState(christmasPopup.featuredPerks.join("\n"));

  useEffect(() => {
    if (hydrated) {
      setPopupDraft(christmasPopup);
      setPerksText(christmasPopup.featuredPerks.join("\n"));
    }
  }, [hydrated, christmasPopup]);

  const [newOffer, setNewOffer] = useState({
    title: "",
    subtitle: "",
    code: "",
    discountType: "percentage" as OfferDeal["discountType"],
    discountValue: 10,
    minOrderLKR: 3000,
    badge: "LIMITED DEAL",
    validUntil: "Jan 31, 2027",
    accentColor: "crimson" as OfferDeal["accentColor"],
  });

  const handleSavePopup = (e: React.FormEvent) => {
    e.preventDefault();
    const perks = perksText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    updateChristmasPopup({
      ...popupDraft,
      promoCode: popupDraft.promoCode.trim().toUpperCase(),
      featuredPerks: perks,
    });
  };

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOffer.title.trim() || !newOffer.code.trim()) return;
    addOffer({
      ...newOffer,
      code: newOffer.code.trim().toUpperCase(),
      active: true,
    });
    setNewOffer({
      title: "",
      subtitle: "",
      code: "",
      discountType: "percentage",
      discountValue: 10,
      minOrderLKR: 3000,
      badge: "LIMITED DEAL",
      validUntil: "Jan 31, 2027",
      accentColor: "crimson",
    });
  };

  const livePreviewConfig: ChristmasPopupConfig = {
    ...popupDraft,
    featuredPerks: perksText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Christmas Popup Studio &amp; Discounts
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Design your seasonal Christmas popup banner with live preview and manage active
            checkout voucher codes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/offers"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View Offers Page</span>
          </Link>
        </div>
      </div>

      {/* SECTION 1: CHRISTMAS POPUP STUDIO */}
      <div className="rounded-2xl border border-[#e3e3e3] bg-white p-5 sm:p-6 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ebebeb] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950 text-[#f8df9b]">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-[#1a1a1a]">
                Christmas Offer Popup Banner
              </h2>
              <p className="text-xs text-[#616161]">
                Automatically greets storefront shoppers once per session &amp; accessible via the
                header gift button.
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
            <span>{popupDraft.enabled ? "Popup LIVE on Storefront" : "Popup Paused"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
          {/* Form Controls */}
          <form onSubmit={handleSavePopup} className="xl:col-span-5 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#303030]">Visual Theme</label>
                <select
                  value={popupDraft.theme}
                  onChange={(e) =>
                    setPopupDraft({
                      ...popupDraft,
                      theme: e.target.value as ChristmasPopupConfig["theme"],
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs font-semibold"
                >
                  <option value="emerald_gold">Emerald Forest &amp; Gold</option>
                  <option value="crimson_festive">Royal Crimson Holiday</option>
                  <option value="midnight_luxury">Midnight Navy &amp; Gold</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Top Badge</label>
                <input
                  type="text"
                  value={popupDraft.badgeText}
                  onChange={(e) => setPopupDraft({ ...popupDraft, badgeText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#303030]">Main Title</label>
                <input
                  type="text"
                  value={popupDraft.title}
                  onChange={(e) => setPopupDraft({ ...popupDraft, title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Discount Callout</label>
                <input
                  type="text"
                  value={popupDraft.highlightText}
                  onChange={(e) => setPopupDraft({ ...popupDraft, highlightText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-[#303030]">Voucher Code</label>
                <input
                  type="text"
                  value={popupDraft.promoCode}
                  onChange={(e) => setPopupDraft({ ...popupDraft, promoCode: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs uppercase font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Extra % Off</label>
                <input
                  type="number"
                  min={1}
                  max={75}
                  value={popupDraft.discountPercent}
                  onChange={(e) =>
                    setPopupDraft({ ...popupDraft, discountPercent: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">CTA Button</label>
                <input
                  type="text"
                  value={popupDraft.ctaText}
                  onChange={(e) => setPopupDraft({ ...popupDraft, ctaText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#303030]">Subtitle Message</label>
              <textarea
                rows={2}
                value={popupDraft.subtitle}
                onChange={(e) => setPopupDraft({ ...popupDraft, subtitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#303030]">
                Holiday Perks (one bullet per line)
              </label>
              <textarea
                rows={3}
                value={perksText}
                onChange={(e) => setPerksText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#303030]">Countdown End Timestamp</label>
              <input
                type="text"
                value={popupDraft.endDate}
                onChange={(e) => setPopupDraft({ ...popupDraft, endDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-3 text-xs font-bold text-white transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Save &amp; Publish Popup</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  updateChristmasPopup(livePreviewConfig);
                  setChristmasModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4d4d4] bg-white hover:bg-slate-50 px-4 py-3 text-xs font-bold text-[#1a1a1a] cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>Launch Modal</span>
              </button>
            </div>
          </form>

          {/* Live Real-Time Interactive Preview */}
          <div className="xl:col-span-7">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#616161]">
              <Sparkles className="h-3.5 w-3.5 text-[#d4181f]" />
              <span>Real-Time Storefront Popup Preview</span>
            </div>
            <div className="rounded-2xl bg-[#11151c] p-4 sm:p-6 flex justify-center border border-slate-800">
              <ChristmasOfferCard
                config={livePreviewConfig}
                whatsappNumber={siteContent.whatsappNumber}
                isPreview={true}
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: COUPONS & DISCOUNTS MANAGER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
          <div className="border-b border-[#ebebeb] px-5 py-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#1a1a1a]">
              Active Discount Codes ({offers.length})
            </h2>
            <span className="text-xs text-[#616161]">Works live in Cart &amp; Checkout</span>
          </div>
          <div className="divide-y divide-[#f1f2f4]">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-[#fafafa]"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#1a1a1a] px-2.5 py-0.5 font-mono text-xs font-bold text-[#f8df9b]">
                      <Tag className="h-3 w-3" />
                      {offer.code}
                    </span>
                    <span className="text-xs font-bold text-[#1a1a1a]">{offer.title}</span>
                  </div>
                  <p className="text-xs text-[#616161]">{offer.subtitle}</p>
                  <div className="text-[11px] font-mono text-slate-400">
                    {offer.discountType === "percentage"
                      ? `${offer.discountValue}% OFF`
                      : offer.discountType === "fixed"
                      ? `${formatLKR(offer.discountValue)} OFF`
                      : "FREE DELIVERY"}{" "}
                    • Min {formatLKR(offer.minOrderLKR)} • Until {offer.validUntil}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateOffer(offer.id, { active: !offer.active })}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase cursor-pointer ${
                      offer.active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {offer.active ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteOffer(offer.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Create New Voucher */}
        <form
          onSubmit={handleAddOffer}
          className="lg:col-span-5 rounded-2xl border border-[#e3e3e3] bg-white p-5 space-y-3.5 h-fit shadow-2xs"
        >
          <h2 className="font-display text-base font-bold text-[#1a1a1a] flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#d4181f]" />
            <span>Create Discount Code</span>
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#303030]">Code *</label>
              <input
                required
                type="text"
                value={newOffer.code}
                onChange={(e) => setNewOffer({ ...newOffer, code: e.target.value })}
                placeholder="NEWYEAR20"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs uppercase font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Badge</label>
              <input
                type="text"
                value={newOffer.badge}
                onChange={(e) => setNewOffer({ ...newOffer, badge: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#303030]">Offer Title *</label>
            <input
              required
              type="text"
              value={newOffer.title}
              onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
              placeholder="e.g. New Year Robotics Flash Deal"
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#303030]">Subtitle</label>
            <input
              type="text"
              value={newOffer.subtitle}
              onChange={(e) => setNewOffer({ ...newOffer, subtitle: e.target.value })}
              placeholder="Short details for customers..."
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs font-bold text-[#303030]">Type</label>
              <select
                value={newOffer.discountType}
                onChange={(e) =>
                  setNewOffer({
                    ...newOffer,
                    discountType: e.target.value as OfferDeal["discountType"],
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2 py-2 text-xs"
              >
                <option value="percentage">% Off</option>
                <option value="fixed">Fixed LKR</option>
                <option value="free_delivery">Free Shipping</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Value</label>
              <input
                type="number"
                min={0}
                value={newOffer.discountValue}
                onChange={(e) =>
                  setNewOffer({ ...newOffer, discountValue: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Min LKR</label>
              <input
                type="number"
                min={0}
                value={newOffer.minOrderLKR}
                onChange={(e) =>
                  setNewOffer({ ...newOffer, minOrderLKR: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#303030]">Valid Until</label>
              <input
                type="text"
                value={newOffer.validUntil}
                onChange={(e) => setNewOffer({ ...newOffer, validUntil: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Card Accent</label>
              <select
                value={newOffer.accentColor}
                onChange={(e) =>
                  setNewOffer({
                    ...newOffer,
                    accentColor: e.target.value as OfferDeal["accentColor"],
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
              >
                <option value="emerald">Emerald Festive</option>
                <option value="crimson">Brand Crimson</option>
                <option value="obsidian">Obsidian Dark</option>
                <option value="amber">Warm Gold</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] py-3 text-xs font-bold text-white transition cursor-pointer"
          >
            Publish Discount Code
          </button>
        </form>
      </div>
    </div>
  );
}
