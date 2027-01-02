"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useMemo } from "react";
import Link from "next/link";
import { Sparkles, MessageCircle, ArrowRight, Gift } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function OffersPage() {
  const { products, christmasPopup, siteContent } = useStore();
  const offersLive = Boolean(christmasPopup.enabled);

  // Strictly show products selected by Admin ONLY while an Offer Campaign is LIVE
  const offerProducts = useMemo(
    () => (offersLive ? products.filter((p) => p.status === "active" && p.christmasDeal) : []),
    [products, offersLive]
  );

  const whatsappHref = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    `Hello Hands Holding! 👋 I'm browsing your store and would like to inquire about your latest electronics prices & deals.`
  );

  // When all offers are Paused / On Hold, hide banner and deals completely
  if (!offersLive) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 sm:py-20">
        <div className="techno-card rounded-3xl p-8 sm:p-14 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200 text-slate-500">
            <Gift className="h-8 w-8" />
          </div>
          <span className="inline-block rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-widest text-slate-600">
            Storefront Promotions
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b0d12]">
            No Active Special Offers Right Now
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            Our seasonal offer campaign is currently paused. Browse our full item-coded catalog for
            competitive everyday showroom prices on Arduino, ESP32, LED lighting, tools &amp; SHARP
            air conditioners.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b0d12] hover:bg-[#D91A1A] px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-md transition"
            >
              <span>Browse Complete Shop</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-6 py-3 text-xs sm:text-sm font-bold text-white transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1800px] lg:px-8 px-3 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12">
      {/* FULL UPLOADED PROMOTIONAL OFFER BANNER (Cleanly Blended, Zero Coupons) */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-800/80 bg-[#0b0809] text-white shadow-2xl">
        {!christmasPopup.showOverlayText ? (
          // Pure Full Banner Mode (for custom uploaded designed flyer/poster)
          <div className="relative bg-[#0b0809]">
            <OptimizedImage
              src={christmasPopup.bannerImage || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp"}
              alt={christmasPopup.title || "Special Offers Banner"}
              className="w-full max-h-[520px] object-contain mx-auto"
            />
          </div>
        ) : (
          // Blended Full Banner with Heading, Discount Highlight & CTA
          <div className="relative min-h-[260px] sm:min-h-[340px] flex items-end">
            <OptimizedImage
              src={christmasPopup.bannerImage || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp"}
              alt={christmasPopup.title || "Special Offers Banner"}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0E] via-[#462022]/75 to-[#212224]/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0E]/90 via-[#212224]/45 to-transparent" />

            <div className="relative z-10 w-full p-5 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="max-w-2xl space-y-2.5 sm:space-y-3">
                {christmasPopup.badgeText && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff4d5a]/45 bg-[#E11D2E]/20 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-rose-100 backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{christmasPopup.badgeText}</span>
                  </span>
                )}
                <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
                  {christmasPopup.title}{" "}
                  {christmasPopup.highlightText && (
                    <span className="block sm:inline bg-gradient-to-r from-[#ff6b78] via-[#ffb3ba] to-white bg-clip-text text-transparent">
                      {christmasPopup.highlightText}
                    </span>
                  )}
                </h1>
                {christmasPopup.subtitle && (
                  <p className="text-xs sm:text-base text-white/85 leading-relaxed">
                    {christmasPopup.subtitle}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <a
                  href="#offer-products"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-lg transition"
                >
                  <span>Shop Deals Below</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3 text-xs sm:text-sm font-bold text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Deals</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ADMIN-SELECTED SPECIAL OFFER PRODUCTS SECTION */}
      <section id="offer-products">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#D91A1A]">
              <Gift className="h-3.5 w-3.5" />
              <span>Handpicked Storefront Deals</span>
            </span>
            <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-[#0b0d12]">
              Special Offer Products ({offerProducts.length})
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#D91A1A] transition"
          >
            <span>Explore Full Shop</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {offerProducts.length === 0 ? (
          <div className="techno-card rounded-3xl p-12 text-center space-y-3">
            <Gift className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="font-display text-lg font-bold text-[#0b0d12]">
              New special offers coming soon
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Browse our full catalog for genuine LED lighting, SHARP air conditioners, welding
              equipment, and Arduino robotics kits.
            </p>
            <Link
              href="/shop"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#0b0d12] hover:bg-[#D91A1A] px-6 py-3 text-xs font-extrabold text-white transition"
            >
              <span>Browse All Products</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {offerProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
