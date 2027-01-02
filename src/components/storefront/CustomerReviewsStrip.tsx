"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  X,
  CheckCircle2,
  ExternalLink,
  Send,
  Quote,
  ShieldCheck,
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

  const fiveStarPct = useMemo(() => {
    if (approvedReviews.length === 0) return 100;
    const count5 = approvedReviews.filter((r) => r.rating >= 5).length;
    return Math.round((count5 / approvedReviews.length) * 100);
  }, [approvedReviews]);

  const fourStarPct = useMemo(() => {
    if (approvedReviews.length === 0) return 0;
    const count4 = approvedReviews.filter((r) => r.rating === 4).length;
    return Math.round((count4 / approvedReviews.length) * 100);
  }, [approvedReviews]);

  // Zero-jank gentle stepped auto-advance (every 4.5s — NO 60fps scrollLeft layout thrashing!)
  useEffect(() => {
    if (paused || modalOpen || selectedReview || approvedReviews.length <= 2) return;
    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 10) return;
      if (el.scrollLeft >= maxScroll - 24) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 360, behavior: "smooth" });
      }
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, modalOpen, selectedReview, approvedReviews.length]);

  const stepCarousel = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = typeof window !== "undefined" && window.innerWidth >= 640 ? 365 : 295;
    if (dir === -1 && el.scrollLeft < 24) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    } else if (dir === 1 && el.scrollLeft >= el.scrollWidth - el.clientWidth - 24) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * step, behavior: "smooth" });
    }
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
    <section
      aria-label="Customer Google Reviews"
      className="cv-auto relative mt-6 sm:mt-10 overflow-hidden border-t border-white/10 bg-gradient-to-r from-[#0b0809] via-[#120c0d] to-[#0b0809] text-slate-100"
    >
      {/* Top Crimson → Electric Cobalt Laser Line */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-gradient-to-r from-transparent via-[#E11D2E] via-50% to-[#0ea5e9]"
      />

      <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* LEFT 4 COLS: Brushed Dark-Titanium Scoreboard Card */}
          <div className="techno-card-dark lg:col-span-4 relative overflow-hidden rounded-3xl p-5 sm:p-7 flex flex-col justify-between text-white">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF2636] via-[#0ea5e9] to-emerald-400"
            />

            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-sky-200">
                <FcGoogle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verified Google Reviews</span>
              </div>

              <h2 className="mt-3.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Trusted by Negombo <span className="text-[#ff5a67]">Makers &amp; Pros</span>
              </h2>

              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                <div className="text-center pr-4 border-r border-white/10">
                  <div className="font-mono text-4xl sm:text-5xl font-black text-white leading-none">
                    {avgRating}
                  </div>
                  <div className="mt-1.5 flex items-center justify-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="mt-1 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    {approvedReviews.length} Reviews
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-200 w-6">5★</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF2636] to-amber-400"
                        style={{ width: `${fiveStarPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-300 w-8 text-right">
                      {fiveStarPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-200 w-6">4★</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-sky-400/80"
                        style={{ width: `${fourStarPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-300 w-8 text-right">
                      {fourStarPct}%
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-400 pt-0.5">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>Real Negombo Showroom Feedback</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSubmittedSuccess(false);
                  setSubmitError("");
                  setModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-4 py-3 text-xs font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(225,29,46,0.6)] transition cursor-pointer"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>Write a Review</span>
              </button>

              <a
                href={googleReviewsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/15 hover:bg-gradient-to-r hover:from-[#0284c7] hover:to-[#2563eb] hover:border-transparent px-4 py-3 text-xs font-extrabold text-white transition"
              >
                <FcGoogle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
            </div>
          </div>

          {/* RIGHT 8 COLS: Dark-Titanium Review Cards Popping Off Cool Metallic Slate */}
          <div className="lg:col-span-8 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-3 mb-3.5 px-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-[#E11D2E]" />
                <span>Tap any card to read full review · Swipe or use arrows</span>
              </div>

              <div className="inline-flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => stepCarousel(-1)}
                  aria-label="Previous reviews"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-500/50 bg-[#120c0d] text-white hover:bg-gradient-to-r hover:from-[#0284c7] hover:to-[#2563eb] hover:border-transparent transition cursor-pointer shadow-md"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepCarousel(1)}
                  aria-label="Next reviews"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-500/50 bg-[#120c0d] text-white hover:bg-gradient-to-r hover:from-[#E11D2E] hover:to-[#B01220] hover:border-transparent transition cursor-pointer shadow-md"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className="relative flex-1 flex items-center -mx-3 sm:mx-0"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onTouchStart={() => setPaused(true)}
              onTouchEnd={() => setTimeout(() => setPaused(false), 4000)}
            >
              <div
                ref={trackRef}
                className="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory px-3 sm:px-1 py-2 w-full"
              >
                {approvedReviews.map((rev) => {
                  const initials = rev.authorName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <button
                      key={rev.id}
                      type="button"
                      onClick={() => setSelectedReview(rev)}
                      className="techno-card-dark snap-start group relative text-left w-[82vw] max-w-[325px] sm:w-[340px] sm:max-w-none lg:w-[360px] shrink-0 overflow-hidden rounded-2xl p-5 sm:p-6 transition-all duration-250 hover:-translate-y-1 cursor-pointer flex flex-col justify-between min-h-[245px] text-white"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF2636] via-[#0ea5e9] to-transparent opacity-80 group-hover:opacity-100 transition-opacity"
                      />

                      <Quote
                        aria-hidden="true"
                        className="pointer-events-none absolute right-4 bottom-16 h-11 w-11 text-white/[0.04] group-hover:text-sky-400/15 transition-colors"
                      />

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`h-4 w-4 ${
                                  s <= rev.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-600"
                                }`}
                              />
                            ))}
                          </div>

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-0.5 text-[10px] font-bold text-slate-200">
                            {rev.source === "google" ? (
                              <>
                                <FcGoogle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Google</span>
                              </>
                            ) : (
                              <span>Verified</span>
                            )}
                          </span>
                        </div>

                        <p className="mt-4 text-[13.5px] sm:text-[14px] leading-[1.65] text-slate-200 line-clamp-4">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E11D2E] to-[#0284c7] font-display text-[11px] font-extrabold text-white shadow-sm">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-display text-sm font-extrabold text-white truncate group-hover:text-sky-200 transition-colors">
                              {rev.authorName}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {rev.authorRole}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex flex-col items-end">
                          <span className="font-mono text-[10px] font-semibold text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <span className="mt-0.5 text-[10px] font-extrabold text-sky-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                            Read →
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Review Preview Modal */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="animate-fade-scale relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 text-[#0b0d12] shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#D91A1A] to-[#0b0d12]"
            />

            <button
              type="button"
              onClick={() => setSelectedReview(null)}
              className="absolute right-4 top-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#0b0d12] hover:text-white p-1.5 text-slate-700 transition cursor-pointer"
              aria-label="Close review preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 pr-8 pt-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0b0d12] font-display text-sm font-extrabold text-white">
                {selectedReview.authorName
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#0b0d12]">
                  {selectedReview.authorName}
                </div>
                <div className="text-xs text-slate-500">{selectedReview.authorRole}</div>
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
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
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

            <p className="text-sm leading-relaxed text-slate-700 bg-slate-50 rounded-2xl border border-slate-200 p-4">
              &ldquo;{selectedReview.comment}&rdquo;
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Verified by {siteContent.storeName}</span>
              <span className="font-mono font-semibold">
                {new Date(selectedReview.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Write a Customer Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[125] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-fade-scale my-auto relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white text-[#0b0d12] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#0b0d12] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <OptimizedImage
                  src="/images/brand/hands-holding-icon-dark.webp"
                  alt="Hands Holding"
                  className="h-7 w-7 object-contain"
                />
                <div>
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
                    Share Your Experience
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Reviews publish after quick Admin verification
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-white/10 hover:bg-[#D91A1A] p-1.5 text-white transition cursor-pointer"
                aria-label="Close write review modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {submittedSuccess ? (
                <div className="py-5 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                  <h4 className="font-display text-base font-extrabold text-[#0b0d12]">
                    Thank You for Reviewing {siteContent.storeName}!
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your review has been sent to our Admin team for approval and will appear in our
                    showcase shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="mt-2 rounded-xl bg-[#D91A1A] hover:bg-[#0b0d12] px-6 py-2.5 text-xs font-extrabold text-white transition cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#B41C1C]">
                      {submitError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-extrabold text-[#0b0d12] mb-1.5">
                      Your Rating *
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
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
                                  lit ? "fill-amber-400 text-amber-400" : "text-slate-300"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="ml-auto text-xs font-extrabold text-[#0b0d12]">
                        {RATING_LABELS[hoverRating || rating]}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#0b0d12] mb-1">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g. Kasun Perera"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0b0d12] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-[#0b0d12] mb-1">
                        City / Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        placeholder="e.g. Negombo · Engineer"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0b0d12] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#0b0d12] mb-1">
                      Your Review *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Tell others about our products, Arduino/electronics stock, delivery, or AC service..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0b0d12] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91A1A] hover:bg-[#0b0d12] disabled:opacity-60 px-5 py-3 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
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
    </section>
  );
}
