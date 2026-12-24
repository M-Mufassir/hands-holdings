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
  const { addToCart, setQuickViewProduct, siteContent, createOrder } = useStore();
  const discountPct = getDiscountPercent(product.priceLKR, product.compareAtLKR);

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
          sku: product.sku,
          name: product.name,
          image: product.images[0],
          priceLKR: product.priceLKR,
          quantity: 1,
        },
      ],
      subtotalLKR: product.priceLKR,
      discountLKR: 0,
      deliveryFeeLKR: 0,
      totalLKR: product.priceLKR,
    });
    const url = buildWhatsAppUrl(
      siteContent.whatsappNumber,
      `${buildProductWhatsAppMessage(product, 1, "Negombo / Gampaha", "delivery")}\n\nOrder Ref: ${order.orderNumber}`
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (layout === "list") {
    return (
      <div className="group flex flex-col sm:flex-row gap-5 rounded-2xl border border-slate-200/90 bg-white p-4 transition-all hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5">
        <Link
          href={`/shop/${product.slug}`}
          className="relative h-48 sm:h-40 sm:w-44 shrink-0 overflow-hidden rounded-xl bg-slate-50 border border-slate-100"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105"
          />
          {product.badge && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-[#d4181f] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {product.badge}
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-bold uppercase tracking-wider text-[#d4181f]">
                {product.brand}
              </span>
              <span>•</span>
              <span className="font-mono">{product.sku}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                <Star className="h-3.5 w-3.5 fill-amber-400" /> {product.rating}
              </span>
            </div>
            <Link
              href={`/shop/${product.slug}`}
              className="mt-1.5 block font-display text-lg font-bold text-[#0d1117] hover:text-[#d4181f] transition"
            >
              {product.name}
            </Link>
            <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
              {product.shortDescription}
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>{product.warranty}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-xl font-extrabold text-[#0d1117]">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Quick View</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => addToCart(product.id, 1, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d1117] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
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
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/8">
      {/* Image Box */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-50 border-b border-slate-100">
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.badge && (
            <span
              className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm ${
                product.badge.toLowerCase().includes("christmas")
                  ? "bg-gradient-to-r from-[#0c3b2e] to-[#166534] border border-[#e8c56b]/40"
                  : product.badge.toLowerCase().includes("new")
                  ? "bg-[#d4181f]"
                  : "bg-[#0d1117]"
              }`}
            >
              {product.badge}
            </span>
          )}
        </div>

        {discountPct > 0 && (
          <span className="absolute right-3 top-3 rounded-lg bg-[#d4181f] px-2 py-0.5 font-mono text-[11px] font-bold text-white shadow-sm">
            -{discountPct}%
          </span>
        )}

        {/* Quick View Hover Button */}
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-slate-700 shadow-md border border-slate-200/80 opacity-95 sm:opacity-0 sm:translate-y-2 transition-all group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#0d1117] hover:text-white cursor-pointer"
          aria-label="Quick view product"
          title="Quick View & Express Order"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold uppercase tracking-wider text-[#d4181f] truncate">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600 shrink-0">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/shop/${product.slug}`}
          className="mt-1.5 font-display text-[15px] font-bold text-[#0d1117] leading-snug line-clamp-2 hover:text-[#d4181f] transition"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        {/* Price + Stock */}
        <div className="mt-3.5 flex items-end justify-between gap-2">
          <div>
            <div className="font-mono text-lg font-extrabold text-[#0d1117] leading-none">
              {formatLKR(product.priceLKR)}
            </div>
            {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
              <div className="mt-0.5 font-mono text-xs text-slate-400 line-through">
                {formatLKR(product.compareAtLKR)}
              </div>
            )}
          </div>
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              product.stock > 5
                ? "bg-emerald-50 text-emerald-700"
                : product.stock > 0
                ? "bg-amber-50 text-amber-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {product.stock > 5 ? "In Stock" : product.stock > 0 ? `Only ${product.stock}` : "Pre-Order"}
          </span>
        </div>

        {/* Action Row */}
        <div className="mt-3.5 grid grid-cols-[1fr_auto] gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => addToCart(product.id, 1, true)}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#0d1117] hover:bg-[#d4181f] px-3 py-2.5 text-xs font-bold text-white transition cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsAppClick}
            title="Instant WhatsApp Direct Order"
            className="flex items-center justify-center gap-1 rounded-xl bg-[#16a34a]/10 hover:bg-[#16a34a] text-[#15803d] hover:text-white border border-[#16a34a]/25 px-3 py-2.5 text-xs font-bold transition cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
