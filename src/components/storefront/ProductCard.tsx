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
      <div className="techno-card group flex flex-col sm:flex-row gap-4 sm:gap-5 rounded-2xl p-3.5 sm:p-4">
        <Link
          href={`/shop/${product.slug}`}
          className="product-stage-bg relative h-44 sm:h-40 sm:w-44 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/15"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain p-2.5 mix-blend-multiply transition duration-500 group-hover:scale-106"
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
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="rounded bg-[#D91A1A]/18 border border-[#D91A1A]/40 px-2 py-0.5 font-bold uppercase tracking-wider text-[#ff7a82] text-[10px]">
                {product.brand}
              </span>
              {product.itemCode && (
                <span className="rounded bg-white/10 border border-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  CODE: {product.itemCode}
                </span>
              )}
              <span className="font-mono text-zinc-500">{product.sku}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {product.rating}
              </span>
            </div>
            <Link
              href={`/shop/${product.slug}`}
              className="mt-1.5 block font-display text-base sm:text-lg font-bold text-white hover:text-[#ff6b72] transition"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-xs sm:text-sm text-zinc-400 line-clamp-2">
              {product.shortDescription}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>{product.warranty}</span>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            <div className="flex items-baseline gap-2.5">
              {isPriceOnRequest ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/12 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  Price on Request
                </span>
              ) : (
                <>
                  <span className="font-mono text-lg sm:text-xl font-extrabold text-white">
                    {formatLKR(product.priceLKR)}
                  </span>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                    <span className="font-mono text-xs text-zinc-500 line-through">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/15 px-3 py-2 text-xs font-bold text-zinc-200 cursor-pointer transition"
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#D91A1A] px-4 py-2 text-xs font-extrabold text-[#08090c] hover:text-white shadow-sm transition cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Add to Cart</span>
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
        {/* Pure-White Studio Product Pod Framed Inside Obsidian Card */}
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
            <span className="absolute left-2 top-2 rounded-md bg-[#D91A1A] px-2 py-0.5 font-mono text-[10px] font-extrabold text-white shadow-xs">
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
            <span className="absolute right-2 top-2 rounded-md bg-[#0a0c10]/90 border border-white/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
              #{product.itemCode}
            </span>
          )}

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view product"
            title="Quick View"
            className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#0a0c10]/90 border border-white/20 text-white shadow-sm opacity-0 translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#D91A1A] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Minimal Dark Editorial Footer with Quick-Add '+' Button */}
        <div className="flex flex-1 flex-col pt-3 px-1">
          <Link
            href={`/shop/${product.slug}`}
            className="font-display text-xs sm:text-[13.5px] font-bold text-white leading-snug line-clamp-2 hover:text-[#ff6b72] transition min-h-[36px]"
          >
            {product.name}
          </Link>

          <div className="mt-auto pt-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              {isPriceOnRequest ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/12 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
                    Price on Request
                  </span>
                  <div className="mt-1 text-[10px] font-medium text-zinc-400 leading-none truncate">
                    {product.brand}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-mono text-sm sm:text-[15px] font-extrabold text-white leading-none">
                    {formatLKR(product.priceLKR)}
                  </div>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR ? (
                    <div className="mt-1 font-mono text-[10px] sm:text-[11px] text-zinc-500 line-through leading-none">
                      {formatLKR(product.compareAtLKR)}
                    </div>
                  ) : (
                    <div className="mt-1 text-[10px] font-medium text-zinc-400 leading-none truncate">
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
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white hover:bg-[#D91A1A] text-[#08090c] hover:text-white shadow-sm transition active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="techno-card group relative flex flex-col overflow-hidden rounded-2xl p-2 sm:p-2.5 sm:hover:-translate-y-1.5">
      {/* Precision Crimson-White Laser Beam Reveal on Hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-[#ff2636] via-[#D91A1A] to-white/90 transition-transform duration-300 group-hover:scale-x-100"
      />

      {/* Crisp Pure-White Studio Product Pod Framed Inside Dark Obsidian Card */}
      <div className="product-stage-bg relative aspect-square sm:aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-white/10">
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
            className={`absolute left-2 top-2 sm:left-2.5 sm:top-2.5 inline-flex items-center rounded-md sm:rounded-lg px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-md max-w-[68%] truncate ${badgeColorClass}`}
          >
            {visibleBadge}
          </span>
        )}

        {discountPct > 0 && (
          <span className="absolute right-2 top-2 sm:right-2.5 sm:top-2.5 rounded-md sm:rounded-lg bg-[#D91A1A] px-1.5 sm:px-2 py-0.5 font-mono text-[10px] sm:text-[11px] font-extrabold text-white shadow-md ring-1 ring-white/25">
            -{discountPct}%
          </span>
        )}

        {/* Quick View Button */}
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#090b10]/90 text-white shadow-lg border border-white/20 opacity-95 sm:opacity-0 sm:translate-y-2 transition-all group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#D91A1A] hover:border-[#D91A1A] cursor-pointer"
          aria-label="Quick view product"
          title="Quick View & Request to Buy"
        >
          <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </button>
      </div>

      {/* Dark Smoked-Graphite Details Body */}
      <div className="flex flex-1 flex-col px-1.5 pt-2.5 pb-1 sm:px-2 sm:pt-3.5 sm:pb-1.5">
        <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
          <div className="flex items-center gap-1 min-w-0">
            <span className="rounded bg-[#D91A1A]/18 border border-[#D91A1A]/40 px-1.5 py-0.5 font-bold uppercase tracking-wider text-[#ff7a82] truncate max-w-[95px]">
              {product.brand}
            </span>
            {product.itemCode && (
              <span className="rounded bg-white/10 border border-white/12 px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-zinc-200 shrink-0">
                #{product.itemCode}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-0.5 font-bold text-zinc-300 shrink-0">
            <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/shop/${product.slug}`}
          className="mt-1.5 font-display text-[13px] sm:text-[15px] font-bold text-white leading-snug line-clamp-2 hover:text-[#ff6b72] transition"
        >
          {product.name}
        </Link>

        <p className="mt-1 hidden sm:line-clamp-2 text-xs text-zinc-400 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        {/* Price + Stock */}
        <div className="mt-auto pt-2.5 sm:pt-3.5 flex flex-wrap items-end justify-between gap-1">
          <div className="min-w-0">
            {isPriceOnRequest ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/12 px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span>Price on Request</span>
              </div>
            ) : (
              <>
                <div className="font-mono text-sm sm:text-lg font-extrabold text-white leading-none">
                  {formatLKR(product.priceLKR)}
                </div>
                {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                  <div className="mt-0.5 font-mono text-[10px] sm:text-xs text-zinc-500 line-through">
                    {formatLKR(product.compareAtLKR)}
                  </div>
                )}
              </>
            )}
          </div>
          <span
            className={`hidden sm:inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              product.stock > 5
                ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                : product.stock > 0
                  ? "bg-amber-500/15 border-amber-400/30 text-amber-300"
                  : "bg-white/10 border-white/15 text-zinc-300"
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
        <div className="mt-2.5 sm:mt-3.5 grid grid-cols-[1fr_auto] gap-1.5 sm:gap-2 pt-2.5 sm:pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => addToCart(product.id, 1, true)}
            className="flex items-center justify-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl bg-white hover:bg-[#D91A1A] px-2 sm:px-3 py-2 sm:py-2.5 text-[11px] sm:text-xs font-extrabold text-[#08090c] hover:text-white shadow-sm transition cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add to Cart</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsAppClick}
            title="Instant WhatsApp Inquiry"
            aria-label="Inquire via WhatsApp"
            className="flex items-center justify-center rounded-lg sm:rounded-xl bg-[#16a34a]/18 hover:bg-[#16a34a] text-emerald-400 hover:text-white border border-emerald-500/35 px-2.5 sm:px-3 py-2 sm:py-2.5 transition cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
