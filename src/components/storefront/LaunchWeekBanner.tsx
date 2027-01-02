"use client";

import React, { useEffect, useState } from "react";
import { Heart, MessageCircle, PartyPopper, Sparkles, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

interface LaunchWeekBannerProps {
  enabled: boolean;
  engagementEnabled: boolean;
  badgeText: string;
  title: string;
  message: string;
  storeName: string;
  hidden?: boolean;
}

const DISMISS_KEY = "hh_launch_week_banner_dismissed_v1";

export function LaunchWeekBanner({
  enabled,
  engagementEnabled,
  badgeText,
  title,
  message,
  storeName,
  hidden = false,
}: LaunchWeekBannerProps) {
  const [scrolledEnough, setScrolledEnough] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [cookieBlocking, setCookieBlocking] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const [pageLikes, setPageLikes] = useState<number>(0);

  // Check session dismiss status & cookie consent status once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const wasDismissed = window.sessionStorage.getItem(DISMISS_KEY) === "1";
      setDismissed(wasDismissed);
      const hasCookieChoice =
        Boolean(window.localStorage.getItem("hh_cookie_consent_v1")) ||
        document.cookie.includes("hh_cookie_consent=");
      if (!hasCookieChoice) setCookieBlocking(true);
    } catch {
      setDismissed(false);
    }
    const onCookieState = (ev: Event) => {
      const detail = (ev as CustomEvent<{ visible?: boolean }>).detail;
      if (typeof detail?.visible === "boolean") {
        setCookieBlocking(detail.visible);
      }
    };
    window.addEventListener("hh:cookie-banner-state", onCookieState);
    return () => window.removeEventListener("hh:cookie-banner-state", onCookieState);
  }, []);

  // Reveal smoothly only after the visitor starts scrolling down (~240px)
  useEffect(() => {
    if (!enabled || dismissed) return;
    const onScroll = () => {
      const y = window.scrollY || 0;
      if (y > 240) {
        setScrolledEnough(true);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled, dismissed]);

  // Listen to live like-count updates broadcast by EngagementRail
  useEffect(() => {
    const onState = (ev: Event) => {
      const detail = (ev as CustomEvent<{ pageLikes?: number; hasLiked?: boolean }>).detail;
      if (!detail) return;
      if (typeof detail.pageLikes === "number") setPageLikes(detail.pageLikes);
      if (typeof detail.hasLiked === "boolean") setHasLiked(detail.hasLiked);
    };
    window.addEventListener("hh:engagement-state", onState);
    return () => window.removeEventListener("hh:engagement-state", onState);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage error
    }
  };

  const handleLike = () => {
    window.dispatchEvent(new CustomEvent("hh:trigger-page-like"));
  };

  const handleOpenFeedback = () => {
    window.dispatchEvent(new CustomEvent("hh:open-engagement-comments"));
  };

  const handleShareFriend = () => {
    const url = typeof window !== "undefined" ? window.location.href : "https://handsholding.lk";
    const text = `🎉 ${storeName} just launched their brand-new website! Check out genuine electronics, Arduino & robotics components, LED & solar lighting, SHARP ACs & more in Negombo — thought this would be super useful for you:\n\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  if (!enabled || dismissed || !scrolledEnough || hidden || cookieBlocking) return null;

  return (
    <aside
      aria-label="Launching Week Feedback Banner"
      className="animate-fade-scale fixed bottom-[72px] left-2.5 right-[64px] md:bottom-5 md:left-5 md:right-auto z-40 md:w-[405px] max-w-[440px]"
    >
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/45 bg-gradient-to-br from-[#1c1113]/96 via-[#120c0d]/96 to-[#211119]/96 p-3.5 sm:p-4 text-white shadow-[0_22px_50px_-10px_rgba(0,0,0,0.78)] backdrop-blur-xl">
        {/* Neon Gold -> Crimson -> Electric Sky Top Shimmer Rail */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#f59e0b] via-[#FF2636] to-[#0ea5e9]"
        />

        {/* Ambient Warm Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#E11D2E]/22 blur-2xl"
        />

        <div className="relative z-10 space-y-2.5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-gradient-to-r from-amber-400/22 to-rose-500/20 px-2.5 py-0.5 text-[10px] font-mono font-extrabold uppercase tracking-[0.14em] text-amber-200">
              <PartyPopper className="h-3 w-3 text-amber-300 shrink-0" />
              <span>{badgeText || "LAUNCHING WEEK!!"}</span>
              <Sparkles className="h-2.5 w-2.5 text-[#ff6b78] shrink-0" />
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss Launching Week banner"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/8 hover:bg-[#E11D2E] hover:border-[#E11D2E] text-slate-300 hover:text-white transition cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Copy */}
          <div>
            <h3 className="font-display text-xs sm:text-sm font-extrabold text-white leading-snug">
              {title || "We Need Your Help to Improve Our Website!"}
            </h3>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-300 leading-relaxed">
              {message ||
                "Take a look around, tap Like, share your thoughts & suggestions with us, and share this website with a useful friend of yours!"}
            </p>
          </div>

          {/* Direct One-Click Action Bar */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {engagementEnabled && (
              <>
                <button
                  type="button"
                  onClick={handleLike}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                    hasLiked
                      ? "bg-gradient-to-r from-[#E11D2E] to-[#B01220] text-white shadow-[0_6px_16px_-4px_rgba(225,29,46,0.6)]"
                      : "border border-rose-400/45 bg-rose-500/18 hover:bg-gradient-to-r hover:from-[#E11D2E] hover:to-[#B01220] text-rose-100 hover:text-white"
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${hasLiked ? "fill-white text-white" : "text-rose-300"}`}
                  />
                  <span>{hasLiked ? "Liked" : "Like"}</span>
                  {pageLikes > 0 && (
                    <span className="rounded-md bg-black/25 px-1.5 py-0.2 font-mono text-[10px]">
                      {pageLikes}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenFeedback}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#0ea5e9] hover:to-[#3b82f6] px-3 py-1.5 text-[11px] font-extrabold text-white shadow-[0_6px_16px_-4px_rgba(14,165,233,0.5)] transition cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Share Thoughts</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleShareFriend}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#059669] hover:from-[#22c55e] hover:to-[#10b981] px-3 py-1.5 text-[11px] font-extrabold text-white shadow-[0_6px_16px_-4px_rgba(22,163,74,0.5)] transition cursor-pointer"
            >
              <FaWhatsapp className="h-3.5 w-3.5" />
              <span>Share with a Friend</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
