"use client";

import React, { useMemo, useRef, useState } from "react";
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
import { FcGoogle } from "react-icons/fc";
import { useStore } from "@/context/StoreContext";
import { CustomerReview } from "@/lib/types";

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

  const stepCarousel = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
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

  const openWrite = () => {
    setSubmittedSuccess(false);
    setSubmitError("");
    setModalOpen(true);
  };
  const arrow = "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white hover:border-ink";

  return (
    <div className="border-t border-line bg-mist">
      <div className="wrap section">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="h-section">What customers say</h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <FcGoogle className="h-4 w-4" aria-hidden="true" />
              <span className="font-bold text-ink">{avgRating} out of 5</span> from {approvedReviews.length} reviews
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href={googleReviewsLink} target="_blank" rel="noopener noreferrer" className="btn btn-line">Google Maps</a>
            <button type="button" onClick={openWrite} className="btn btn-ink">Write a review</button>
            <button type="button" onClick={() => stepCarousel(-1)} aria-label="Previous reviews" className={arrow}><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => stepCarousel(1)} aria-label="Next reviews" className={arrow}><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>

        <div ref={trackRef} className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto">
          {approvedReviews.map((rev) => (
            <button
              key={rev.id}
              type="button"
              onClick={() => setSelectedReview(rev)}
              className="flex w-[85%] shrink-0 cursor-pointer snap-start flex-col rounded-2xl border border-line bg-white p-5 text-left sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
            >
              <span className="flex gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className={`h-4 w-4 ${n <= rev.rating ? "fill-sun text-sun" : "text-line"}`} />
                ))}
              </span>
              <span className="mt-3 line-clamp-4 text-sm leading-relaxed">{rev.comment}</span>
              <span className="mt-auto pt-4 text-sm font-bold">{rev.authorName}</span>
              <span className="text-xs text-muted">{rev.authorRole}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Full Review Preview Modal */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="animate-fade-scale relative w-full max-w-md rounded-2xl border border-line bg-white p-6 text-ink shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedReview(null)}
              className="absolute right-4 top-4 rounded-lg bg-mist hover:bg-white/20 p-1.5 text-muted cursor-pointer"
              aria-label="Close review preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mist font-display text-sm font-bold text-ink">
                {selectedReview.authorName
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="font-display text-sm font-bold text-ink">
                  {selectedReview.authorName}
                </div>
                <div className="text-xs text-muted">{selectedReview.authorRole}</div>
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
                        : "text-line"
                    }`}
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-mist px-2.5 py-0.5 text-xs font-bold text-ink">
                {selectedReview.source === "google" ? (
                  <>
                    <FcGoogle className="h-3 w-3" aria-hidden="true" />
                    <span>Google Maps Review</span>
                  </>
                ) : (
                  <span>Verified Customer</span>
                )}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-ink bg-mist rounded-xl border border-line p-4">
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
            className="animate-fade-scale my-auto relative w-full max-w-md overflow-hidden rounded-2xl border border-[#ff7a82]/30 bg-white text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line bg-mist px-5 py-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/brand/hands-holding-icon-dark.webp"
                  alt="Hands Holding"
                  className="h-7 w-7 object-contain"
                />
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-ink">
                    Share Your Experience
                  </h3>
                  <p className="text-xs text-muted">
                    Reviews publish after quick Admin verification
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-mist hover:bg-white/20 p-1.5 text-muted cursor-pointer"
                aria-label="Close write review modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {submittedSuccess ? (
                <div className="py-5 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                  <h4 className="font-display text-base font-bold text-ink">
                    Thank You for Reviewing {siteContent.storeName}!
                  </h4>
                  <p className="text-xs text-muted leading-relaxed">
                    Your review has been sent to our Admin team for approval and will appear in our
                    showcase shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="mt-2 rounded-xl bg-brand hover:bg-brand-dark px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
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
                    <label className="block text-xs font-bold text-muted mb-1.5">
                      Your Rating *
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-line bg-mist px-3.5 py-2.5">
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
                                  lit ? "fill-amber-400 text-amber-400" : "text-line"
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
                      <label className="block text-xs font-bold text-muted mb-1">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g. Kasun Perera"
                        className="w-full rounded-xl border border-line bg-mist px-3 py-2 text-xs text-ink placeholder:text-slate-500 focus:border-[#ff7a82] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-muted mb-1">
                        City / Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        placeholder="e.g. Negombo · Engineer"
                        className="w-full rounded-xl border border-line bg-mist px-3 py-2 text-xs text-ink placeholder:text-slate-500 focus:border-[#ff7a82] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted mb-1">
                      Your Review *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Tell others about our products, Arduino/electronics stock, delivery, or AC service..."
                      className="w-full rounded-xl border border-line bg-mist px-3 py-2 text-xs text-ink placeholder:text-slate-500 focus:border-[#ff7a82] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-mist hover:brightness-110 disabled:opacity-60 px-5 py-3 text-xs font-bold text-ink shadow-lg transition cursor-pointer"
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
