"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Sparkles, MessageCircle, ArrowRight, Gift } from "lucide-react";
import { PageHero } from "@/components/storefront/PageHero";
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
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200 text-slate-400">
            <Gift className="h-8 w-8" />
          </div>
          <span className="inline-block rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
            Storefront Promotions
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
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
              className="inline-flex items-center gap-2 rounded-xl bg-ink hover:bg-brand px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition"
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
    <div className="wrap space-y-8 pb-10 sm:space-y-12">
      <div className="-mx-4 sm:-mx-6">
        <PageHero
          tone="tangerine"
          image={christmasPopup.bannerImage || undefined}
          title={`${christmasPopup.title} ${christmasPopup.highlightText || ""}`}
          text={christmasPopup.subtitle}
        >
          <a href="#offer-products" className="btn btn-ink">See offer products</a>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-light">Ask on WhatsApp</a>
        </PageHero>
      </div>

      {/* ADMIN-SELECTED SPECIAL OFFER PRODUCTS SECTION */}
      <section id="offer-products">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-xs font-bold text-brand">
              <Gift className="h-3.5 w-3.5" />
              <span>Handpicked Storefront Deals</span>
            </span>
            <h2 className="mt-1 font-display text-xl sm:text-3xl font-bold text-ink">
              Special Offer Products ({offerProducts.length})
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-ink hover:text-brand transition"
          >
            <span>Explore Full Shop</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {offerProducts.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3">
            <Gift className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="font-display text-lg font-bold text-ink">
              New special offers coming soon
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Browse our full catalog for genuine LED lighting, SHARP air conditioners, welding
              equipment, and Arduino robotics kits.
            </p>
            <Link
              href="/shop"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-xs font-bold text-white"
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
