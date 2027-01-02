"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Crown,
  Shield,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  Percent,
  Settings,
  Megaphone,
  Sparkles,
  FileText,
  Banknote,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ApprovalActionType, ApprovalRequest } from "@/lib/types";
import { formatLKR, formatShortDate } from "@/lib/utils";

const ACTION_META: Record<
  ApprovalActionType,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  OFFER_POPUP: { label: "Offer Banner & Popup", color: "bg-emerald-100 text-emerald-900", icon: Percent },
  OFFER_PRODUCT: { label: "Offer Product Deal", color: "bg-red-100 text-red-900", icon: Percent },
  OFFER_CAMPAIGN_CREATE: { label: "New Offer Campaign", color: "bg-emerald-100 text-emerald-900", icon: Percent },
  OFFER_CAMPAIGN_UPDATE: { label: "Edit Offer Campaign", color: "bg-emerald-100 text-emerald-900", icon: Percent },
  OFFER_CAMPAIGN_ACTIVATE: { label: "Activate Offer Live", color: "bg-green-100 text-green-900", icon: Sparkles },
  OFFER_CAMPAIGN_PAUSE: { label: "Pause / Hold Offers", color: "bg-amber-100 text-amber-900", icon: Clock },
  OFFER_CAMPAIGN_DELETE: { label: "Delete Offer Campaign", color: "bg-rose-100 text-rose-900", icon: Trash2 },
  LOGO_BRANDING: { label: "Brand Logo Change", color: "bg-purple-100 text-purple-900", icon: ImageIcon },
  SITE_SETTINGS: { label: "Main Site Settings", color: "bg-slate-200 text-slate-900", icon: Settings },
  HERO_CONTENT: { label: "Hero & Announcement", color: "bg-blue-100 text-blue-900", icon: FileText },
  BRAND_MARQUEE: { label: "Brands Marquee", color: "bg-cyan-100 text-cyan-900", icon: Sparkles },
  HOMEPAGE_DEPARTMENTS: { label: "Homepage Departments", color: "bg-indigo-100 text-indigo-900", icon: Sparkles },
  PROMO_BANNER_CREATE: { label: "New Promo Banner", color: "bg-amber-100 text-amber-900", icon: Megaphone },
  PROMO_BANNER_UPDATE: { label: "Edit Promo Banner", color: "bg-amber-100 text-amber-900", icon: Megaphone },
  PROMO_BANNER_DELETE: { label: "Delete Promo Banner", color: "bg-rose-100 text-rose-900", icon: Megaphone },
  INVOICE_PRICE_OVERRIDE: { label: "Invoice Price Override", color: "bg-red-100 text-red-900", icon: Banknote },
};

function extractPreviewImage(req: ApprovalRequest): string | null {
  const p = req.payload || {};
  if (typeof p.logoUrl === "string" && p.logoUrl) return p.logoUrl;
  if (typeof p.bannerImage === "string" && p.bannerImage) return p.bannerImage;
  if (typeof p.image === "string" && p.image) return p.image;
  const nested = p.patch as Record<string, unknown> | undefined;
  if (nested && typeof nested.image === "string" && nested.image) return nested.image;
  return null;
}

