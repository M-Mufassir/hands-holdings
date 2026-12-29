"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Save,
  Gift,
  Eye,
  ExternalLink,
  Upload,
  Search,
  Check,
  Image as ImageIcon,
  Type,
  ShieldAlert,
  Plus,
  PauseCircle,
  PlayCircle,
  Trash2,
  Copy,
  RotateCcw,
  Edit3,
  Clock,
  Tag,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ChristmasOfferCard } from "@/components/storefront/ChristmasOfferPopup";
import { OfferCampaign, OfferCampaignStatus, OfferPopupConfig } from "@/lib/types";
import { ADMIN_IMAGE_LIBRARY } from "@/lib/seed-data";
import { formatLKR, formatShortDate, getDiscountPercent } from "@/lib/utils";

interface CampaignDraft {
  id: string | null; // null = creating new campaign
  name: string;
  status: OfferCampaignStatus;
  showOverlayText: boolean;
  badgeText: string;
  title: string;
  highlightText: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  endDate: string;
  showCountdown: boolean;
  bannerImage: string;
  productIds: string[];
}

function makeEmptyDraft(): CampaignDraft {
  const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  return {
    id: null,
    name: "",
    status: "active",
    showOverlayText: true,
    badgeText: "LIMITED-TIME SPECIAL OFFERS",
    title: "",
    highlightText: "UP TO 25% OFF",
    subtitle:
      "Exclusive Negombo showroom & online discounts on selected electronics, Arduino robotics, lighting, and cooling gear.",
    ctaText: "Explore Special Offers",
    ctaLink: "/offers",
    endDate: `${futureDate}T23:59:59`,
    showCountdown: true,
    bannerImage: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp",
    productIds: [],
  };
}

function campaignToDraft(c: OfferCampaign): CampaignDraft {
  return {
    id: c.id,
    name: c.name,
    status: c.status,
    showOverlayText: c.showOverlayText,
    badgeText: c.badgeText,
    title: c.title,
    highlightText: c.highlightText,
    subtitle: c.subtitle,
    ctaText: c.ctaText,
    ctaLink: c.ctaLink || "/offers",
    endDate: c.endDate,
    showCountdown: c.showCountdown,
    bannerImage: c.bannerImage,
    productIds: [...c.productIds],
  };
}

