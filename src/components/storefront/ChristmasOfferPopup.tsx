"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Sparkles,
  Copy,
  Check,
  ArrowRight,
  Gift,
  MessageCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ChristmasPopupConfig } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/utils";

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getRemaining(endDate: string): Countdown {
  const diff = Math.max(0, new Date(endDate).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

interface PopupContentProps {
  config: ChristmasPopupConfig;
  whatsappNumber: string;
  onClose?: () => void;
  onApplyCode?: (code: string) => void;
  isPreview?: boolean;
}

export function ChristmasOfferCard({
  config,
  whatsappNumber,
  onClose,
  onApplyCode,
  isPreview = false,
}: PopupContentProps) {
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState<Countdown>(() => getRemaining(config.endDate));

  useEffect(() => {
    setCountdown(getRemaining(config.endDate));
    const timer = setInterval(() => {
      setCountdown(getRemaining(config.endDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [config.endDate]);

  const themeOverlay = {
    emerald_gold:
      "from-[#06241b]/95 via-[#092e23]/88 to-[#0b1318]/92 border-[#d4af37]/35",
    crimson_festive:
      "from-[#3a070b]/95 via-[#580c12]/88 to-[#130709]/94 border-[#f5c77e]/35",
    midnight_luxury:
      "from-[#0a1020]/96 via-[#111931]/90 to-[#090d16]/94 border-[#d4af37]/35",
  }[config.theme];

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(config.promoCode).catch(() => {});
    }
    setCopied(true);
    if (onApplyCode) onApplyCode(config.promoCode);
    setTimeout(() => setCopied(false), 2400);
  };

  const whatsappOfferHref = buildWhatsAppUrl(
    whatsappNumber,
    `Hello Hands Holding! 🎄 I saw your ${config.badgeText} (${config.highlightText}) with code ${config.promoCode}. I'd like to claim this Christmas offer!`
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border shadow-2xl text-white ${
        isPreview ? "max-w-xl" : "max-w-2xl animate-fade-scale"
      } ${themeOverlay.split(" ").pop()}`}
    >
      {/* Background luxury festive image */}
      <div className="absolute inset-0">
        <img
          src={config.bannerImage || "/images/banners/christmas-holiday-offer.webp"}
          alt="Christmas Holiday Offer"
          className="h-full w-full object-cover"
        />
        <div className={`absolute inset-0 bg-gradient-to-br ${themeOverlay}`} />
      </div>

      {/* Subtle Golden Top Hairline */}
      <div className="relative h-1 w-full bg-gradient-to-r from-transparent via-[#e8c56b] to-transparent opacity-80" />

      {onClose && !isPreview && (
        <button
          onClick={onClose}
          aria-label="Close Christmas Offer"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 backdrop-blur-md transition hover:bg-white/20 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <div className="relative z-10 p-6 sm:p-8 md:p-9">
        {/* Top festive badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#e8c56b]/40 bg-[#e8c56b]/15 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#f6d98a] backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{config.badgeText}</span>
        </div>

        {/* Headline + Discount Callout */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-[1.1]">
              {config.title}
            </h2>
            <div className="mt-2 inline-flex items-baseline gap-2.5">
              <span className="bg-gradient-to-r from-[#f8df9b] via-[#e4b952] to-[#f9e7b2] bg-clip-text font-display text-3xl sm:text-4xl font-extrabold text-transparent">
                {config.highlightText}
              </span>
              <span className="rounded-md bg-[#d4181f] px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white shadow">
                +{config.discountPercent}% EXTRA CODE
              </span>
            </div>
          </div>

          {/* Live Countdown Timer */}
          <div className="shrink-0 rounded-2xl border border-white/15 bg-black/35 px-3.5 py-2.5 backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#f6d98a]/90 mb-1.5">
              <Clock className="h-3 w-3" />
              <span>Offer Ends In</span>
            </div>
            <div className="flex items-center gap-2 font-mono text-center">
              {[
                { label: "D", val: countdown.days },
                { label: "H", val: countdown.hours },
                { label: "M", val: countdown.minutes },
                { label: "S", val: countdown.seconds },
              ].map((t) => (
                <div
                  key={t.label}
                  className="min-w-[38px] rounded-lg bg-white/10 px-1.5 py-1 border border-white/10"
                >
                  <div className="text-sm sm:text-base font-bold text-white leading-none">
                    {String(t.val).padStart(2, "0")}
                  </div>
                  <div className="text-[9px] text-white/60 mt-0.5">{t.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-white/85 max-w-xl">
          {config.subtitle}
        </p>

        {/* Perks */}
        {config.featuredPerks?.length > 0 && (
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {config.featuredPerks.map((perk, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs sm:text-[13px] text-white/90"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#e8c56b] mt-0.5" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Promo Code Box */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-dashed border-[#e8c56b]/60 bg-black/40 p-3.5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8c56b]/20 text-[#f6d98a]">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-white/65 font-semibold">
                Holiday Voucher Code
              </div>
              <div className="font-mono text-lg font-bold tracking-[0.16em] text-[#f8df9b]">
                {config.promoCode}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-300" />
                <span>Applied &amp; Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy &amp; Apply Code</span>
              </>
            )}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {isPreview ? (
            <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d4181f] px-5 py-3.5 text-sm font-bold text-white shadow-lg">
              <span>{config.ctaText}</span>
              <ArrowRight className="h-4 w-4" />
            </span>
          ) : (
            <Link
              href={config.ctaLink || "/offers"}
              onClick={onClose}
              className="shimmer-hover inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition"
            >
              <span>{config.ctaText}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          <a
            href={whatsappOfferHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Claim on WhatsApp</span>
          </a>
        </div>

        <p className="mt-4 text-center sm:text-left text-[11px] text-white/55">
          Valid online &amp; at Hands Holding Negombo Showroom (156/A, Mirigama Road, Deen Junction).
        </p>
      </div>
    </div>
  );
}

export function ChristmasOfferPopup({ autoOpen = true }: { autoOpen?: boolean } = {}) {
  const {
    hydrated,
    christmasPopup,
    christmasModalOpen,
    setChristmasModalOpen,
    siteContent,
    applyPromoCode,
  } = useStore();

  // Auto-open once per browser session when enabled by Admin
  useEffect(() => {
    if (!autoOpen || !hydrated || !christmasPopup.enabled) return;
    try {
      const seen = sessionStorage.getItem("hh_xmas_popup_seen");
      if (!seen) {
        const timer = setTimeout(() => {
          setChristmasModalOpen(true);
          sessionStorage.setItem("hh_xmas_popup_seen", "1");
        }, 2200);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [hydrated, christmasPopup.enabled, setChristmasModalOpen]);

  if (!christmasModalOpen || !christmasPopup.enabled) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm overflow-y-auto"
      onClick={() => setChristmasModalOpen(false)}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl my-auto">
        <ChristmasOfferCard
          config={christmasPopup}
          whatsappNumber={siteContent.whatsappNumber}
          onClose={() => setChristmasModalOpen(false)}
          onApplyCode={(code) => applyPromoCode(code)}
        />
      </div>
    </div>
  );
}
