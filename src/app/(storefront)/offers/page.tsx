"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Sparkles, MessageCircle, ArrowRight, Gift } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function OffersPage() {
  const { products, christmasPopup, siteContent } = useStore();

  // Strictly show products selected by Admin for the Offers section
  const offerProducts = useMemo(
    () => products.filter((p) => p.status === "active" && p.christmasDeal),
    [products]
  );

  const whatsappHref = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    `Hello Hands Holding! 👋 I'm browsing your Special Offers page and would like to inquire about your current deals.`
  );

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12">
      {/* FULL UPLOADED PROMOTIONAL OFFER BANNER (Cleanly Blended, Zero Coupons) */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-800/80 bg-[#0d1117] text-white shadow-2xl">
        {!christmasPopup.showOverlayText ? (
          // Pure Full Banner Mode (for custom uploaded designed flyer/poster)
          <div className="relative bg-[#0a0d12]">
            <img
              src={christmasPopup.bannerImage || "/images/banners/christmas-holiday-offer.webp"}
              alt={christmasPopup.title || "Special Offers Banner"}
              className="w-full max-h-[520px] object-contain mx-auto"
            />
          </div>
        ) : (
          // Blended Full Banner with Heading, Discount Highlight & CTA
          <div className="relative min-h-[260px] sm:min-h-[340px] flex items-end">
            <img
              src={christmasPopup.bannerImage || "/images/banners/christmas-holiday-offer.webp"}
              alt={christmasPopup.title || "Special Offers Banner"}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090d12] via-[#091612]/72 to-[#091612]/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090d12]/85 via-[#090d12]/35 to-transparent" />

            <div className="relative z-10 w-full p-5 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="max-w-2xl space-y-2.5 sm:space-y-3">
                {christmasPopup.badgeText && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c56b]/40 bg-[#e8c56b]/15 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#f8df9b] backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{christmasPopup.badgeText}</span>
                  </span>
                )}
                <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
                  {christmasPopup.title}{" "}
                  {christmasPopup.highlightText && (
                    <span className="block sm:inline bg-gradient-to-r from-[#f8df9b] via-[#e4b952] to-[#f9e7b2] bg-clip-text text-transparent">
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
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
              <Gift className="h-3.5 w-3.5" />
              <span>Handpicked Storefront Deals</span>
            </span>
            <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-[#0d1117]">
              Special Offer Products ({offerProducts.length})
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0d1117] hover:text-[#d4181f] transition"
          >
            <span>Explore Full Shop</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {offerProducts.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3">
            <Gift className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="font-display text-lg font-bold text-[#0d1117]">
              New seasonal offers coming soon
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Browse our full catalog for genuine LED lighting, SHARP air conditioners, welding
              equipment, and Arduino robotics kits.
            </p>
            <Link
              href="/shop"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#0d1117] px-6 py-3 text-xs font-bold text-white"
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