export default function AdminOffersPage() {
  const confirm = useConfirm();
  const {
    hydrated,
    isSuperAdmin,
    christmasPopup,
    offerCampaigns,
    activeOfferCampaign,
    lastUsedOfferCampaign,
    createOfferCampaign,
    updateOfferCampaign,
    activateOfferCampaign,
    pauseOfferCampaign,
    pauseAllOffers,
    deleteOfferCampaign,
    products,
    updateOfferProduct,
    siteContent,
    setChristmasModalOpen,
    uploadMedia,
  } = useStore();

  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<CampaignDraft>(makeEmptyDraft);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [filterSelectedOnly, setFilterSelectedOnly] = useState(false);
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { priceLKR: number; compareAtLKR: number }>
  >({});

  // Sync draft when editing an existing campaign that updates externally (e.g. after save)
  useEffect(() => {
    if (!hydrated || !editorOpen || !draft.id) return;
    const latest = offerCampaigns.find((c) => c.id === draft.id);
    if (latest) {
      setDraft(campaignToDraft(latest));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const openCreateCampaign = () => {
    setDraft(makeEmptyDraft());
    setFilterSelectedOnly(false);
    setProductSearch("");
    setShowLibrary(false);
    setEditorOpen(true);
  };

  const openEditCampaign = (c: OfferCampaign) => {
    setDraft(campaignToDraft(c));
    setFilterSelectedOnly(false);
    setProductSearch("");
    setShowLibrary(false);
    setEditorOpen(true);
  };

  const openDuplicateCampaign = (c: OfferCampaign) => {
    setDraft({
      ...campaignToDraft(c),
      id: null,
      name: `${c.name} (Copy)`,
      title: `${c.title}`,
      status: "paused",
    });
    setFilterSelectedOnly(false);
    setProductSearch("");
    setShowLibrary(false);
    setEditorOpen(true);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    const res = await uploadMedia(file, "banners");
    if (res?.url) {
      setDraft((prev) => ({ ...prev, bannerImage: res.url }));
    }
    setUploadingBanner(false);
    e.target.value = "";
  };

  const toggleProductInDraft = (productId: string) => {
    setDraft((prev) => {
      const exists = prev.productIds.includes(productId);
      return {
        ...prev,
        productIds: exists
          ? prev.productIds.filter((id) => id !== productId)
          : [...prev.productIds, productId],
      };
    });
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = (draft.title || draft.name).trim();
    if (!title) return;

    setSaving(true);
    const payload = {
      name: (draft.name || title).trim(),
      status: draft.status,
      showOverlayText: draft.showOverlayText,
      badgeText: draft.badgeText,
      title,
      highlightText: draft.highlightText,
      subtitle: draft.subtitle,
      ctaText: draft.ctaText,
      ctaLink: draft.ctaLink || "/offers",
      endDate: draft.endDate,
      showCountdown: draft.showCountdown,
      bannerImage: draft.bannerImage,
      productIds: draft.productIds,
    };

    const res = draft.id
      ? await updateOfferCampaign(draft.id, payload)
      : await createOfferCampaign(payload);

    setSaving(false);
    if (res.ok) {
      setEditorOpen(false);
    }
  };

  const handleActivate = async (c: OfferCampaign) => {
    const res = await confirm({
      title: `Activate "${c.name}" Live?`,
      description: `This publishes "${c.title}" (${c.productIds.length} offer products) across the Homepage, Entry Popup, Shop badges, and /offers page.${
        activeOfferCampaign && activeOfferCampaign.id !== c.id
          ? ` The currently live offer "${activeOfferCampaign.name}" will be paused and saved as Last Used.`
          : ""
      }`,
      confirmLabel: isSuperAdmin ? "Activate Offer Live" : "Request Activation",
      variant: "success",
    });
    if (!res.confirmed) return;
    setBusyId(c.id);
    await activateOfferCampaign(c.id);
    setBusyId(null);
  };

  const handlePauseCampaign = async (c: OfferCampaign) => {
    const res = await confirm({
      title: `Put "${c.name}" On Hold / Pause?`,
      description:
        "Pausing removes ALL active offer banners, popups, homepage deal cards, and offer badges across the entire live storefront. You can re-activate it anytime with 1 click under 'Resume Last Used'.",
      confirmLabel: isSuperAdmin ? "Pause & Hide Storefront Offers" : "Request Pause",
      variant: "warning",
    });
    if (!res.confirmed) return;
    setBusyId(c.id);
    await pauseOfferCampaign(c.id);
    setBusyId(null);
  };

  const handlePauseAll = async () => {
    const res = await confirm({
      title: "Put All Offers On Hold?",
      description:
        "This immediately pauses the active offer campaign and hides ALL offer UI across the entire storefront (Header Offers link, Announcement promo pill, Entry Popup, Homepage offers section, Shop filter & /offers page). Your campaign is preserved as Last Used.",
      confirmLabel: isSuperAdmin ? "Hold / Pause All Offers" : "Request Pause All",
      variant: "warning",
    });
    if (!res.confirmed) return;
    setBusyId("pause-all");
    await pauseAllOffers();
    setBusyId(null);
  };

  const handleDelete = async (c: OfferCampaign) => {
    const res = await confirm({
      title: `Delete Offer Campaign "${c.name}"?`,
      description: `Permanently delete "${c.title}" from the system${
        c.status === "active"
          ? " and immediately disable all live storefront offers until another campaign is activated"
          : ""
      }. Uploaded Cloudinary banner media (if unused elsewhere) will also be cleaned up.`,
      confirmLabel: isSuperAdmin ? "Delete Campaign" : "Request Deletion",
      variant: "danger",
    });
    if (!res.confirmed) return;
    setBusyId(c.id);
    await deleteOfferCampaign(c.id);
    if (draft.id === c.id) setEditorOpen(false);
    setBusyId(null);
  };

  const previewConfig: OfferPopupConfig = useMemo(
    () => ({
      enabled: draft.status === "active",
      showOverlayText: draft.showOverlayText,
      badgeText: draft.badgeText,
      title: draft.title || draft.name || "Seasonal Special Offer",
      highlightText: draft.highlightText,
      subtitle: draft.subtitle,
      ctaText: draft.ctaText || "Explore Special Offers",
      ctaLink: draft.ctaLink || "/offers",
      endDate: draft.endDate,
      showCountdown: draft.showCountdown,
      bannerImage: draft.bannerImage || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp",
    }),
    [draft]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    const selectedSet = new Set(draft.productIds);
    return products.filter((p) => {
      if (filterSelectedOnly && !selectedSet.has(p.id)) return false;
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
  }, [products, productSearch, filterSelectedOnly, draft.productIds]);

  const sortedCampaigns = useMemo(() => {
    return [...offerCampaigns].sort((a, b) => {
      if (a.status === "active" && b.status !== "active") return -1;
      if (b.status === "active" && a.status !== "active") return 1;
      const ta = new Date(a.lastUsedAt || a.updatedAt).getTime();
      const tb = new Date(b.lastUsedAt || b.updatedAt).getTime();
      return tb - ta;
    });
  }, [offerCampaigns]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Offer Campaigns Manager
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Single source of truth for all storefront offers. Create campaigns, select offer
            products, hold/pause globally, or re-activate your last used campaign in one click.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          <Link
            href="/offers"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View /offers</span>
          </Link>
          <button
            type="button"
            onClick={openCreateCampaign}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4181f] hover:bg-[#b51218] px-4 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Offer</span>
          </button>
        </div>
      </div>

      {/* Role Approval Notice for ADMIN users */}
      {!isSuperAdmin && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Approval Required (Admin Role):</strong> Creating, activating, pausing,
              editing, or deleting Offer Campaigns is queued in the{" "}
              <strong>Super Admin Approvals Queue</strong> before updating the live website.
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

      {/* GLOBAL SYSTEM-WIDE OFFER STATUS CONTROL BANNER */}
      {activeOfferCampaign && christmasPopup.enabled ? (
        <div className="rounded-2xl border-2 border-emerald-400 bg-gradient-to-r from-emerald-950 via-[#0d281f] to-[#0f172a] p-5 text-white shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-black/40">
                <img
                  src={activeOfferCampaign.bannerImage}
                  alt={activeOfferCampaign.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-950">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-950 animate-pulse" />
                    LIVE ACROSS STOREFRONT
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#f8df9b]">
                    {activeOfferCampaign.productIds.length} Selected Offer Products
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-white truncate">
                  {activeOfferCampaign.name}
                  {activeOfferCampaign.highlightText ? ` — ${activeOfferCampaign.highlightText}` : ""}
                </h2>
                <p className="text-xs text-emerald-100/80 line-clamp-1">
                  Active on Header Offers, Entry Popup, Homepage Deals, Shop Filters &amp; /offers page.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setChristmasModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview Popup</span>
              </button>
              <button
                type="button"
                onClick={() => openEditCampaign(activeOfferCampaign)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#0d1117] hover:bg-slate-100 px-4 py-2 text-xs font-bold cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Active Offer</span>
              </button>
              <button
                type="button"
                disabled={busyId === "pause-all"}
                onClick={handlePauseAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2 text-xs font-extrabold text-amber-950 shadow-sm cursor-pointer disabled:opacity-50"
              >
                <PauseCircle className="h-4 w-4" />
                <span>Pause / Hold Offers</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-white to-slate-50 p-5 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 border border-amber-200">
                <PauseCircle className="h-6 w-6" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950">
                  ALL OFFERS ON HOLD / PAUSED
                </div>
                <h2 className="mt-1 font-display text-lg font-extrabold text-[#1a1a1a]">
                  No Offers Currently Active on the Storefront
                </h2>
                <p className="text-xs text-[#616161]">
                  Entry Popup, Header Offers button, Homepage offer spotlight, Shop offers filter &amp;
                  offer badges are all cleanly hidden system-wide.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {lastUsedOfferCampaign && (
                <button
                  type="button"
                  disabled={busyId === lastUsedOfferCampaign.id}
                  onClick={() => handleActivate(lastUsedOfferCampaign)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Resume Last Used: {lastUsedOfferCampaign.name}</span>
                </button>
              )}
              <button
                type="button"
                onClick={openCreateCampaign}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>New Offer Campaign</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CAMPAIGNS LIBRARY GRID (Active, Last Used, Paused, Drafts) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#4a4a4a]">
            All Offer Campaigns ({sortedCampaigns.length})
          </h2>
          {lastUsedOfferCampaign && activeOfferCampaign && (
            <button
              type="button"
              disabled={busyId === lastUsedOfferCampaign.id}
              onClick={() => handleActivate(lastUsedOfferCampaign)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#005bd3] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Switch to Last Used ({lastUsedOfferCampaign.name})</span>
            </button>
          )}
        </div>

        {sortedCampaigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
            <Gift className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="font-display text-base font-bold text-[#1a1a1a]">
              No offer campaigns created yet
            </h3>
            <p className="text-xs text-[#616161] max-w-md mx-auto">
              Create your first offer campaign to launch seasonal deals, upload custom banners, and
              handpick discounted products.
            </p>
            <button
              type="button"
              onClick={openCreateCampaign}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create First Offer Campaign</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {sortedCampaigns.map((c) => {
              const isActive = c.status === "active";
              const isLastUsed = lastUsedOfferCampaign?.id === c.id;
              const isBusy = busyId === c.id;

              return (
                <div
                  key={c.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-2xs transition ${
                    isActive
                      ? "border-emerald-500 ring-2 ring-emerald-200"
                      : isLastUsed
                      ? "border-amber-300 ring-1 ring-amber-200/70"
                      : "border-[#e3e3e3]"
                  }`}
                >
                  {/* Thumbnail Header */}
                  <div className="relative h-36 bg-[#0d1117] overflow-hidden border-b border-slate-200">
                    <img
                      src={c.bannerImage || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp"}
                      alt={c.name}
                      className={`h-full w-full object-cover ${
                        isActive ? "opacity-90" : "opacity-65 grayscale-[30%]"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-950 shadow">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-950 animate-pulse" />
                          LIVE NOW
                        </span>
                      ) : isLastUsed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-950 shadow">
                          <RotateCcw className="h-2.5 w-2.5" />
                          LAST USED • ON HOLD
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-900/90 border border-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-200">
                          {c.status === "draft" ? "DRAFT" : "PAUSED / HOLD"}
                        </span>
                      )}
                    </div>

                    <div className="absolute right-3 top-3 rounded-md bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold text-[#f8df9b] backdrop-blur-sm">
                      {c.productIds.length} products
                    </div>

                    <div className="absolute bottom-2.5 left-3 right-3">
                      <div className="font-display text-sm font-extrabold text-white truncate">
                        {c.name}
                      </div>
                      {c.highlightText && (
                        <div className="text-[11px] font-bold text-[#f8df9b] truncate">
                          {c.highlightText}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4 space-y-3">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-[#1a1a1a] line-clamp-1">
                        {c.title}
                      </div>
                      <p className="text-[11px] text-[#616161] line-clamp-2 min-h-[30px]">
                        {c.subtitle || "Full custom banner offer without overlay subtitle."}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {c.lastUsedAt
                          ? `Last used ${formatShortDate(c.lastUsedAt)}`
                          : `Created ${formatShortDate(c.createdAt)}`}
                      </span>
                      <span className="font-mono font-semibold text-slate-600">
                        {c.showOverlayText ? "Text Overlay" : "Pure Banner"}
                      </span>
                    </div>

                    {/* Action Row */}
                    <div className="mt-auto pt-2 flex flex-wrap items-center gap-1.5">
                      {isActive ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handlePauseCampaign(c)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 px-3 py-2 text-xs font-extrabold text-amber-950 transition cursor-pointer disabled:opacity-50"
                        >
                          <PauseCircle className="h-3.5 w-3.5" />
                          <span>Pause / Hold</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleActivate(c)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-2 text-xs font-extrabold text-white transition cursor-pointer disabled:opacity-50"
                        >
                          <PlayCircle className="h-3.5 w-3.5" />
                          <span>{isLastUsed ? "Reuse & Activate" : "Activate Live"}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditCampaign(c)}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#d4d4d4] bg-white hover:bg-slate-100 px-3 py-2 text-xs font-bold text-[#1a1a1a] cursor-pointer"
                        title="Edit banner, text & selected products"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openDuplicateCampaign(c)}
                        className="inline-flex items-center justify-center rounded-xl border border-[#d4d4d4] bg-white hover:bg-slate-100 p-2 text-slate-600 cursor-pointer"
                        title="Duplicate as new campaign"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(c)}
                        className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white p-2 text-rose-700 transition cursor-pointer disabled:opacity-50"
                        title="Delete campaign"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CAMPAIGN STUDIO EDITOR (Create New or Edit Existing Campaign + Select Products & Prices) */}
      {editorOpen && (
        <div className="rounded-2xl border-2 border-[#1a1a1a] bg-white shadow-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3e3e3] bg-[#0d1117] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4181f] text-white">
                <Tag className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold">
                  {draft.id ? `Editing Campaign: ${draft.name}` : "Create New Offer Campaign"}
                </h2>
                <p className="text-[11px] text-slate-300">
                  Configure campaign banner, overlay text, schedule &amp; handpicked offer products
                  below.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSaveCampaign} className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Form Fields */}
              <div className="xl:col-span-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#303030]">Campaign Name *</label>
                    <input
                      required
                      type="text"
                      value={draft.name}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          name: e.target.value,
                          title: prev.title || e.target.value,
                        }))
                      }
                      placeholder="e.g. New Year Robotics Sale"
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#303030]">Initial State</label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          status: e.target.value as OfferCampaignStatus,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option value="active">Active (Publish LIVE Now)</option>
                      <option value="paused">Paused / On Hold</option>
                      <option value="draft">Draft (Save for Later)</option>
                    </select>
                  </div>
                </div>

                {/* Banner Upload + Library */}
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1a1a1a] flex items-center gap-1.5">
                      <ImageIcon className="h-4 w-4 text-[#d4181f]" />
                      <span>Campaign Offer Banner</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowLibrary((v) => !v)}
                      className="text-xs font-bold text-[#005bd3] hover:underline cursor-pointer"
                    >
                      {showLibrary ? "Hide Library" : "Pick from Store Library"}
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
                    value={draft.bannerImage}
                    onChange={(e) => setDraft({ ...draft, bannerImage: e.target.value })}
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
                            setDraft({ ...draft, bannerImage: img.url });
                            setShowLibrary(false);
                          }}
                          className={`relative aspect-video overflow-hidden rounded-md border-2 bg-slate-900 cursor-pointer ${
                            draft.bannerImage === img.url ? "border-[#d4181f]" : "border-slate-200"
                          }`}
                          title={img.label}
                        >
                          <img
                            src={img.url}
                            alt={img.label}
                            className="h-full w-full object-cover"
                          />
                          {draft.bannerImage === img.url && (
                            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d4181f] text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Overlay Toggle */}
                <div className="rounded-xl border border-[#e3e3e3] bg-[#fafafa] p-3.5 space-y-1.5">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-bold text-[#1a1a1a]">
                      <Type className="h-4 w-4 text-[#d4181f]" />
                      <span>Show Heading &amp; Text Overlay on Banner</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.showOverlayText}
                      onChange={(e) =>
                        setDraft({ ...draft, showOverlayText: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#1a1a1a]"
                    />
                  </label>
                  <p className="text-[11px] text-[#616161]">
                    Turn OFF if your uploaded flyer already contains designed text.
                  </p>
                </div>

                {draft.showOverlayText && (
                  <div className="space-y-3 rounded-xl border border-[#e3e3e3] p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-[#303030]">Badge Label</label>
                        <input
                          type="text"
                          value={draft.badgeText}
                          onChange={(e) => setDraft({ ...draft, badgeText: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-[#303030]">
                          Discount Highlight
                        </label>
                        <input
                          type="text"
                          value={draft.highlightText}
                          onChange={(e) => setDraft({ ...draft, highlightText: e.target.value })}
                          placeholder="UP TO 25% OFF"
                          className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs font-bold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#303030]">
                        Storefront Headline *
                      </label>
                      <input
                        required
                        type="text"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        placeholder="e.g. Mega Electronics & Robotics Sale"
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#303030]">Subtitle</label>
                      <textarea
                        rows={2}
                        value={draft.subtitle}
                        onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <label className="flex items-center gap-2 text-xs font-bold text-[#303030] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.showCountdown}
                          onChange={(e) =>
                            setDraft({ ...draft, showCountdown: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#1a1a1a]"
                        />
                        <span>Show Countdown</span>
                      </label>
                      {draft.showCountdown && (
                        <input
                          type="text"
                          value={draft.endDate}
                          onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                          placeholder="2026-12-31T23:59:59"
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
                    value={draft.ctaText}
                    onChange={(e) => setDraft({ ...draft, ctaText: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Right Live Preview */}
              <div className="xl:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#616161]">
                    <Sparkles className="h-3.5 w-3.5 text-[#d4181f]" />
                    <span>Live Popup &amp; Banner Preview</span>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                    {draft.productIds.length} Products Selected
                  </span>
                </div>
                <div className="rounded-2xl bg-[#11151c] p-4 sm:p-6 flex justify-center border border-slate-800">
                  <ChristmasOfferCard
                    config={previewConfig}
                    whatsappNumber={siteContent.whatsappNumber}
                    isPreview={true}
                  />
                </div>
              </div>
            </div>

            {/* INTEGRATED CAMPAIGN PRODUCT PICKER & SPECIAL OFFER PRICING */}
            <div className="rounded-xl border border-[#e3e3e3] overflow-hidden">
              <div className="border-b border-[#ebebeb] bg-[#fafafa] px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-sm font-extrabold text-[#1a1a1a]">
                    Select Offer Products for This Campaign ({draft.productIds.length} Selected)
                  </h3>
                  <p className="text-[11px] text-[#616161]">
                    Offer product membership is managed exclusively here (no conflict with Products
                    page). Adjust Offer &amp; Compare-At prices inline if needed.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFilterSelectedOnly((v) => !v)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      filterSelectedOnly
                        ? "bg-emerald-800 text-white"
                        : "border border-[#d4d4d4] bg-white text-[#303030] hover:bg-slate-50"
                    }`}
                  >
                    {filterSelectedOnly
                      ? `Showing Selected (${draft.productIds.length})`
                      : `Selected Only (${draft.productIds.length})`}
                  </button>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Item Code (01209), name, SKU..."
                      className="w-full rounded-lg border border-[#d4d4d4] bg-white py-1.5 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="max-h-[420px] overflow-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-[#f7f7f7] border-b border-[#ebebeb]">
                    <tr className="text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                      <th className="py-2.5 px-4">Include</th>
                      <th className="py-2.5 px-4">Item Code &amp; Product</th>
                      <th className="py-2.5 px-4">Offer Price (LKR)</th>
                      <th className="py-2.5 px-4">Original Price (LKR)</th>
                      <th className="py-2.5 px-4">Discount / Price Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f2f4] text-xs">
                    {filteredProducts.map((p) => {
                      const included = draft.productIds.includes(p.id);
                      const pDraft = priceDrafts[p.id];
                      const curPrice = pDraft ? pDraft.priceLKR : p.priceLKR;
                      const curCompare = pDraft ? pDraft.compareAtLKR : p.compareAtLKR || 0;
                      const dirty =
                        pDraft !== undefined &&
                        (pDraft.priceLKR !== p.priceLKR ||
                          pDraft.compareAtLKR !== (p.compareAtLKR || 0));
                      const disc = getDiscountPercent(curPrice, curCompare || undefined);

                      return (
                        <tr
                          key={p.id}
                          className={`transition ${
                            included ? "bg-emerald-50/50" : "hover:bg-[#fafafa]"
                          }`}
                        >
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => toggleProductInDraft(p.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                                included
                                  ? "bg-emerald-700 text-white shadow-xs"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {included ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>In Offer</span>
                                </>
                              ) : (
                                <span>+ Add</span>
                              )}
                            </button>
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-contain p-1 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  {p.itemCode && (
                                    <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                      {p.itemCode}
                                    </span>
                                  )}
                                  <span className="font-bold text-[#1a1a1a] line-clamp-1">
                                    {p.name}
                                  </span>
                                </div>
                                <div className="font-mono text-[10px] text-[#616161]">
                                  {p.sku} • {p.brand}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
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
                              className="w-24 rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-[#1a1a1a]"
                            />
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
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
                              className="w-24 rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 font-mono text-xs text-slate-600"
                            />
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {disc > 0 ? (
                                <span className="rounded-md bg-red-50 border border-red-200 px-2 py-1 font-mono text-[10px] font-bold text-[#d4181f]">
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
                                  {isSuperAdmin ? "Apply Price" : "Submit Price"}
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

            {/* Editor Save Footer */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#ebebeb]">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-xl border border-[#d4d4d4] bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-[#303030] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-6 py-2.5 text-xs font-extrabold text-white shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>
                  {saving
                    ? "Saving..."
                    : isSuperAdmin
                    ? draft.id
                      ? "Save Offer Campaign"
                      : draft.status === "active"
                      ? "Create & Publish Live"
                      : "Create Offer Campaign"
                    : "Submit Offer for Super Admin Approval"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
