"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useEffect, useState } from "react";
import { Cookie, ShieldCheck, X, ChevronDown, ChevronUp } from "lucide-react";

const CONSENT_STORAGE_KEY = "hh_cookie_consent_v1";

type ConsentChoice = "accepted" | "essential";

function persistConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({ choice, updatedAt: new Date().toISOString() })
    );
  } catch {
    // ignore storage quota / private mode
  }
  try {
    document.cookie = `hh_cookie_consent=${choice}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // ignore
  }
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    try {
      const existing = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (existing) return;
      if (document.cookie.includes("hh_cookie_consent=")) return;
    } catch {
      // fall through
    }
    const timer = setTimeout(() => {
      setVisible(true);
      window.dispatchEvent(new CustomEvent("hh:cookie-banner-state", { detail: { visible: true } }));
    }, 850);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const handleChoose = (choice: ConsentChoice) => {
    persistConsent(choice);
    setVisible(false);
    window.dispatchEvent(new CustomEvent("hh:cookie-banner-state", { detail: { visible: false } }));
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie acceptance notice"
      className="animate-fade-scale fixed bottom-[68px] left-3 right-3 md:bottom-5 md:left-5 md:right-auto md:w-[395px] md:max-w-[calc(100vw-220px)] z-50"
    >
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b0809]/95 text-slate-200 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        {/* Top Crimson Accent Hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#d4181f] via-[#ff7a82] to-transparent" />

        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#ff7a82]/40 bg-gradient-to-br from-[#230e13] via-[#120c0d] to-[#0b0809] shadow-sm">
                <OptimizedImage
                  src="/images/brand/hands-holding-icon-dark.webp"
                  alt="Hands Holding"
                  className="h-5.5 w-5.5 object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <Cookie className="h-3.5 w-3.5 text-[#ff7a82]" />
                  <h3 className="font-display text-xs sm:text-sm font-extrabold text-white">
                    Cookies &amp; Privacy
                  </h3>
                </div>
                <p className="text-[10px] font-medium text-slate-400">
                  Hands Holding — www.handsholding.lk
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleChoose("essential")}
              aria-label="Close cookie notice and keep essential cookies only"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-slate-300">
            We use cookies to keep your shopping cart saved, remember delivery preferences, and
            improve your browsing experience on Hands Holding.
          </p>

          {showDetails && (
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 space-y-1.5 text-[11px] text-slate-300">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Essential Cookies:</strong> Required for cart
                  items, checkout district rates, and secure session handling.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Cookie className="h-3.5 w-3.5 text-[#ff7a82] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Experience Preferences:</strong> Remembers your
                  viewed offers and map preferences for faster repeat visits.
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleChoose("accepted")}
              className="flex-1 rounded-xl bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:from-[#e4242b] hover:to-[#c4151c] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-red-950/40 transition cursor-pointer"
            >
              Accept Cookies
            </button>
            <button
              type="button"
              onClick={() => handleChoose("essential")}
              className="rounded-xl border border-white/15 bg-white/8 hover:bg-white/15 px-3.5 py-2 text-xs font-bold text-slate-200 hover:text-white transition cursor-pointer"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-slate-400 hover:text-[#ff9ca0] transition cursor-pointer"
            >
              <span>Details</span>
              {showDetails ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
