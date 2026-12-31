"use client";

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
      className="fixed inset-0 z-[98] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={resetAndClose}
    >
      <div
        className="animate-fade-scale relative my-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={resetAndClose}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm border border-slate-200 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          aria-label="Close quick view"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Gallery */}
          <div className="bg-slate-50 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-200/80">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-white border border-slate-200/70">
              <img
                src={product.images[activeImg] || product.images[0]}
                alt={product.name}
                className="h-full w-full object-contain p-3"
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
                <span className="absolute right-3 bottom-3 rounded-lg bg-[#0d1117] px-2.5 py-1 font-mono text-xs font-bold text-white">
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
                      activeImg === i ? "border-[#d4181f]" : "border-slate-200"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info & Instant Order */}
          <div className="p-6 sm:p-7 flex flex-col justify-between max-h-[82vh] overflow-y-auto">
            {orderedRef ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#0d1117]">
                  {isPriceOnRequest ? "Price Request Received!" : "Order Received!"}
                </h3>
                <p className="text-sm text-slate-600">
                  Reference <strong className="font-mono text-[#0d1117]">{orderedRef.orderNumber}</strong> has
                  been sent directly to Hands Holding.{" "}
                  {isPriceOnRequest
                    ? "Once our team sets your exact price, open your Quote Link below to upload your payment slip or confirm Negombo COD."
                    : "Our Negombo team will confirm delivery shortly."}
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
                  <Link
                    href={`/quote/${orderedRef.orderNumber}`}
                    onClick={resetAndClose}
                    className="rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    {isPriceOnRequest ? "Open Quote & Slip Upload Page" : "Track Order / Upload Slip"}
                  </Link>
                  {!isPriceOnRequest && orderedRef.invoiceId && (
                    <a
                      href={`/api/invoices/${orderedRef.invoiceId}/pdf?download=1`}
                      className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-[#0d1117]"
                    >
                      Download Invoice PDF
                    </a>
                  )}
                  <button
                    onClick={resetAndClose}
                    className="rounded-xl bg-[#0d1117] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                    <span className="text-[#d4181f] uppercase tracking-wider">{product.brand}</span>
                    {product.itemCode && (
                      <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        ITEM CODE: {product.itemCode}
                      </span>
                    )}
                    <span className="font-mono">{product.sku}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[#0d1117] leading-tight">
                    {product.name}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    {isPriceOnRequest ? (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-amber-950">
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                        <span>Price on Request — Official Quote Before Payment</span>
                      </div>
                    ) : (
                      <>
                        <span className="font-mono text-2xl font-extrabold text-[#0d1117]">
                          {formatLKR(product.priceLKR)}
                        </span>
                        {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                          <span className="font-mono text-sm text-slate-400 line-through">
                            {formatLKR(product.compareAtLKR)}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {product.shortDescription}
                  </p>

                  {/* Warranty & Stock strip */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                      {product.stock > 0 ? `In Stock (${product.stock} ready)` : "Available on Pre-Order"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#d4181f]" />
                      {product.warranty}
                    </span>
                  </div>

                  {/* Quantity + Delivery Estimator */}
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Quantity &amp; Delivery
                      </span>
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                        <button
                          type="button"
                          onClick={() => setQty(Math.max(1, qty - 1))}
                          className="p-1.5 text-slate-600 hover:text-black cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[32px] text-center font-mono text-xs font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(qty + 1)}
                          className="p-1.5 text-slate-600 hover:text-black cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={deliveryMethod}
                        onChange={(e) => setDeliveryMethod(e.target.value as "delivery" | "pickup")}
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800"
                      >
                        <option value="delivery">Island-Wide Delivery</option>
                        <option value="pickup">Negombo Store Pickup</option>
                      </select>
                      {deliveryMethod === "delivery" ? (
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800"
                        >
                          {SRI_LANKA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="flex items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 text-xs font-bold text-emerald-700">
                          FREE Pickup
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 text-[#d4181f]" />
                        {estimateDeliveryETA(district, deliveryMethod)}
                      </span>
                      <span className="font-mono font-bold text-[#0d1117]">
                        {deliveryFee === 0 ? "FREE" : formatLKR(deliveryFee)}
                      </span>
                    </div>
                  </div>

                  {/* Express 1-Step Order Form (Direct to Admin) */}
                  {expressMode && (
                    <form
                      onSubmit={handleExpressOrder}
                      className="mt-4 rounded-2xl border border-[#d4181f]/30 bg-red-50/40 p-4 space-y-2.5"
                    >
                      <div className="text-xs font-bold uppercase tracking-wider text-[#d4181f]">
                        {isPriceOnRequest
                          ? "Request Official Price Quote (No Payment Yet)"
                          : codEligible
                          ? "Express Cash-on-Delivery (Negombo Area)"
                          : "Express Bank Transfer Order (COD is Negombo Only)"}
                      </div>
                      {!codEligible && (
                        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                          Cash on Delivery is available only in the Negombo area. Please pay via Bank/Mobile Transfer or go to full Checkout to upload your receipt.
                        </p>
                      )}
                      <input
                        required
                        type="text"
                        placeholder="Your Full Name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0d1117] focus:outline-none"
                      />
                      <input
                        required
                        type="tel"
                        placeholder="Mobile / WhatsApp Number (e.g. 077 123 4567)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0d1117] focus:outline-none"
                      />
                      {deliveryMethod === "delivery" && (
                        <input
                          required
                          type="text"
                          placeholder="Delivery Street Address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0d1117] focus:outline-none"
                        />
                      )}
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-xl bg-[#d4181f] py-2.5 text-xs font-bold text-white hover:bg-[#b51218] disabled:opacity-60 cursor-pointer"
                      >
                        {submitting
                          ? "Submitting..."
                          : isPriceOnRequest
                          ? "Submit Price Request (Free Quote)"
                          : `Confirm Express Order (${formatLKR(subtotal + deliveryFee)})`}
                      </button>
                    </form>
                  )}
                </div>

                {/* Action CTAs */}
                <div className="mt-5 space-y-2.5 pt-3 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product.id, qty, true);
                        resetAndClose();
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#0d1117] hover:bg-[#1e293b] px-4 py-3 text-sm font-bold text-white transition cursor-pointer"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      <span>{isPriceOnRequest ? "Add to Quote" : "Add to Cart"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpressMode((v) => !v)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#d4181f] bg-red-50/50 hover:bg-[#d4181f] text-[#d4181f] hover:text-white px-4 py-3 text-sm font-bold transition cursor-pointer"
                    >
                      <Zap className="h-4 w-4" />
                      <span>{isPriceOnRequest ? "Instant Quote" : "Express Order"}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleWhatsAppDirect}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-3 text-sm font-bold text-white transition cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {isPriceOnRequest ? "Ask Price via WhatsApp Direct" : "Order via WhatsApp Direct"}
                    </span>
                  </button>

                  <Link
                    href={`/shop/${product.slug}`}
                    onClick={resetAndClose}
                    className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0d1117] pt-1"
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
