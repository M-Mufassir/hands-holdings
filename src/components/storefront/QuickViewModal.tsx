"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  ShoppingCart,
  MessageCircle,
  Truck,
  ShieldCheck,
  Check,
  ExternalLink,
  Plus,
  Minus,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  SRI_LANKA_DISTRICTS,
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  calculateDeliveryFee,
  estimateDeliveryETA,
  formatLKR,
  getDiscountPercent,
  isNegomboCodArea,
} from "@/lib/utils";
import { resolveBadgeClass } from "@/lib/category-tree";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    siteContent,
    christmasPopup,
    submitOrder,
  } = useStore();

  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  const [district, setDistrict] = useState<string>("Negombo / Gampaha");
  const [expressMode, setExpressMode] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderedRef, setOrderedRef] = useState<{ orderNumber: string; invoiceId?: string } | null>(null);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const isPriceOnRequest = Boolean(product.priceOnRequest);
  const offersLive = Boolean(christmasPopup.enabled);
  const rawBadge = product.badge || "";
  const isOfferBadge =
    rawBadge.toLowerCase().includes("offer") || rawBadge.toLowerCase().includes("christmas");
  const visibleBadge = isOfferBadge ? (offersLive && product.christmasDeal ? rawBadge : "") : rawBadge;
  const discountPct = isPriceOnRequest ? 0 : getDiscountPercent(product.priceLKR, product.compareAtLKR);
  const subtotal = isPriceOnRequest ? 0 : product.priceLKR * qty;
  const deliveryFee = calculateDeliveryFee(
    district,
    deliveryMethod,
    subtotal,
    siteContent.deliveryRates
  );

  const resetAndClose = () => {
    setQty(1);
    setActiveImg(0);
    setExpressMode(false);
    setOrderedRef(null);
    setQuickViewProduct(null);
  };

  const codEligible = deliveryMethod === "pickup" || isNegomboCodArea(district);

  const handleWhatsAppDirect = async () => {
    setSubmitting(true);
    const res = await submitOrder({
      source: "whatsapp",
      customerName: customerName || "WhatsApp Quick Inquiry",
      phone: phone || "Direct WhatsApp Customer",
      address:
        deliveryMethod === "pickup"
          ? "Negombo Showroom Pickup"
          : address || `${district} (WhatsApp Delivery)`,
      city: district.split(" / ")[0],
      district,
      deliveryMethod,
      paymentMethod: codEligible ? "COD" : "BANK_TRANSFER",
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
          quantity: qty,
        },
      ],
      subtotalLKR: subtotal,
      discountLKR: 0,
      deliveryFeeLKR: deliveryFee,
      totalLKR: isPriceOnRequest ? 0 : subtotal + deliveryFee,
    });
    setSubmitting(false);
    const orderNum = res.order?.orderNumber || "Pending";
    const url = buildWhatsAppUrl(
      siteContent.whatsappNumber,
      `${buildProductWhatsAppMessage(product, qty, district, deliveryMethod)}\n\nOrder Ref: ${orderNum}`
    );
    window.open(url, "_blank", "noopener,noreferrer");
    setOrderedRef({ orderNumber: orderNum, invoiceId: res.invoice?.id });
  };

  const handleExpressOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;
    setSubmitting(true);
    const res = await submitOrder({
      source: "express",
      customerName: customerName.trim(),
      phone: phone.trim(),
      address:
        deliveryMethod === "pickup"
          ? "Negombo Showroom Pickup"
          : address.trim() || district,
      city: district.split(" / ")[0],
      district,
      deliveryMethod,
      paymentMethod: codEligible ? "COD" : "BANK_TRANSFER",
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
          quantity: qty,
        },
      ],
      subtotalLKR: subtotal,
      discountLKR: 0,
      deliveryFeeLKR: deliveryFee,
      totalLKR: isPriceOnRequest ? 0 : subtotal + deliveryFee,
    });
    setSubmitting(false);
    if (res.ok && res.order) {
      setOrderedRef({ orderNumber: res.order.orderNumber, invoiceId: res.invoice?.id });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[98] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto"
      onClick={resetAndClose}
    >
      <div
        className="animate-fade-scale relative my-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-[#0b0809] text-white shadow-2xl border border-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={resetAndClose}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white shadow-sm border border-white/20 hover:bg-[#D91A1A] hover:border-[#D91A1A] cursor-pointer transition"
          aria-label="Close quick view"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Gallery — Pure White Studio Pod Inside Dark Frame */}
          <div className="bg-[#090b10] p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/10">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-white ring-1 ring-white/15">
              <OptimizedImage
                src={product.images[activeImg] || product.images[0]}
                alt={product.name}
                className="h-full w-full object-contain p-3 mix-blend-multiply"
              />
              {visibleBadge && (
                <span
                  className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow ${resolveBadgeClass(
                    visibleBadge,
                    siteContent.productSettings?.badges
                  )}`}
                >
                  {visibleBadge}
                </span>
              )}
              {discountPct > 0 && (
                <span className="absolute right-3 bottom-3 rounded-lg bg-[#D91A1A] px-2.5 py-1 font-mono text-xs font-extrabold text-white">
                  -{discountPct}%
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 cursor-pointer ${
                      activeImg === i ? "border-[#D91A1A]" : "border-white/20"
                    }`}
                  >
                    <OptimizedImage src={img} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info & Request Controls */}
          <div className="p-6 sm:p-7 flex flex-col justify-between max-h-[82vh] overflow-y-auto">
            {orderedRef ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/18 border border-emerald-400/35 text-emerald-400">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Request Received — We Will Contact You Soon!
                </h3>
                <p className="text-sm text-zinc-300">
                  Reference <strong className="font-mono text-white">{orderedRef.orderNumber}</strong>{" "}
                  has been sent directly to Hands Holding. Our Negombo team will contact you shortly
                  via WhatsApp or phone call to confirm pricing, payment, and delivery.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
                  <Link
                    href={`/quote/${orderedRef.orderNumber}`}
                    onClick={resetAndClose}
                    className="rounded-xl bg-[#D91A1A] hover:bg-[#ff2636] px-5 py-2.5 text-sm font-extrabold text-white"
                  >
                    View Request Status
                  </Link>
                  <button
                    onClick={resetAndClose}
                    className="rounded-xl bg-white hover:bg-zinc-200 px-5 py-2.5 text-sm font-extrabold text-[#08090c] cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-400">
                    <span className="text-[#ff7a82] uppercase tracking-wider">{product.brand}</span>
                    {product.itemCode && (
                      <span className="rounded bg-white/10 border border-white/15 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        ITEM CODE: {product.itemCode}
                      </span>
                    )}
                    <span className="font-mono">{product.sku}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-white leading-tight">
                    {product.name}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    {isPriceOnRequest ? (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/12 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                        <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                        <span>Price on Request — Request to Buy &amp; We&apos;ll Contact You</span>
                      </div>
                    ) : (
                      <>
                        <span className="font-mono text-2xl font-extrabold text-white">
                          {formatLKR(product.priceLKR)}
                        </span>
                        {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                          <span className="font-mono text-sm text-zinc-500 line-through">
                            {formatLKR(product.compareAtLKR)}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                    {product.shortDescription}
                  </p>

                  {/* Warranty & Stock strip */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                      {product.stock > 0 ? `In Stock (${product.stock} ready)` : "Available on Pre-Order"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] border border-white/12 px-2.5 py-1 text-xs font-semibold text-zinc-200">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#ff5a63]" />
                      {product.warranty}
                    </span>
                  </div>

                  {/* Quantity + Delivery Estimator */}
                  <div className="mt-5 rounded-2xl border border-white/12 bg-black/45 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                        Quantity &amp; Delivery
                      </span>
                      <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/[0.05]">
                        <button
                          type="button"
                          onClick={() => setQty(Math.max(1, qty - 1))}
                          className="p-1.5 text-zinc-300 hover:text-white cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[32px] text-center font-mono text-xs font-bold text-white">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(qty + 1)}
                          className="p-1.5 text-zinc-300 hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={deliveryMethod}
                        onChange={(e) => setDeliveryMethod(e.target.value as "delivery" | "pickup")}
                        className="rounded-xl border border-white/14 bg-[#0b0d12] px-2.5 py-2 text-xs font-semibold text-white"
                      >
                        <option value="delivery">Island-Wide Delivery</option>
                        <option value="pickup">Negombo Store Pickup</option>
                      </select>
                      {deliveryMethod === "delivery" ? (
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="rounded-xl border border-white/14 bg-[#0b0d12] px-2.5 py-2 text-xs font-semibold text-white"
                        >
                          {SRI_LANKA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="flex items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-2.5 text-xs font-bold text-emerald-300">
                          FREE Pickup
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 text-[#ff5a63]" />
                        {estimateDeliveryETA(district, deliveryMethod)}
                      </span>
                      <span className="font-mono font-bold text-white">
                        {deliveryFee === 0 ? "FREE" : formatLKR(deliveryFee)}
                      </span>
                    </div>
                  </div>

                  {/* Quick 1-Step Request-to-Buy Form (Direct to Admin) */}
                  {expressMode && (
                    <form
                      onSubmit={handleExpressOrder}
                      className="mt-4 rounded-2xl border border-[#D91A1A]/45 bg-[#D91A1A]/10 p-4 space-y-2.5"
                    >
                      <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#ff8b92]">
                        Quick Request to Buy — We Will Contact You Soon
                      </div>
                      <p className="text-[11px] text-zinc-300 bg-black/45 border border-white/10 rounded-lg px-2.5 py-1.5">
                        No online payment needed now. Enter your contact details and our Negombo team
                        will reach out via WhatsApp or call with pricing &amp; delivery details.
                      </p>
                      <input
                        required
                        type="text"
                        placeholder="Your Full Name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-black/55 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                      <input
                        required
                        type="tel"
                        placeholder="Mobile / WhatsApp Number (e.g. 077 123 4567)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-black/55 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                      {deliveryMethod === "delivery" && (
                        <input
                          required
                          type="text"
                          placeholder="Delivery Street Address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-black/55 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                        />
                      )}
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] py-2.5 text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-60 cursor-pointer"
                      >
                        {submitting ? "Submitting Request..." : "Submit Request to Buy"}
                      </button>
                    </form>
                  )}
                </div>

                {/* Action CTAs */}
                <div className="mt-5 space-y-2.5 pt-3 border-t border-white/10">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product.id, qty, true);
                        resetAndClose();
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#D91A1A] px-4 py-3 text-sm font-extrabold text-[#08090c] hover:text-white transition cursor-pointer"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpressMode((v) => !v)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#D91A1A]/75 bg-[#D91A1A]/15 hover:bg-[#D91A1A] text-white px-4 py-3 text-sm font-bold transition cursor-pointer"
                    >
                      <Zap className="h-4 w-4 text-[#ff6b72]" />
                      <span>Request to Buy</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleWhatsAppDirect}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-3 text-sm font-bold text-white transition cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Request via WhatsApp Direct</span>
                  </button>

                  <Link
                    href={`/shop/${product.slug}`}
                    onClick={resetAndClose}
                    className="flex items-center justify-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white pt-1"
                  >
                    <span>View Full Technical Specifications</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
