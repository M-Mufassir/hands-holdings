"use client";

import React, { useMemo, useState } from "react";
import { Sparkles, Copy, Check, Tag, Gift } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ChristmasOfferCard } from "@/components/storefront/ChristmasOfferPopup";
import { formatLKR } from "@/lib/utils";

export default function OffersPage() {
  const { offers, products, christmasPopup, siteContent, applyPromoCode } = useStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeOffers = useMemo(() => offers.filter((o) => o.active), [offers]);
  const dealProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.status === "active" &&
          (p.christmasDeal || (p.compareAtLKR && p.compareAtLKR > p.priceLKR))
      ),
    [products]
  );

  const handleCopy = (id: string, code: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    applyPromoCode(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-emerald-800">
          <Sparkles className="h-3.5 w-3.5 text-[#d4181f]" />
          <span>Festive Promotions &amp; Seasonal Discounts</span>
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0d1117]">
          Christmas Mega Offers &amp; Active Voucher Codes
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Copy any active voucher code below to automatically apply it to your shopping cart, or
          shop our specially discounted Christmas bundles.
        </p>
      </div>

      {/* Featured Christmas Banner Card */}
      <div className="flex justify-center">
        <ChristmasOfferCard
          config={christmasPopup}
          whatsappNumber={siteContent.whatsappNumber}
          onApplyCode={(code) => applyPromoCode(code)}
          isPreview={true}
        />
      </div>

      {/* Active Coupon Codes Grid */}
      <section>
        <h2 className="font-display text-2xl font-extrabold text-[#0d1117] mb-6 flex items-center gap-2">
          <Gift className="h-6 w-6 text-[#d4181f]" />
          <span>Active Storefront Vouchers ({activeOffers.length})</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeOffers.map((offer) => {
            const accent = {
              emerald: "from-[#0c3b2e] to-[#08241c] text-emerald-100",
              crimson: "from-[#991b1b] to-[#450a0a] text-red-100",
              obsidian: "from-[#0d1117] to-[#1e293b] text-slate-100",
              amber: "from-[#78350f] to-[#451a03] text-amber-100",
            }[offer.accentColor];

            return (
              <div
                key={offer.id}
                className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${accent} p-6 sm:p-7 shadow-lg`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span className="inline-block rounded-md bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                      {offer.badge} • Valid Until {offer.validUntil}
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-white">
                      {offer.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                      {offer.subtitle}
                    </p>
                  </div>
                  <div className="shrink-0 rounded-2xl bg-white/10 px-3.5 py-2 text-center border border-white/15">
                    <div className="font-display text-xl font-extrabold text-white">
                      {offer.discountType === "percentage"
                        ? `${offer.discountValue}%`
                        : offer.discountType === "fixed"
                        ? formatLKR(offer.discountValue)
                        : "FREE"}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-white/75">
                      {offer.discountType === "free_delivery" ? "Delivery" : "Savings"}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-white/30 bg-black/25 p-3.5">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#f8df9b]" />
                    <span className="font-mono text-base font-bold tracking-widest text-[#f8df9b]">
                      {offer.code}
                    </span>
                    {offer.minOrderLKR > 0 && (
                      <span className="text-[11px] text-white/65">
                        (Min. {formatLKR(offer.minOrderLKR)})
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(offer.id, offer.code)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#0d1117] hover:bg-slate-100 px-4 py-2 text-xs font-bold transition cursor-pointer"
                  >
                    {copiedId === offer.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Applied to Cart</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy &amp; Apply</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Discounted Products Grid */}
      <section>
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#d4181f]">
            Limited Holiday Stock
          </span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
            Featured Deal Products ({dealProducts.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {dealProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
