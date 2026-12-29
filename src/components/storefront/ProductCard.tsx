"use client";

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

interface ProductCardProps {
  product: Product;
  layout?: "grid" | "list";
}

export function ProductCard({ product, layout = "grid" }: ProductCardProps) {
  const { addToCart, setQuickViewProduct, siteContent, christmasPopup, createOrder } = useStore();
  const discountPct = getDiscountPercent(product.priceLKR, product.compareAtLKR);
  const offersLive = Boolean(christmasPopup.enabled);
  const rawBadge = product.badge || "";
  const isOfferBadge =
    rawBadge.toLowerCase().includes("offer") || rawBadge.toLowerCase().includes("christmas");
  const visibleBadge = isOfferBadge
    ? offersLive && product.christmasDeal
      ? rawBadge
      : ""
    : rawBadge || (offersLive && product.christmasDeal ? "Special Offer" : "");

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
      items: [
        {
          productId: product.id,
          itemCode: product.itemCode,
          sku: product.sku,
          name: product.name,
          image: product.images[0],
          priceLKR: product.priceLKR,
          quantity: 1,
        },
      ],
      subtotalLKR: product.priceLKR,
      discountLKR: 0,
      deliveryFeeLKR: siteContent.deliveryRates.negombo,
      totalLKR: product.priceLKR + siteContent.deliveryRates.negombo,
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
          className="product-stage-bg relative h-44 sm:h-40 sm:w-44 shrink-0 overflow-hidden rounded-xl border border-slate-300/70"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain p-2.5 transition duration-500 group-hover:scale-105"
          />
          {visibleBadge && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-[#d4181f] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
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
              <span className="font-mono text-lg sm:text-xl font-extrabold text-[#0a0e16]">
                {formatLKR(product.priceLKR)}
              </span>
              {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                <span className="font-mono text-xs text-slate-400 line-through">
                  {formatLKR(product.compareAtLKR)}
                </span>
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
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => addToCart(product.id, 1, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer"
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

  return (
    <div className="techno-card group relative flex flex-col overflow-hidden rounded-xl sm:rounded-2xl sm:hover:-translate-y-1">
      {/* Subtle Top Accent Bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0d1117] via-slate-400/60 to-[#d4181f]/80 opacity-80 group-hover:opacity-100 transition" />

      {/* Product Stage — Subtle Grid & Radial Spotlight Shading */}
      <div className="product-stage-bg relative aspect-square sm:aspect-[4/3] overflow-hidden border-b border-slate-300/75">
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-2.5 sm:p-3.5 drop-shadow-[0_6px_12px_rgba(15,23,42,0.12)] transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        {visibleBadge && (
          <span
            className={`absolute left-2 top-2 sm:left-3 sm:top-3 inline-flex items-center rounded-md sm:rounded-lg px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white shadow-md max-w-[68%] truncate ${
              visibleBadge.toLowerCase().includes("christmas") ||
              visibleBadge.toLowerCase().includes("offer")
                ? "bg-gradient-to-r from-[#0c3b2e] to-[#15803d] border border-[#e8c56b]/50"
                : visibleBadge.toLowerCase().includes("new")
                ? "bg-[#d4181f]"
                : "bg-[#0a0e16]"
            }`}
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
            <div className="font-mono text-sm sm:text-lg font-extrabold text-[#0a0e16] leading-none">
              {formatLKR(product.priceLKR)}
            </div>
            {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
              <div className="mt-0.5 font-mono text-[10px] sm:text-xs text-slate-500 line-through">
                {formatLKR(product.compareAtLKR)}
              </div>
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
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add to Cart</span>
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
