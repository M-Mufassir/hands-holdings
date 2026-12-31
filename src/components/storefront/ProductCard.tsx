"use client";

import React from "react";
import Link from "next/link";
import { Eye, Star, ShieldCheck, Plus } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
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

  const badge = discountPct > 0 ? `${discountPct}% off` : visibleBadge;
  const badgeEl = badge ? (
    <span className={`absolute left-3 top-3 max-w-[70%] truncate rounded-md px-2 py-1 text-xs font-bold ${discountPct > 0 ? "bg-brand text-white" : badgeColorClass}`}>
      {badge}
    </span>
  ) : null;

  const priceEl = isPriceOnRequest ? (
    <p className="text-sm font-bold text-cobalt">Price on request</p>
  ) : (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-lg font-bold">{formatLKR(product.priceLKR)}</span>
      {product.compareAtLKR && product.compareAtLKR > product.priceLKR ? (
        <span className="text-xs text-muted line-through">{formatLKR(product.compareAtLKR)}</span>
      ) : null}
    </p>
  );

  const stockEl = (
    <p className={`text-xs font-semibold ${product.stock > 5 ? "text-jade" : product.stock > 0 ? "text-[#b45309]" : "text-muted"}`}>
      {product.stock > 5 ? "In stock" : product.stock > 0 ? `Only ${product.stock} left` : "Pre-order"}
    </p>
  );

  const addLabel = isPriceOnRequest ? "Add to quote" : "Add to cart";
  const actions = (
    <div className="flex gap-2">
      <button type="button" onClick={() => addToCart(product.id, 1, true)} aria-label={`${addLabel}: ${product.name}`} className="btn btn-ink !min-h-10 flex-1 whitespace-nowrap !px-2 !text-[13px]">
        <Plus className="hidden h-4 w-4 sm:block" /> {addLabel}
      </button>
      <button type="button" onClick={handleWhatsAppClick} aria-label={`Order ${product.name} on WhatsApp`} title="Order on WhatsApp" className="btn btn-line !min-h-10 !px-3">
        <FaWhatsapp className="h-4 w-4 text-[#0f7a3d]" />
      </button>
    </div>
  );

  const image = (
    <Link href={`/shop/${product.slug}`} className="block h-full w-full">
      <img src={product.images[0]} alt={product.name} loading="lazy" className="h-full w-full object-contain p-4" />
    </Link>
  );

  if (layout === "list") {
    return (
      <article className="techno-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row">
        <div className="relative h-48 shrink-0 sm:h-40 sm:w-44">{image}{badgeEl}</div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="flex items-center gap-3 text-xs text-muted">
            <span>{product.brand}{product.itemCode ? `, code ${product.itemCode}` : ""}</span>
            <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-sun text-sun" />{product.rating.toFixed(1)}</span>
          </p>
          <Link href={`/shop/${product.slug}`} className="mt-1 text-base font-semibold hover:text-cobalt">{product.name}</Link>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{product.shortDescription}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><ShieldCheck className="h-3.5 w-3.5 text-jade" />{product.warranty}</p>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
            <div>{priceEl}{stockEl}</div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setQuickViewProduct(product)} aria-label="Quick view" className="btn btn-line !min-h-10 !px-3"><Eye className="h-4 w-4" /></button>
              <div className="w-48">{actions}</div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // "grid" and "showcase" share one card so every row lines up
  return (
    <article className="techno-card group flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="relative aspect-square border-b border-line">
        {image}
        {badgeEl}
        <button type="button" onClick={() => setQuickViewProduct(product)} aria-label={`Quick view ${product.name}`} className="absolute bottom-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-white hover:bg-ink hover:text-white sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover:opacity-100">
          <Eye className="h-4 w-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-xs text-muted">{product.brand}{product.itemCode ? `, code ${product.itemCode}` : ""}</p>
        <Link href={`/shop/${product.slug}`} className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 hover:text-cobalt">{product.name}</Link>
        <div className="mt-auto space-y-1 pb-3 pt-3">{priceEl}{stockEl}</div>
        {actions}
      </div>
    </article>
  );
}
