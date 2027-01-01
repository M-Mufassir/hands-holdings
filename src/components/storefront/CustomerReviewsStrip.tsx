"use client";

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
import { WatermarkDisplay } from "@/components/ui/MotionPrimitives";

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

  const loopedReviews = useMemo(() => {
    if (approvedReviews.length <= 2) return approvedReviews;
    return [...approvedReviews, ...approvedReviews];
  }, [approvedReviews]);

  // Smooth auto-sliding horizontal carousel (pauses immediately on hover / touch / modal)
  useEffect(() => {
    const el = trackRef.current;
    if (!el || paused || modalOpen || selectedReview || approvedReviews.length <= 2) return;

    let raf = 0;
    let last = performance.now();
    const pxPerSec = 26;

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
    const half = el.scrollWidth / 2;
    const cardStep =
      typeof window !== "undefined" && window.innerWidth >= 1024
        ? 380
        : typeof window !== "undefined" && window.innerWidth >= 640
          ? 340
          : 295;

    if (dir === -1 && el.scrollLeft < 24 && approvedReviews.length > 2 && half > 0) {
      el.scrollLeft = half;
    }
    el.scrollBy({ left: dir * cardStep, behavior: "smooth" });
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
      className="relative mt-8 sm:mt-12 overflow-hidden border-t border-white/10 bg-[#07080b] text-white"
      style={{
        backgroundImage:
          "radial-gradient(circle at 12% 20%, rgba(217, 26, 26, 0.16), transparent 44%), radial-gradient(circle at 88% 85%, rgba(255, 255, 255, 0.04), transparent 42%), radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 0)",
        backgroundSize: "100% 100%, 100% 100%, 24px 24px",
      }}
    >
      {/* Top Precision Crimson Laser Rail */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#D91A1A] to-transparent"
      />

      <WatermarkDisplay
        text="REVIEWS"
        tone="dark"
        className="absolute -top-3 right-6 text-[clamp(3.2rem,10vw,8.5rem)] opacity-55"
      />

      <div className="relative z-10 w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* LEFT 4 COLS: Dark Frosted Verified Google Scoreboard Bento Panel */}
          <div className="lg:col-span-4 relative overflow-hidden rounded-3xl border border-white/14 bg-gradient-to-br from-[#171923] via-[#101218] to-[#0a0b0f] p-5 sm:p-7 flex flex-col justify-between shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#ff2636] via-[#D91A1A] to-white/60"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#D91A1A]/20 blur-3xl"
            />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.06] px-3 py-1 text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-zinc-200">
                <FcGoogle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verified Google Reviews</span>
              </div>

              <h2 className="mt-3.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Trusted by Negombo <span className="hh-neon-text">Makers &amp; Pros</span>
              </h2>

              {/* Giant Score + Stars + Live Distribution Bars */}
              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-white/10 bg-black/40 p-4">
                <div className="text-center pr-4 border-r border-white/10">
                  <div className="font-mono text-4xl sm:text-5xl font-black text-white leading-none">
                    {avgRating}
                  </div>
                  <div className="mt-1.5 flex items-center justify-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="mt-1 text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                    {approvedReviews.length} Reviews
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-300 w-6">5★</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#D91A1A] to-amber-400"
                        style={{ width: `${fiveStarPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-zinc-400 w-8 text-right">
                      {fiveStarPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-300 w-6">4★</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-amber-400/75"
                        style={{ width: `${fourStarPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-zinc-400 w-8 text-right">
                      {fourStarPct}%
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-400 pt-0.5">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>100% Real Showroom &amp; Service Feedback</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="relative z-10 mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSubmittedSuccess(false);
                  setSubmitError("");
                  setModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 px-4 py-3 text-xs font-extrabold text-white shadow-[0_10px_26px_-8px_rgba(217,26,26,0.75)] transition cursor-pointer"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>Write a Review</span>
              </button>

              <a
                href={googleReviewsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/16 bg-white/[0.06] hover:bg-white hover:text-[#08090c] px-4 py-3 text-xs font-extrabold text-white transition"
              >
                <FcGoogle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </a>
            </div>
          </div>

          {/* RIGHT 8 COLS: Interactive Dark Glass Auto-Sliding Reviews Stage */}
          <div className="lg:col-span-8 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-3 mb-3.5 px-1">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="h-2 w-2 rounded-full bg-[#D91A1A] animate-pulse" />
                <span>Hover to pause · Tap any card to inspect full verified review</span>
              </div>

              <div className="inline-flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => stepCarousel(-1)}
                  aria-label="Previous reviews"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-white/[0.05] text-white hover:bg-white hover:text-[#08090c] transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepCarousel(1)}
                  aria-label="Next reviews"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-white/[0.05] text-white hover:bg-[#D91A1A] hover:border-[#D91A1A] transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className="relative flex-1 flex items-center -mx-3 sm:mx-0"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              onTouchStart={() => setPaused(true)}
              onTouchEnd={() => setTimeout(() => setPaused(false), 3400)}
            >
              {/* Dark Edge Fade Masks */}
              <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#07080b] to-transparent" />
              <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#07080b] to-transparent" />

              <div
                ref={trackRef}
                className="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar px-3 sm:px-1.5 py-2 w-full"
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
                      className="techno-card group relative text-left w-[82vw] max-w-[325px] sm:w-[340px] sm:max-w-none lg:w-[365px] shrink-0 overflow-hidden rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between min-h-[250px]"
                    >
                      {/* Animated Top Crimson Laser Beam on Hover */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-[#ff2636] via-[#D91A1A] to-white transition-transform duration-300 group-hover:scale-x-100"
                      />

                      {/* Decorative Subtle Oversized Quote Mark */}
                      <Quote
                        aria-hidden="true"
                        className="pointer-events-none absolute right-4 bottom-16 h-12 w-12 text-white/[0.04] group-hover:text-[#D91A1A]/15 transition-colors"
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
                                    : "text-zinc-700"
                                }`}
                              />
                            ))}
                          </div>

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-bold text-zinc-200 group-hover:border-[#D91A1A]/50 transition-colors">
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

                        <p className="mt-4 text-[13.5px] sm:text-[14px] leading-[1.68] text-zinc-200 line-clamp-4">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D91A1A]/60 bg-[#D91A1A]/18 font-display text-[11px] font-extrabold text-white transition-colors group-hover:bg-[#D91A1A]">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-display text-sm font-extrabold text-white truncate group-hover:text-[#ff7a82] transition-colors">
                              {rev.authorName}
                            </div>
                            <div className="text-[11px] text-zinc-400 truncate">
                              {rev.authorRole}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex flex-col items-end">
                          <span className="font-mono text-[10px] font-semibold text-zinc-500">
                            {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <span className="mt-0.5 text-[10px] font-extrabold text-[#ff6b72] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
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

      {/* Full Review Preview Modal (Dark Obsidian Frosted Glass) */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="animate-fade-scale relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#101219] p-6 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#ff2636] via-[#D91A1A] to-white/60"
            />

            <button
              type="button"
              onClick={() => setSelectedReview(null)}
              className="absolute right-4 top-4 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-[#D91A1A] p-1.5 text-white transition cursor-pointer"
              aria-label="Close review preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 pr-8 pt-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D91A1A]/70 bg-[#D91A1A]/20 font-display text-sm font-extrabold text-white">
                {selectedReview.authorName
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-white">
                  {selectedReview.authorName}
                </div>
                <div className="text-xs text-zinc-400">{selectedReview.authorRole}</div>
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
                        : "text-zinc-700"
                    }`}
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-zinc-200">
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

            <p className="text-sm leading-relaxed text-zinc-200 bg-black/45 rounded-2xl border border-white/10 p-4">
              &ldquo;{selectedReview.comment}&rdquo;
            </p>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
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

      {/* Write a Customer Review Modal (Dark Obsidian Glass — Goes to Admin Approval Queue!) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[125] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-fade-scale my-auto relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#101219] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#08090c] px-5 py-4 text-white">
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
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                  <h4 className="font-display text-base font-extrabold text-white">
                    Thank You for Reviewing {siteContent.storeName}!
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Your review has been sent to our Admin team for approval and will appear in our
                    showcase shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="mt-2 rounded-xl bg-[#D91A1A] hover:bg-[#ff2636] px-6 py-2.5 text-xs font-extrabold text-white transition cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div className="rounded-xl border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200">
                      {submitError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-extrabold text-zinc-200 mb-1.5">
                      Your Rating *
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5">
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
                                  lit ? "fill-amber-400 text-amber-400" : "text-zinc-700"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="ml-auto text-xs font-extrabold text-amber-300">
                        {RATING_LABELS[hoverRating || rating]}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-zinc-200 mb-1">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g. Kasun Perera"
                        className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-zinc-200 mb-1">
                        City / Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        placeholder="e.g. Negombo · Engineer"
                        className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-zinc-200 mb-1">
                      Your Review *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Tell others about our products, Arduino/electronics stock, delivery, or AC service..."
                      className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 disabled:opacity-60 px-5 py-3 text-xs font-extrabold text-white shadow-lg transition cursor-pointer"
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