function AdminApprovalsContent() {
  const searchParams = useSearchParams();
  const confirm = useConfirm();
  const {
    adminUser,
    isSuperAdmin,
    approvals,
    approveRequest,
    rejectRequest,
    withdrawApproval,
    refreshAdminData,
  } = useStore();

  const [statusFilter, setStatusFilter] = useState<"pending" | "approved" | "rejected" | "all">(
    "pending"
  );
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const inspectId = searchParams.get("inspect");
    if (inspectId) {
      setHighlightId(inspectId);
      const found = approvals.find((a) => a.id === inspectId);
      if (found && found.status !== "pending") {
        setStatusFilter(found.status);
      } else if (inspectId && !found) {
        setStatusFilter("all");
      }
    }
  }, [searchParams, approvals]);

  const counts = useMemo(
    () => ({
      pending: approvals.filter((a) => a.status === "pending").length,
      approved: approvals.filter((a) => a.status === "approved").length,
      rejected: approvals.filter((a) => a.status === "rejected").length,
      all: approvals.length,
    }),
    [approvals]
  );

  const filtered = useMemo(() => {
    if (statusFilter === "all") return approvals;
    return approvals.filter((a) => a.status === statusFilter);
  }, [approvals, statusFilter]);

  const handleApprove = async (req: ApprovalRequest) => {
    const ok = await confirm({
      title: `Approve ${req.requestNumber}?`,
      description: `This will immediately publish "${req.targetEntity}" (${req.summary}) live to the system.`,
      confirmLabel: "Approve & Publish Live",
      variant: "success",
    });
    if (!ok.confirmed) return;
    setBusyId(req.id);
    await approveRequest(req.id, notesById[req.id]);
    setBusyId(null);
  };

  const handleReject = async (req: ApprovalRequest) => {
    const res = await confirm({
      title: `Reject ${req.requestNumber}?`,
      description: `Decline "${req.targetEntity}" submitted by ${req.requestedBy}. Please enter a brief reason for the team.`,
      confirmLabel: "Reject Request",
      variant: "danger",
      requireReason: true,
      reasonLabel: "Rejection Reason *",
      reasonPlaceholder: "e.g. Discount exceeds margin limit / please adjust banner text...",
    });
    if (!res.confirmed) return;
    setBusyId(req.id);
    await rejectRequest(req.id, res.reason || notesById[req.id] || "Declined by Super Admin.");
    setBusyId(null);
  };

  const handleWithdraw = async (req: ApprovalRequest) => {
    const ok = await confirm({
      title: `Withdraw ${req.requestNumber}?`,
      description: `Remove your pending request "${req.targetEntity}" from the approval queue?`,
      confirmLabel: "Withdraw Request",
      variant: "danger",
    });
    if (!ok.confirmed) return;
    setBusyId(req.id);
    await withdrawApproval(req.id);
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            {isSuperAdmin ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950">
                <Crown className="h-3 w-3 text-amber-600" />
                Super Admin Approval Authority
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-900">
                <Shield className="h-3 w-3 text-blue-600" />
                Admin Approval Tracker
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Change Approvals Queue
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            {isSuperAdmin
              ? "Review, approve, or reject Invoice Price Overrides, Offers, Logo, Main Settings, Banners & Brand Marquee updates submitted by Admin staff."
              : "Track pending Super Admin approvals for your submitted Invoice Price Overrides, Offer campaigns, Logo changes, Banners, and Main Site updates."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => refreshAdminData()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a] self-start cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Pending Review
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold text-amber-950">
              {counts.pending}
            </div>
          </div>
          <Clock className="h-7 w-7 text-amber-600" />
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Approved &amp; Live
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold text-emerald-950">
              {counts.approved}
            </div>
          </div>
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
              Rejected
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold text-rose-950">
              {counts.rejected}
            </div>
          </div>
          <XCircle className="h-7 w-7 text-rose-600" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#dcdcdc] pb-3">
        {(
          [
            { key: "pending", label: `Pending (${counts.pending})` },
            { key: "approved", label: `Approved (${counts.approved})` },
            { key: "rejected", label: `Rejected (${counts.rejected})` },
            { key: "all", label: `All History (${counts.all})` },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setStatusFilter(t.key)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              statusFilter === t.key
                ? "bg-[#1a1a1a] text-white"
                : "bg-white border border-[#d4d4d4] text-[#4a4a4a] hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Requests List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#e3e3e3] bg-white p-12 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <h3 className="font-display text-base font-bold text-[#1a1a1a]">
            {statusFilter === "pending"
              ? "No pending approval requests"
              : "No records in this filter"}
          </h3>
          <p className="text-xs text-[#616161] max-w-md mx-auto">
            {isSuperAdmin
              ? "When an Admin submits Invoice Price Overrides or changes to Offers, Logo, Main Settings, Promo Banners, or Brands Marquee, they appear here for your 1-click approval."
              : "Changes you submit for Invoice Price Overrides, Offers, Logo, Banners, or Main Store Settings appear here until approved by a Super Admin."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const meta = ACTION_META[req.actionType] || ACTION_META.SITE_SETTINGS;
            const Icon = meta.icon;
            const previewImg = extractPreviewImage(req);
            const isPending = req.status === "pending";
            const isPriceOverride = req.actionType === "INVOICE_PRICE_OVERRIDE";
            const isHighlighted = highlightId === req.id;

            return (
              <div
                key={req.id}
                className={`rounded-2xl border bg-white p-5 shadow-2xs transition ${
                  isHighlighted
                    ? "border-[#d4181f] ring-2 ring-[#d4181f]/30"
                    : isPending
                    ? "border-amber-300 ring-1 ring-amber-200/70"
                    : "border-[#e3e3e3]"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-[#1a1a1a]">
                          {req.requestNumber}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${meta.color}`}
                        >
                          {meta.label}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            req.status === "pending"
                              ? "bg-amber-100 text-amber-900"
                              : req.status === "approved"
                              ? "bg-emerald-100 text-emerald-900"
                              : "bg-rose-100 text-rose-900"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <h3 className="font-display text-sm sm:text-base font-extrabold text-[#1a1a1a]">
                        {req.targetEntity}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4a4a4a]">{req.summary}</p>

                      {/* Crisp Strikethrough Visual Preview for Invoice Price Overrides */}
                      {isPriceOverride && (
                        <div className="mt-2 inline-flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50/50 px-3.5 py-2 text-xs">
                          <span className="font-semibold text-slate-600">
                            Invoice <strong>{String(req.payload.invoiceNumber || "")}</strong> (
                            {String(req.payload.customerName || "")}):
                          </span>
                          <span className="font-mono text-slate-400 line-through">
                            {formatLKR(Number(req.payload.actualPriceLKR || 0))}
                          </span>
                          <span className="font-mono text-sm font-extrabold text-[#d4181f]">
                            → {formatLKR(Number(req.payload.requestedPriceLKR || 0))}
                          </span>
                          <span className="text-slate-500">
                            (Qty {Number(req.payload.quantity || 1)})
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#616161] pt-0.5">
                        <span>
                          Requested by <strong className="text-[#1a1a1a]">{req.requestedBy}</strong>
                        </span>
                        <span>• {formatShortDate(req.createdAt)}</span>
                        {req.reviewedBy && (
                          <span>
                            • Reviewed by{" "}
                            <strong className="text-[#1a1a1a]">{req.reviewedBy}</strong>
                          </span>
                        )}
                      </div>

                      {req.reviewNote && (
                        <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                          <strong>Review Note:</strong> {req.reviewNote}
                        </div>
                      )}

                      <details className="pt-1" open={isHighlighted}>
                        <summary className="text-[11px] font-bold text-[#005bd3] cursor-pointer select-none">
                          Inspect proposed change data
                        </summary>
                        <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-[#0f172a] p-3 font-mono text-[11px] text-slate-200">
                          {JSON.stringify(req.payload, null, 2)}
                        </pre>
                      </details>
                    </div>
                  </div>

                  {previewImg && (
                    <div className="shrink-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Media Preview
                      </div>
                      <div className="h-24 w-40 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 flex items-center justify-center p-1">
                        <OptimizedImage
                          src={previewImg}
                          alt="Proposed visual"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {isPending && (
                  <div className="mt-4 pt-4 border-t border-[#ebebeb] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {isSuperAdmin ? (
                      <>
                        <input
                          type="text"
                          value={notesById[req.id] || ""}
                          onChange={(e) =>
                            setNotesById((prev) => ({ ...prev, [req.id]: e.target.value }))
                          }
                          placeholder="Optional review note (e.g. Approved for school bulk order)..."
                          className="flex-1 rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs focus:border-[#1a1a1a] focus:outline-none"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => handleReject(req)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-600 hover:text-white px-4 py-2 text-xs font-bold text-rose-800 transition cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Reject</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => handleApprove(req)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>
                              {busyId === req.id ? "Applying..." : "Approve & Publish Live"}
                            </span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex w-full items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                          <Clock className="h-4 w-4" />
                          <span>Awaiting Super Admin review &amp; live publication</span>
                        </span>
                        {req.requestedBy === adminUser?.username && (
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => handleWithdraw(req)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 px-3 py-1.5 text-xs font-bold text-slate-600 transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Withdraw</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminApprovalsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading approvals queue...</div>}>
      <AdminApprovalsContent />
    </Suspense>
  );
}
