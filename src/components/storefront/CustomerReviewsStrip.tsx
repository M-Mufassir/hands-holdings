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
    const pxPerSec = 28;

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
        ? 410
        : typeof window !== "undefined" && window.innerWidth >= 640
          ? 372
          : 312;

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
      className="relative mt-10 sm:mt-14 overflow-hidden border-t-[1.5px] border-[#0D0D0E]/15 bg-[#f7f7f8]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, rgba(13, 13, 14, 0.065) 1px, transparent 0)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Subtle architectural crimson-to-black hairline bar across top */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#0D0D0E] via-[#D91A1A] to-[#0D0D0E]"
      />

      <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-9 sm:py-12">
        {/* Clean Editorial Reviews Header (Crisp White & Black Architectural Style) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0D0D0E]/20 bg-white px-3 py-1 text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#0D0D0E] shadow-[2px_2px_0px_#0D0D0E] mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D91A1A]" />
              <span>Verified Google Reviews</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-[#0D0D0E] leading-tight">
              What customers say
            </h2>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#52545a]">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#0D0D0E]/20 bg-white px-2.5 py-1 shadow-2xs">
                <FcGoogle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </span>
                <span className="font-extrabold text-[#0D0D0E] ml-0.5">
                  {avgRating} out of 5
                </span>
              </span>
              <span className="font-medium text-[#52545a]">
                from <strong className="font-bold text-[#0D0D0E]">{approvedReviews.length}</strong>{" "}
                reviews
              </span>
              <span className="hidden sm:inline text-[#9ca3af]">•</span>
              <span className="hidden sm:inline text-xs text-[#6b7280]">
                Hover any card to pause · Tap to read full review
              </span>
            </div>
          </div>

          {/* Right Controls: Google Maps, Write a Review, Circular < > Arrows */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 self-start md:self-end">
            <a
              href={googleReviewsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[#0D0D0E] bg-white px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] font-extrabold text-[#0D0D0E] shadow-[3px_3px_0px_#0D0D0E] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D91A1A] hover:text-[#D91A1A] hover:shadow-[3px_3px_0px_#D91A1A]"
            >
              <FcGoogle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>

            <button
              type="button"
              onClick={() => {
                setSubmittedSuccess(false);
                setSubmitError("");
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[#0D0D0E] bg-[#0D0D0E] px-4 sm:px-5 py-2.5 text-xs sm:text-[13px] font-extrabold text-white shadow-[3px_3px_0px_#D91A1A] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D91A1A] hover:border-[#0D0D0E] hover:shadow-[3px_3px_0px_#0D0D0E] cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Write a review</span>
            </button>

            <div className="inline-flex items-center gap-2 ml-0.5">
              <button
                type="button"
                onClick={() => stepCarousel(-1)}
                aria-label="Previous reviews"
                className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[#0D0D0E] bg-white text-[#0D0D0E] shadow-[2px_2px_0px_#0D0D0E] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0D0D0E] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepCarousel(1)}
                aria-label="Next reviews"
                className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[#0D0D0E] bg-white text-[#0D0D0E] shadow-[2px_2px_0px_#0D0D0E] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D91A1A] hover:border-[#0D0D0E] hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* White Cards with Crisp Black Outlines — Seamless Auto-Sliding Track */}
        <div
          className="relative -mx-3 sm:mx-0"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setTimeout(() => setPaused(false), 3400)}
        >
          {/* Crisp light edge fade masks on wider screens */}
          <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#f7f7f8] to-transparent" />
          <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#f7f7f8] to-transparent" />

          <div
            ref={trackRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar px-3 sm:px-1.5 pt-1 pb-3"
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
                  className="group relative text-left w-[84vw] max-w-[330px] sm:w-[355px] sm:max-w-none lg:w-[392px] shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-[#0D0D0E] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_#0D0D0E] transition-all duration-300 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#D91A1A] cursor-pointer flex flex-col justify-between"
                >
                  {/* Animated Top Crimson-to-Black Accent Strip on Hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#D91A1A] via-[#B41C1C] to-[#0D0D0E] transition-transform duration-300 group-hover:scale-x-100"
                  />

                  <div>
                    {/* Top Row: 5 Crisp Amber Stars + Google Source Pill */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-4 w-4 ${
                              s <= rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D0D0E]/20 bg-[#f7f7f8] px-2.5 py-0.5 text-[10px] font-bold text-[#0D0D0E] transition-colors group-hover:border-[#D91A1A]/40 group-hover:bg-red-50/60">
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

                    {/* Clean Readable Review Quote */}
                    <p className="mt-4 text-[13.5px] sm:text-[14.5px] leading-[1.65] text-[#212224] line-clamp-4">
                      {rev.comment}
                    </p>
                  </div>

                  {/* Author Footer */}
                  <div className="mt-5 pt-3.5 border-t border-[#0D0D0E]/12 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0D0D0E] bg-[#f7f7f8] font-display text-[11px] font-extrabold text-[#0D0D0E] transition-colors group-hover:bg-[#0D0D0E] group-hover:text-white">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-extrabold text-[#0D0D0E] truncate group-hover:text-[#D91A1A] transition-colors">
                          {rev.authorName}
                        </div>
                        <div className="text-[11.5px] text-[#64666b] truncate">
                          {rev.authorRole}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex flex-col items-end">
                      <span className="font-mono text-[10px] font-semibold text-[#7f7f7f]">
                        {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-extrabold text-[#D91A1A] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <Quote className="h-2.5 w-2.5" />
                        <span>Read</span>
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full Review Preview Modal (Crisp White + Black Outline) */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="animate-fade-scale relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#0D0D0E] bg-white p-6 text-[#0D0D0E] shadow-[8px_8px_0px_#0D0D0E] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#D91A1A] via-[#B41C1C] to-[#0D0D0E]"
            />

            <button
              type="button"
              onClick={() => setSelectedReview(null)}
              className="absolute right-4 top-4 rounded-lg border border-[#0D0D0E]/20 bg-[#f7f7f8] hover:bg-[#0D0D0E] hover:text-white p-1.5 text-[#0D0D0E] transition cursor-pointer"
              aria-label="Close review preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 pr-8 pt-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#0D0D0E] bg-[#0D0D0E] font-display text-sm font-extrabold text-white">
                {selectedReview.authorName
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#0D0D0E]">
                  {selectedReview.authorName}
                </div>
                <div className="text-xs text-[#64666b]">{selectedReview.authorRole}</div>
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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D0D0E]/25 bg-[#f7f7f8] px-2.5 py-0.5 text-[11px] font-bold text-[#0D0D0E]">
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

            <p className="text-sm leading-relaxed text-[#212224] bg-[#f7f7f8] rounded-xl border border-[#0D0D0E]/15 p-4">
              &ldquo;{selectedReview.comment}&rdquo;
            </p>

            <div className="flex items-center justify-between text-[11px] text-[#6b7280] pt-1">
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

      {/* Write a Customer Review Modal (Goes to Admin Approval Queue!) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[125] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-fade-scale my-auto relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#0D0D0E] bg-white text-[#0D0D0E] shadow-[8px_8px_0px_#0D0D0E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-[1.5px] border-[#0D0D0E] bg-[#0D0D0E] px-5 py-4 text-white">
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
                  <p className="text-[11px] text-[#bfbfbf]">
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
                  <h4 className="font-display text-base font-extrabold text-[#0D0D0E]">
                    Thank You for Reviewing {siteContent.storeName}!
                  </h4>
                  <p className="text-xs text-[#52545a] leading-relaxed">
                    Your review has been sent to our Admin team for approval and will appear in our
                    showcase shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="mt-2 rounded-xl border-[1.5px] border-[#0D0D0E] bg-[#D91A1A] hover:bg-[#0D0D0E] px-6 py-2.5 text-xs font-extrabold text-white shadow-[3px_3px_0px_#0D0D0E] transition cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div className="rounded-xl border border-[#D91A1A] bg-red-50 px-3 py-2 text-xs font-semibold text-[#B41C1C]">
                      {submitError}
                    </div>
                  )}

                  {/* Interactive Star Rating */}
                  <div>
                    <label className="block text-xs font-extrabold text-[#0D0D0E] mb-1.5">
                      Your Rating *
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border-[1.5px] border-[#0D0D0E]/25 bg-[#f7f7f8] px-3.5 py-2.5">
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
                      <span className="ml-auto text-xs font-extrabold text-[#0D0D0E]">
                        {RATING_LABELS[hoverRating || rating]}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#0D0D0E] mb-1">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g. Kasun Perera"
                        className="w-full rounded-xl border-[1.5px] border-[#0D0D0E]/25 bg-white px-3 py-2 text-xs text-[#0D0D0E] placeholder:text-[#9ca3af] focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-[#0D0D0E] mb-1">
                        City / Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        placeholder="e.g. Negombo · Engineer"
                        className="w-full rounded-xl border-[1.5px] border-[#0D0D0E]/25 bg-white px-3 py-2 text-xs text-[#0D0D0E] placeholder:text-[#9ca3af] focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#0D0D0E] mb-1">
                      Your Review *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Tell others about our products, Arduino/electronics stock, delivery, or AC service..."
                      className="w-full rounded-xl border-[1.5px] border-[#0D0D0E]/25 bg-white px-3 py-2 text-xs text-[#0D0D0E] placeholder:text-[#9ca3af] focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#0D0D0E] bg-[#D91A1A] hover:bg-[#0D0D0E] disabled:opacity-60 px-5 py-3 text-xs font-extrabold text-white shadow-[3px_3px_0px_#0D0D0E] transition cursor-pointer"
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
