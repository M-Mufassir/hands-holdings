"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React from "react";
import Link from "next/link";
import { ShoppingCart, Eye, MessageCircle, Star, ShieldCheck } from "lucide-react";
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
      <div className="techno-card group relative flex h-full flex-col sm:flex-row gap-4 sm:gap-5 rounded-2xl p-3.5 sm:p-4 overflow-hidden">
        <Link
          href={`/shop/${product.slug}`}
          className="product-stage-bg relative h-44 sm:h-40 sm:w-44 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10"
        >
          <OptimizedImage
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-2.5 mix-blend-multiply transition duration-300 group-hover:scale-106"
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
              <span className="rounded-md bg-rose-500/15 border border-rose-300/20 px-2 py-0.5 font-bold uppercase tracking-wider text-rose-200 text-[10px]">
                {product.brand}
              </span>
              {product.itemCode && (
                <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                  CODE: {product.itemCode}
                </span>
              )}
              <span className="font-mono text-slate-500">{product.sku}</span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {product.rating}
              </span>
            </div>
            <Link
              href={`/shop/${product.slug}`}
              className="mt-1.5 block font-display text-base sm:text-lg font-extrabold text-white hover:text-[#ff8b92] transition"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 line-clamp-2">
              {product.shortDescription}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
              <span>{product.warranty}</span>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            <div className="flex items-baseline gap-2.5">
              {isPriceOnRequest ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/25 bg-rose-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-rose-200">
                  <span className="h-2 w-2 rounded-full bg-[#D91A1A]" />
                  Price on Request
                </span>
              ) : (
                <>
                  <span className="font-mono text-lg sm:text-xl font-extrabold text-white">
                    {formatLKR(product.priceLKR)}
                  </span>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                    <span className="font-mono text-xs text-slate-500 line-through">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] hover:bg-white/[0.12] px-3 py-2 text-xs font-bold text-slate-200 transition cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Quick View</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#059669] hover:brightness-110 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{isPriceOnRequest ? "Ask Price" : "WhatsApp"}</span>
              </button>
              <button
                type="button"
                onClick={() => addToCart(product.id, 1, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition cursor-pointer"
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

  const priceBlock = isPriceOnRequest ? (
    <span className="text-[12px] sm:text-[13px] font-bold text-[#9d1017]">Price on request</span>
  ) : (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-mono text-base sm:text-lg font-extrabold text-[#140c0e]">
        {formatLKR(product.priceLKR)}
      </span>
      {product.compareAtLKR && product.compareAtLKR > product.priceLKR ? (
        <span className="font-mono text-[11px] text-[#75696b] line-through">
          {formatLKR(product.compareAtLKR)}
        </span>
      ) : null}
    </span>
  );

  const stockLabel =
    product.stock > 5 ? "In stock" : product.stock > 0 ? `Only ${product.stock} left` : "Pre-order";

  const showcase = layout === "showcase";

  return (
    <div className="techno-card hh-tile group relative flex h-full flex-col">
      <div className={`product-stage-bg hh-zoom relative ${showcase ? "aspect-square" : "aspect-[5/4]"}`}>
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          <OptimizedImage
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3 mix-blend-multiply"
          />
        </Link>

        {discountPct > 0 ? (
          <span className="absolute left-0 top-3 bg-[#d71920] px-2.5 py-1 font-mono text-[11px] font-bold text-white">
            -{discountPct}%
          </span>
        ) : visibleBadge ? (
          <span className="absolute left-0 top-3 max-w-[70%] truncate bg-[#0e0809] px-2.5 py-1 text-[10px] font-bold text-white">
            {visibleBadge}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          aria-label={`Quick view ${product.name}`}
          className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-center gap-2 bg-[#0e0809]/92 text-xs font-bold text-white transition-transform duration-300 translate-y-full group-hover:translate-y-0 focus-visible:translate-y-0 cursor-pointer max-sm:left-auto max-sm:w-9 max-sm:h-9 max-sm:translate-y-0"
        >
          <Eye className="h-4 w-4" />
          <span className="hidden sm:inline">Quick view</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#75696b]">
          <span className="truncate">
            {product.brand}
            {product.itemCode ? <span className="font-mono"> / #{product.itemCode}</span> : null}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#140c0e]">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/shop/${product.slug}`}
          className="mt-1.5 line-clamp-2 min-h-[2.6em] font-display text-[13px] sm:text-[15px] font-bold leading-snug text-[#140c0e] hover:text-[#d71920] transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3">
          {priceBlock}
          <div className="mt-0.5 text-[11px] text-[#75696b]">{stockLabel}</div>
        </div>

        <div className="mt-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => addToCart(product.id, 1, true)}
            aria-label={`Add ${product.name} to cart`}
            className="hh-btn !min-h-10 flex-1 !px-2 !text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add to cart</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsAppClick}
            aria-label={`Ask about ${product.name} on WhatsApp`}
            className="flex w-10 items-center justify-center text-[#15803d] shadow-[inset_0_0_0_1.5px_#e6e1e1] hover:bg-[#16a34a] hover:text-white transition-colors cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
