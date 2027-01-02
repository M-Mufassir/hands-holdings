"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, Sparkles, ArrowRight, MessageCircle, Clock } from "lucide-react";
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
  isPreview?: boolean;
}

export function ChristmasOfferCard({
  config,
  whatsappNumber,
  onClose,
  isPreview = false,
}: PopupContentProps) {
  const [countdown, setCountdown] = useState<Countdown>(() => getRemaining(config.endDate));

  useEffect(() => {
    if (!config.showCountdown) return;
    setCountdown(getRemaining(config.endDate));
    const timer = setInterval(() => {
      setCountdown(getRemaining(config.endDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [config.endDate, config.showCountdown]);

  const whatsappOfferHref = buildWhatsAppUrl(
    whatsappNumber,
    `Hello Hands Holding Orders Desk! 👋 I saw your ${config.title || "Special Offer"} (${
      config.highlightText || "Storefront Deals"
    }) on the website. I'd like to inquire about the offer products!`
  );

  // Mode A: Full Banner Image Only (Merchant uploaded a complete promotional poster)
  if (!config.showOverlayText) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-[#0b0809] shadow-2xl ${
          isPreview ? "max-w-xl" : "max-w-2xl animate-fade-scale"
        }`}
      >
        {onClose && !isPreview && (
          <button
            onClick={onClose}
            aria-label="Close Offer Banner"
            className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition hover:bg-black cursor-pointer border border-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="relative bg-[#0b0809] flex items-center justify-center">
          <OptimizedImage
            src={config.bannerImage || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp"}
            alt={config.title || "Special Offer Banner"}
            className="w-full max-h-[68vh] object-contain"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 border-t border-white/10 bg-[#0b0809] p-4">
          {isPreview ? (
            <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d4181f] px-5 py-3 text-sm font-bold text-white">
              <span>{config.ctaText || "Explore Special Offers"}</span>
              <ArrowRight className="h-4 w-4" />
            </span>
          ) : (
            <Link
              href={config.ctaLink || "/offers"}
              onClick={onClose}
              className="shimmer-hover inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-3 text-sm font-bold text-white transition"
            >
              <span>{config.ctaText || "Explore Special Offers"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <a
            href={whatsappOfferHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3 text-sm font-bold text-white transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>
    );
  }

  // Mode B: Full Banner with Blended Overlay Heading, Subtext & Optional Countdown
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-[#e8c56b]/35 bg-[#0a1310] shadow-2xl text-white ${
        isPreview ? "max-w-xl" : "max-w-2xl animate-fade-scale"
      }`}
    >
      {/* Background Banner Image with Smooth Bottom-Heavy Blend */}
      <div className="absolute inset-0">
        <OptimizedImage
          src={config.bannerImage || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp"}
          alt={config.title || "Special Offer Banner"}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080d0c] via-[#091612]/78 to-[#091612]/40" />
      </div>

      <div className="relative h-1 w-full bg-gradient-to-r from-transparent via-[#e8c56b] to-transparent opacity-80" />

      {onClose && !isPreview && (
        <button
          onClick={onClose}
          aria-label="Close Offer Popup"
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white/90 backdrop-blur-md transition hover:bg-black/75 cursor-pointer border border-white/15"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <div className="relative z-10 p-6 sm:p-8 md:p-9 pt-10 sm:pt-12">
        {config.badgeText && (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e8c56b]/40 bg-[#e8c56b]/15 px-3.5 py-1 text-[11px] font-bold tracking-[0.14em] uppercase text-[#f6d98a] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{config.badgeText}</span>
          </div>
        )}

        <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            {config.title && (
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-[1.1]">
                {config.title}
              </h2>
            )}
            {config.highlightText && (
              <div className="mt-2">
                <span className="bg-gradient-to-r from-[#f8df9b] via-[#e4b952] to-[#f9e7b2] bg-clip-text font-display text-3xl sm:text-4xl font-extrabold text-transparent">
                  {config.highlightText}
                </span>
              </div>
            )}
          </div>

          {config.showCountdown && (
            <div className="shrink-0 self-start sm:self-end rounded-2xl border border-white/15 bg-black/45 px-3 py-2 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#f6d98a]/90 mb-1">
                <Clock className="h-3 w-3" />
                <span>Ends In</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-center">
                {[
                  { label: "D", val: countdown.days },
                  { label: "H", val: countdown.hours },
                  { label: "M", val: countdown.minutes },
                  { label: "S", val: countdown.seconds },
                ].map((t) => (
                  <div
                    key={t.label}
                    className="min-w-[34px] rounded-lg bg-white/10 px-1.5 py-1 border border-white/10"
                  >
                    <div className="text-xs sm:text-sm font-bold text-white leading-none">
                      {String(t.val).padStart(2, "0")}
                    </div>
                    <div className="text-[9px] text-white/60 mt-0.5">{t.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {config.subtitle && (
          <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-white/85 max-w-xl">
            {config.subtitle}
          </p>
        )}

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {isPreview ? (
            <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d4181f] px-5 py-3.5 text-sm font-bold text-white shadow-lg">
              <span>{config.ctaText || "Explore Special Offers"}</span>
              <ArrowRight className="h-4 w-4" />
            </span>
          ) : (
            <Link
              href={config.ctaLink || "/offers"}
              onClick={onClose}
              className="shimmer-hover inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition"
            >
              <span>{config.ctaText || "Explore Special Offers"}</span>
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
            <span>Order on WhatsApp</span>
          </a>
        </div>

        <p className="mt-4 text-center sm:text-left text-[11px] text-white/60">
          Available online &amp; at Hands Holding Showroom — 156/1, Mirigama Road, Deen Junction,
          Negombo.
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
  } = useStore();

  useEffect(() => {
    if (!autoOpen || !hydrated || !christmasPopup.enabled) return;
    try {
      const seen = sessionStorage.getItem("hh_offer_popup_seen_v2");
      if (!seen) {
        const timer = setTimeout(() => {
          setChristmasModalOpen(true);
          sessionStorage.setItem("hh_offer_popup_seen_v2", "1");
        }, 2600);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [autoOpen, hydrated, christmasPopup.enabled, setChristmasModalOpen]);

  if (!christmasModalOpen || !christmasPopup.enabled) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm overflow-y-auto"
      onClick={() => setChristmasModalOpen(false)}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl my-auto">
        <ChristmasOfferCard
          config={christmasPopup}
          whatsappNumber={siteContent.whatsappNumber}
          onClose={() => setChristmasModalOpen(false)}
        />
      </div>
    </div>
  );
}
