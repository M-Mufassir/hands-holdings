"use client";

import React, { useMemo, useState } from "react";
import {
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  Plus,
  ExternalLink,
  Clock,
  Sparkles,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ReviewSource, ReviewStatus } from "@/lib/types";

export default function AdminReviewsPage() {
  const confirm = useConfirm();
  const { reviews, siteContent, addAdminReview, updateReview, deleteReview } = useStore();

  const [filter, setFilter] = useState<"all" | ReviewStatus>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("Google Maps Reviewer · Negombo");
  const [rating, setRating] = useState(5);
  const [source, setSource] = useState<ReviewSource>("google");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const pendingCount = reviews.filter((r) => r.status === "pending").length;
  const approvedCount = reviews.filter((r) => r.status === "approved").length;
  const rejectedCount = reviews.filter((r) => r.status === "rejected").length;

  const filtered = useMemo(() => {
    if (filter === "all") return reviews;
    return reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;
    setSaving(true);
    const ok = await addAdminReview({
      authorName: authorName.trim(),
      authorRole: authorRole.trim() || "Google Maps Reviewer",
      rating,
      source,
      comment: comment.trim(),
      featured: true,
    });
    setSaving(false);
    if (ok) {
      setAddOpen(false);
      setAuthorName("");
      setComment("");
      setRating(5);
    }
  };

  const mapCoords = siteContent.mapCoords;
  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${mapCoords?.lat || 7.2171623},${mapCoords?.lng || 79.8534039}`;

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Customer &amp; Google Maps Reviews
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Approve customer reviews submitted on the website before they appear live, or import new
            Google Maps reviews into the storefront carousel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <a
            href={googleMapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700"
          >
            <span>Open Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Google Review</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#e3e3e3] bg-white p-1.5 shadow-2xs w-fit">
        {[
          { k: "all" as const, l: `All (${reviews.length})` },
          { k: "pending" as const, l: `Pending Approval (${pendingCount})` },
          { k: "approved" as const, l: `Approved Live (${approvedCount})` },
          { k: "rejected" as const, l: `Rejected (${rejectedCount})` },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setFilter(t.k)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              filter === t.k
                ? "bg-[#1a1a1a] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#e3e3e3] bg-white p-10 text-center text-xs text-slate-500">
            No reviews in this filter yet.
          </div>
        ) : (
          filtered.map((rev) => (
            <div
              key={rev.id}
              className={`rounded-xl border bg-white p-4 sm:p-5 shadow-2xs transition ${
                rev.status === "pending"
                  ? "border-amber-300 ring-1 ring-amber-200/70"
                  : "border-[#e3e3e3]"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-extrabold text-[#1a1a1a]">
                      {rev.authorName}
                    </span>
                    <span className="text-xs text-slate-500">· {rev.authorRole}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        rev.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : rev.status === "pending"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {rev.status}
                    </span>
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {rev.source === "google" ? "Google Maps" : "Website Form"}
                    </span>
                    {rev.featured && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        <Sparkles className="h-2.5 w-2.5" />
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= rev.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                    <span className="ml-2 inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-1">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap sm:flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {rev.status !== "approved" && (
                      <button
                        type="button"
                        onClick={() => updateReview(rev.id, { status: "approved" })}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                    )}
                    {rev.status !== "rejected" && (
                      <button
                        type="button"
                        onClick={() => updateReview(rev.id, { status: "rejected" })}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => updateReview(rev.id, { featured: !rev.featured })}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                        rev.featured
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                      title="Pin to front of sliding carousel"
                    >
                      {rev.featured ? "Pinned" : "Pin"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await confirm({
                          title: `Delete review by "${rev.authorName}"?`,
                          description: "This permanently removes the review from the database.",
                          confirmLabel: "Delete Review",
                          variant: "danger",
                        });
                        if (res.confirmed) deleteReview(rev.id);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Delete review"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Google Maps / Customer Review Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="animate-fade-scale w-full max-w-lg overflow-hidden rounded-2xl border border-[#d4d4d4] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
              <h3 className="font-display text-base font-extrabold text-[#1a1a1a]">
                Add Google Maps / Verified Review
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#303030]">Reviewer Name *</label>
                  <input
                    required
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Dinesh Kumara"
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#303030]">City / Role</label>
                  <input
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#303030]">Star Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                  >
                    <option value={5}>5 Stars (★★★★★)</option>
                    <option value={4}>4 Stars (★★★★☆)</option>
                    <option value={3}>3 Stars (★★★☆☆)</option>
                    <option value={2}>2 Stars (★★☆☆☆)</option>
                    <option value={1}>1 Star (★☆☆☆☆)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#303030]">Source Badge</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value as ReviewSource)}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                  >
                    <option value="google">Google Maps Review</option>
                    <option value="website">Verified Customer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030]">Review Comment *</label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Paste the Google Maps review text here..."
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] disabled:opacity-60 px-5 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  {saving ? "Publishing..." : "Publish Review Live"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
