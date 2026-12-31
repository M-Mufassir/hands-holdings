"use client";

import React from "react";
import Link from "next/link";
import { ShoppingCart, Eye, MessageCircle, Star, ShieldCheck, Plus } from "lucide-react";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatLKR,
  getDiscountPercent,
} from "@/lib/utils";
import { resolveBadgeClass } from "@/lib/category-tree";

interface ProductCardProps {
  product: Product;
  layout?: "grid" | "list" | "showcase";
}

export function ProductCard({ product, layout = "grid" }: ProductCardProps) {
  const { addToCart, setQuickViewProduct, siteContent, christmasPopup, createOrder } = useStore();
  const isPriceOnRequest = Boolean(product.priceOnRequest);
  const discountPct = isPriceOnRequest
    ? 0
    : getDiscountPercent(product.priceLKR, product.compareAtLKR);
  const offersLive = Boolean(christmasPopup.enabled);
  const rawBadge = product.badge === "2 Year Warranty" ? "" : product.badge || "";
  const isOfferBadge =
    rawBadge.toLowerCase().includes("offer") || rawBadge.toLowerCase().includes("christmas");
  const visibleBadge = isOfferBadge
    ? offersLive && product.christmasDeal
      ? rawBadge
      : ""
    : rawBadge || (offersLive && product.christmasDeal ? "Special Offer" : "");
  const badgeColorClass = resolveBadgeClass(visibleBadge, siteContent.productSettings?.badges);

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const order = createOrder({
      source: "whatsapp",
      customerName: "WhatsApp Product Inquiry",
      phone: "Direct WhatsApp Chat",
      address: "Confirming delivery via WhatsApp",
      city: "Negombo",
      district: "Negombo / Gampaha",
      deliveryMethod: "delivery",
      paymentMethod: "COD",
      isPriceRequest: isPriceOnRequest,
      paymentStatus: isPriceOnRequest ? "awaiting_quote" : "pending",
      items: [
        {
          productId: product.id,
          itemCode: product.itemCode,
          sku: product.sku,
          name: product.name,
          image: product.images[0],
          priceLKR: isPriceOnRequest ? 0 : product.priceLKR,
          priceOnRequest: isPriceOnRequest,
          quantity: 1,
        },
      ],
      subtotalLKR: isPriceOnRequest ? 0 : product.priceLKR,
      discountLKR: 0,
      deliveryFeeLKR: siteContent.deliveryRates.negombo,
      totalLKR: isPriceOnRequest ? 0 : product.priceLKR + siteContent.deliveryRates.negombo,
    });
    const url = buildWhatsAppUrl(
      siteContent.whatsappNumber,
      `${buildProductWhatsAppMessage(product, 1, "Negombo / Gampaha", "delivery")}\n\nOrder Ref: ${order.orderNumber}`
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (layout === "list") {
    return (
      <div className="techno-card group flex flex-col sm:flex-row gap-4 sm:gap-5 rounded-xl p-3.5 sm:p-4">
        <Link
          href={`/shop/${product.slug}`}
          className="product-stage-bg relative h-44 sm:h-40 sm:w-44 shrink-0 overflow-hidden rounded-xl border border-slate-300/70"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain p-2.5 transition duration-500 group-hover:scale-105"
          />
          {visibleBadge && (
            <span
              className={`absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow ${badgeColorClass}`}
            >
              {visibleBadge}
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="rounded bg-red-100/90 border border-red-200 px-1.5 py-0.5 font-bold uppercase tracking-wider text-[#b91c1c] text-[10px]">
                {product.brand}
              </span>
              {product.itemCode && (
                <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  CODE: {product.itemCode}
                </span>
              )}
              <span className="font-mono text-slate-500">{product.sku}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" /> {product.rating}
              </span>
            </div>
            <Link
              href={`/shop/${product.slug}`}
              className="mt-1.5 block font-display text-base sm:text-lg font-bold text-[#0a0e16] hover:text-[#d4181f] transition"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 line-clamp-2">
              {product.shortDescription}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>{product.warranty}</span>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-300/70">
            <div className="flex items-baseline gap-2.5">
              {isPriceOnRequest ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                  Price on Request
                </span>
              ) : (
                <>
                  <span className="font-mono text-lg sm:text-xl font-extrabold text-[#0a0e16]">
                    {formatLKR(product.priceLKR)}
                  </span>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                    <span className="font-mono text-xs text-slate-400 line-through">
                      {formatLKR(product.compareAtLKR)}
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuickViewProduct(product)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Quick View</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{isPriceOnRequest ? "Ask Price" : "WhatsApp"}</span>
              </button>
              <button
                type="button"
                onClick={() => addToCart(product.id, 1, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>{isPriceOnRequest ? "Add to Quote" : "Add to Cart"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "showcase") {
    return (
      <div className="techno-card group relative flex flex-col overflow-hidden rounded-2xl p-2.5 sm:p-3 sm:hover:-translate-y-1">
        {/* Clean Pure-White Studio Product Frame */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
          <Link href={`/shop/${product.slug}`} className="block h-full w-full">
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain p-3 sm:p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-106"
            />
          </Link>

          {discountPct > 0 ? (
            <span className="absolute left-2 top-2 rounded-md bg-[#c8161d] px-2 py-0.5 font-mono text-[10px] font-extrabold text-white shadow-xs">
              -{discountPct}%
            </span>
          ) : visibleBadge ? (
            <span
              className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${badgeColorClass}`}
            >
              {visibleBadge}
            </span>
          ) : null}

          {product.itemCode && (
            <span className="absolute right-2 top-2 rounded-md bg-slate-100/95 border border-slate-200/80 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-600">
              #{product.itemCode}
            </span>
          )}

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view product"
            title="Quick View"
            className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 border border-slate-200 text-slate-700 shadow-sm opacity-0 translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#0e1116] hover:text-white cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Minimal Editorial Footer with Signature Quick-Add '+' Button */}
        <div className="flex flex-1 flex-col pt-3 px-1">
          <Link
            href={`/shop/${product.slug}`}
            className="font-display text-xs sm:text-[13.5px] font-bold text-[#0e1116] leading-snug line-clamp-2 hover:text-[#c8161d] transition min-h-[36px]"
          >
            {product.name}
          </Link>

          <div className="mt-auto pt-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              {isPriceOnRequest ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-900">
                    Price on Request
                  </span>
                  <div className="mt-1 text-[10px] font-medium text-slate-400 leading-none truncate">
                    {product.brand}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-mono text-sm sm:text-[15px] font-extrabold text-[#0e1116] leading-none">
                    {formatLKR(product.priceLKR)}
                  </div>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR ? (
                    <div className="mt-1 font-mono text-[10px] sm:text-[11px] text-slate-400 line-through leading-none">
                      {formatLKR(product.compareAtLKR)}
                    </div>
                  ) : (
                    <div className="mt-1 text-[10px] font-medium text-slate-400 leading-none truncate">
                      {product.brand}
                    </div>
                  )}
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => addToCart(product.id, 1, true)}
              title="Add to Cart"
              aria-label={`Add ${product.name} to cart`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0e1116] hover:bg-[#c8161d] text-white shadow-sm transition active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="techno-card group relative flex flex-col overflow-hidden rounded-2xl sm:hover:-translate-y-1.5">
      {/* Subtle Neon Top Accent Reveal on Hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-[#ff2e54] via-[#a855f7] to-[#22d3ee] transition-transform duration-300 group-hover:scale-x-100"
      />
      {/* Product Stage — Seamless Pure-White Studio Backdrop with Smooth Zoom */}
      <div className="product-stage-bg relative aspect-square sm:aspect-[4/3] overflow-hidden border-b border-slate-100">
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-3 sm:p-4 mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-110"
          />
        </Link>

        {/* Badges */}
        {visibleBadge && (
          <span
            className={`absolute left-2 top-2 sm:left-3 sm:top-3 inline-flex items-center rounded-md sm:rounded-lg px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-md max-w-[68%] truncate ${badgeColorClass}`}
          >
            {visibleBadge}
          </span>
        )}

        {discountPct > 0 && (
          <span className="absolute right-2 top-2 sm:right-3 sm:top-3 rounded-md sm:rounded-lg bg-[#d4181f] px-1.5 sm:px-2 py-0.5 font-mono text-[10px] sm:text-[11px] font-extrabold text-white shadow-md ring-1 ring-white/25">
            -{discountPct}%
          </span>
        )}

        {/* Quick View Button */}
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-white/95 text-slate-800 shadow-md border border-slate-300 opacity-95 sm:opacity-0 sm:translate-y-2 transition-all group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#0a0e16] hover:text-white hover:border-[#0a0e16] cursor-pointer"
          aria-label="Quick view product"
          title="Quick View & Express Order"
        >
          <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </button>
      </div>

      {/* Shaded Details Body */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
          <div className="flex items-center gap-1 min-w-0">
            <span className="rounded bg-red-50 border border-red-200/80 px-1.5 py-0.5 font-bold uppercase tracking-wider text-[#c4141b] truncate max-w-[95px]">
              {product.brand}
            </span>
            {product.itemCode && (
              <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-white shrink-0">
                #{product.itemCode}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-0.5 font-bold text-slate-700 shrink-0">
            <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-amber-400 text-amber-500" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/shop/${product.slug}`}
          className="mt-1.5 font-display text-[13px] sm:text-[15px] font-bold text-[#0a0e16] leading-snug line-clamp-2 hover:text-[#d4181f] transition"
        >
          {product.name}
        </Link>

        <p className="mt-1 hidden sm:line-clamp-2 text-xs text-slate-600 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        {/* Price + Stock */}
        <div className="mt-auto pt-2.5 sm:pt-3.5 flex flex-wrap items-end justify-between gap-1">
          <div className="min-w-0">
            {isPriceOnRequest ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/90 bg-gradient-to-r from-amber-50 to-orange-50 px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide text-amber-900 shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                <span>Price on Request</span>
              </div>
            ) : (
              <>
                <div className="font-mono text-sm sm:text-lg font-extrabold text-[#0a0e16] leading-none">
                  {formatLKR(product.priceLKR)}
                </div>
                {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                  <div className="mt-0.5 font-mono text-[10px] sm:text-xs text-slate-500 line-through">
                    {formatLKR(product.compareAtLKR)}
                  </div>
                )}
              </>
            )}
          </div>
          <span
            className={`hidden sm:inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              product.stock > 5
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : product.stock > 0
                ? "bg-amber-50 border-amber-200 text-amber-800"
                : "bg-slate-100 border-slate-300 text-slate-700"
            }`}
          >
            {product.stock > 5
              ? "In Stock"
              : product.stock > 0
              ? `Only ${product.stock}`
              : "Pre-Order"}
          </span>
        </div>

        {/* Action Row */}
        <div className="mt-2.5 sm:mt-3.5 grid grid-cols-[1fr_auto] gap-1.5 sm:gap-2 pt-2.5 sm:pt-3 border-t border-slate-300/70">
          <button
            type="button"
            onClick={() => addToCart(product.id, 1, true)}
            className="flex items-center justify-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-2 sm:px-3 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold text-white shadow-sm transition cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">{isPriceOnRequest ? "Quote" : "Add"}</span>
            <span className="hidden sm:inline">
              {isPriceOnRequest ? "Request Price" : "Add to Cart"}
            </span>
          </button>
          <button
            type="button"
            onClick={handleWhatsAppClick}
            title="Instant WhatsApp Direct Order"
            aria-label="Order via WhatsApp"
            className="flex items-center justify-center rounded-lg sm:rounded-xl bg-[#16a34a]/12 hover:bg-[#16a34a] text-[#15803d] hover:text-white border border-[#16a34a]/40 px-2.5 sm:px-3 py-2 sm:py-2.5 transition cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
