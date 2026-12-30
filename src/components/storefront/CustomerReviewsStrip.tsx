"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  X,
  CheckCircle2,
  Quote,
  ExternalLink,
  Send,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CustomerReview } from "@/lib/types";

function GoogleGIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29a7.18 7.18 0 0 1 0-4.58v-3.1H1.29a12 12 0 0 0 0 10.78l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

const RATING_LABELS: Record<number, string> = {
  1: "Needs Improvement",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent!",
};

export function CustomerReviewsStrip() {
  const { reviews, siteContent, submitPublicReview } = useStore();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  // Write Review Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Expanded review preview modal
  const [selectedReview, setSelectedReview] = useState<CustomerReview | null>(null);

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === "approved"),
    [reviews]
  );

  const avgRating = useMemo(() => {
    if (approvedReviews.length === 0) return "5.0";
    const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / approvedReviews.length).toFixed(1);
  }, [approvedReviews]);

  const loopedReviews = useMemo(() => {
    if (approvedReviews.length <= 2) return approvedReviews;
    return [...approvedReviews, ...approvedReviews];
  }, [approvedReviews]);

  // Smooth auto-sliding horizontal carousel (pauses immediately on hover / touch)
  useEffect(() => {
    const el = trackRef.current;
    if (!el || paused || modalOpen || selectedReview || approvedReviews.length <= 2) return;

    let raf = 0;
    let last = performance.now();
    const pxPerSec = 32;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const half = el.scrollWidth / 2;
      if (half > 0) {
        el.scrollLeft += pxPerSec * dt;
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, modalOpen, selectedReview, approvedReviews.length]);

  const stepCarousel = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 305, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (authorName.trim().length < 2) {
      setSubmitError("Please enter your name.");
      return;
    }
    if (comment.trim().length < 10) {
      setSubmitError("Please write at least 10 characters in your review.");
      return;
    }
    setSubmitting(true);
    const res = await submitPublicReview({
      authorName: authorName.trim(),
      authorRole: authorRole.trim() || "Verified Customer",
      rating,
      comment: comment.trim(),
    });
    setSubmitting(false);
    if (!res.ok) {
      setSubmitError(res.error || "Could not submit review.");
      return;
    }
    setSubmittedSuccess(true);
    setAuthorName("");
    setAuthorRole("");
    setRating(5);
    setComment("");
  };

  const mapCoords = siteContent.mapCoords;
  const googleReviewsLink = `https://www.google.com/maps/search/?api=1&query=${mapCoords?.lat || 7.2171623},${mapCoords?.lng || 79.8534039}`;

  return (
    <div className="border-b border-white/10 bg-gradient-to-b from-[#0d1320]/95 via-[#0a0f1a]/90 to-transparent">
      <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-6 sm:py-7">
        {/* Compact Reviews Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-1.5 backdrop-blur-md">
              <GoogleGIcon className="h-4 w-4 shrink-0" />
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-3 w-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="font-mono text-xs font-extrabold text-white">{avgRating}</span>
              <span className="text-[10px] text-slate-400">({approvedReviews.length})</span>
            </div>

            <div>
              <h3 className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-white">
                Customer &amp; Google Reviews
              </h3>
              <p className="text-[11px] text-slate-400">
                Real feedback from Negombo &amp; Sri Lanka buyers · Hover to pause
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="hidden sm:inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepCarousel(-1)}
                aria-label="Previous reviews"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/15 text-slate-200 transition cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepCarousel(1)}
                aria-label="Next reviews"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/15 text-slate-200 transition cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <a
              href={googleReviewsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] hover:bg-white/14 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:text-white transition"
            >
              <GoogleGIcon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Google Maps</span>
              <ExternalLink className="h-3 w-3 opacity-75" />
            </a>

            <button
              type="button"
              onClick={() => {
                setSubmittedSuccess(false);
                setSubmitError("");
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:from-[#e6232a] hover:to-[#c8151c] px-3 py-1.5 text-[11px] font-extrabold text-white shadow-md shadow-red-950/40 transition cursor-pointer"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>Write a Review</span>
            </button>
          </div>
        </div>

        {/* Seamless Auto-Sliding Review Previews Track */}
        <div
          className="relative -mx-3 sm:mx-0"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setTimeout(() => setPaused(false), 3200)}
        >
          <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#0a0f1a] to-transparent" />
          <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#0a0f1a] to-transparent" />

          <div
            ref={trackRef}
            className="flex gap-3 overflow-x-auto no-scrollbar px-3 sm:px-1 py-1"
          >
            {loopedReviews.map((rev, idx) => {
              const initials = rev.authorName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <button
                  key={`${rev.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedReview(rev)}
                  className="group text-left w-[258px] sm:w-[300px] shrink-0 rounded-xl border border-white/10 hover:border-[#ff7a82]/55 bg-gradient-to-br from-white/[0.06] via-[#0e1525]/90 to-[#090d14]/95 p-3.5 shadow-md transition-all duration-300 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d4181f] to-[#7f1d1d] font-display text-[11px] font-extrabold text-white ring-1 ring-white/20">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate group-hover:text-[#ffd6d8] transition-colors">
                            {rev.authorName}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {rev.authorRole}
                          </div>
                        </div>
                      </div>

                      <span className="shrink-0 inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                        {rev.source === "google" ? (
                          <>
                            <GoogleGIcon className="h-2.5 w-2.5" />
                            <span>Google</span>
                          </>
                        ) : (
                          <span>Verified</span>
                        )}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3 w-3 ${
                            s <= rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-600"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-[11.5px] leading-relaxed text-slate-300 line-clamp-3 group-hover:text-slate-100 transition-colors">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-white/8 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1 text-[#ff9ca0]/85 font-semibold">
                      <Quote className="h-2.5 w-2.5" />
                      <span>Read preview</span>
                    </span>
                    <span className="font-mono">
                      {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full Review Preview Modal */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="animate-fade-scale relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0b101b] p-6 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedReview(null)}
              className="absolute right-4 top-4 rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-slate-300 cursor-pointer"
              aria-label="Close review preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d4181f] to-[#7f1d1d] font-display text-sm font-extrabold text-white">
                {selectedReview.authorName
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="font-display text-sm font-extrabold text-white">
                  {selectedReview.authorName}
                </div>
                <div className="text-xs text-slate-400">{selectedReview.authorRole}</div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= selectedReview.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-600"
                    }`}
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-slate-200">
                {selectedReview.source === "google" ? (
                  <>
                    <GoogleGIcon className="h-3 w-3" />
                    <span>Google Maps Review</span>
                  </>
                ) : (
                  <span>Verified Customer</span>
                )}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-200 bg-white/[0.04] rounded-xl border border-white/10 p-4">
              &ldquo;{selectedReview.comment}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* Write a Customer Review Modal (Goes to Admin Approval Queue!) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[125] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-fade-scale my-auto relative w-full max-w-md overflow-hidden rounded-2xl border border-[#ff7a82]/30 bg-[#0b101b] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#1c0c12] to-[#0b101b] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/brand/hands-holding-icon-dark.webp"
                  alt="Hands Holding"
                  className="h-7 w-7 object-contain"
                />
                <div>
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
                    Share Your Experience
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Reviews publish after quick Admin verification
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-slate-300 cursor-pointer"
                aria-label="Close write review modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {submittedSuccess ? (
                <div className="py-5 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                  <h4 className="font-display text-base font-extrabold text-white">
                    Thank You for Reviewing {siteContent.storeName}!
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your review has been sent to our Admin team for approval and will appear in our
                    showcase shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="mt-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div className="rounded-xl border border-red-500/40 bg-red-950/60 px-3 py-2 text-xs text-red-200">
                      {submitError}
                    </div>
                  )}

                  {/* Interactive Star Rating */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Your Rating *
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => {
                          const lit = s <= (hoverRating || rating);
                          return (
                            <button
                              key={s}
                              type="button"
                              onMouseEnter={() => setHoverRating(s)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setRating(s)}
                              className="p-0.5 transition-transform hover:scale-115 cursor-pointer"
                              aria-label={`Rate ${s} stars`}
                            >
                              <Star
                                className={`h-6 w-6 ${
                                  lit ? "fill-amber-400 text-amber-400" : "text-slate-600"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="ml-auto text-xs font-bold text-amber-300">
                        {RATING_LABELS[hoverRating || rating]}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g. Kasun Perera"
                        className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#ff7a82] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        City / Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        placeholder="e.g. Negombo · Engineer"
                        className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#ff7a82] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Your Review *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Tell others about our products, Arduino/electronics stock, delivery, or AC service..."
                      className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#ff7a82] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:brightness-110 disabled:opacity-60 px-5 py-3 text-xs font-extrabold text-white shadow-lg transition cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submitting ? "Submitting..." : "Submit Review for Approval"}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
