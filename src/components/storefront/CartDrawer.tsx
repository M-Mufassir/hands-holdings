"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Truck,
  Store,
  MessageCircle,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  SRI_LANKA_DISTRICTS,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  calculateDeliveryFee,
  estimateDeliveryETA,
  formatLKR,
  isNegomboCodArea,
} from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    products,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    cartSubtotal,
    siteContent,
    createOrder,
    clearCart,
  } = useStore();

  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  const [district, setDistrict] = useState<string>("Negombo / Gampaha");

  if (!cartOpen) return null;

  const cartDetails = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as {
    productId: string;
    quantity: number;
    product: (typeof products)[number];
  }[];

  const hasQuoteItems = cartDetails.some((c) => Boolean(c.product.priceOnRequest));

  const finalDeliveryFee = calculateDeliveryFee(
    district,
    deliveryMethod,
    cartSubtotal,
    siteContent.deliveryRates
  );
  const grandTotal = cartSubtotal + finalDeliveryFee;

  const freeEnabled = siteContent.deliveryRates.freeDeliveryEnabled === true;
  const freeThreshold = siteContent.deliveryRates.freeThreshold;
  const amountToFree = freeEnabled ? Math.max(0, freeThreshold - cartSubtotal) : 0;
  const freeProgress =
    freeEnabled && freeThreshold > 0 ? Math.min(100, (cartSubtotal / freeThreshold) * 100) : 0;

  const handleWhatsAppCartOrder = () => {
    if (cartDetails.length === 0) return;
    const codAllowed = deliveryMethod === "pickup" || isNegomboCodArea(district);
    const order = createOrder({
      source: "whatsapp",
      customerName: "WhatsApp Direct Customer",
      phone: "Pending WhatsApp Chat",
      address:
        deliveryMethod === "pickup"
          ? "Negombo Showroom Pickup"
          : `${district} — Confirming via WhatsApp`,
      city: district.split(" / ")[0],
      district,
      deliveryMethod,
      deliveryNotes: hasQuoteItems
        ? "Price quote request initiated from Cart via WhatsApp."
        : "Initiated directly from Shopping Cart WhatsApp checkout.",
      paymentMethod: codAllowed ? "COD" : "BANK_TRANSFER",
      isPriceRequest: hasQuoteItems,
      paymentStatus: hasQuoteItems ? "awaiting_quote" : "pending",
      items: cartDetails.map((c) => ({
        productId: c.product.id,
        itemCode: c.product.itemCode,
        sku: c.product.sku,
        name: c.product.name,
        image: c.product.images[0],
        priceLKR: c.product.priceOnRequest ? 0 : c.product.priceLKR,
        priceOnRequest: Boolean(c.product.priceOnRequest),
        quantity: c.quantity,
      })),
      subtotalLKR: hasQuoteItems ? 0 : cartSubtotal,
      discountLKR: 0,
      deliveryFeeLKR: finalDeliveryFee,
      totalLKR: hasQuoteItems ? 0 : grandTotal,
    });
    const url = buildWhatsAppUrl(
      siteContent.whatsappNumber,
      buildOrderWhatsAppMessage(order, typeof window !== "undefined" ? window.location.origin : undefined)
    );
    clearCart();
    setCartOpen(false);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={() => setCartOpen(false)}
    >
      <div
        className="animate-slide-right relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0d1117] text-white">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0d1117]">
                {hasQuoteItems ? "Your Price Request Cart" : "Your Shopping Cart"}
              </h2>
              <p className="text-xs text-slate-500">
                {cartDetails.reduce((s, i) => s + i.quantity, 0)} items •{" "}
                {hasQuoteItems ? "Quote → Slip Upload Flow" : "Island-Wide Delivery"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Delivery Charges & Negombo COD Notice */}
        {cartDetails.length > 0 && (
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
            {freeEnabled && freeThreshold > 0 ? (
              <>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
                  {amountToFree === 0 ? (
                    <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <Sparkles className="h-3.5 w-3.5" />
                      You unlocked FREE Island-Wide Delivery!
                    </span>
                  ) : (
                    <span>
                      Add <strong className="text-[#0d1117]">{formatLKR(amountToFree)}</strong> for{" "}
                      <strong className="text-emerald-700">FREE Delivery</strong>
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-slate-500">
                    {Math.round(freeProgress)}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#d4181f] to-emerald-500 transition-all duration-300"
                    style={{ width: `${freeProgress}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="flex items-start gap-2 text-[11px] text-slate-600">
                <Truck className="h-3.5 w-3.5 text-[#d4181f] shrink-0 mt-0.5" />
                <span>
                  Delivery charges apply by district.{" "}
                  <strong className="text-[#0d1117]">COD available in Negombo area only.</strong>{" "}
                  Showroom pickup is FREE.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4">
          {cartDetails.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-4">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#0d1117]">
                Your cart is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                Browse LED &amp; solar lighting, welding equipment, Arduino kits, SHARP ACs, and
                5,000+ genuine spare parts.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0d1117] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1e293b] transition"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {cartDetails.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs"
                >
                  <Link
                    href={`/shop/${product.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 border border-slate-100"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-contain p-1"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/shop/${product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-xs sm:text-sm font-semibold text-[#0d1117] line-clamp-2 hover:text-[#d4181f] transition leading-snug"
                      >
                        {product.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
                      {product.itemCode && (
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          #{product.itemCode}
                        </span>
                      )}
                      <span>{product.sku}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          onClick={() => updateCartQty(product.id, quantity - 1)}
                          className="p-1.5 text-slate-600 hover:text-[#0d1117] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center font-mono text-xs font-bold text-[#0d1117]">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateCartQty(product.id, quantity + 1)}
                          className="p-1.5 text-slate-600 hover:text-[#0d1117] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="font-mono text-sm font-bold text-[#0d1117]">
                        {product.priceOnRequest ? (
                          <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-sans text-[10px] font-extrabold uppercase text-amber-900">
                            Price on Request
                          </span>
                        ) : (
                          formatLKR(product.priceLKR * quantity)
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Delivery Estimator inside Cart */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Delivery / Pickup Estimator
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("delivery")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      deliveryMethod === "delivery"
                        ? "border-[#0d1117] bg-[#0d1117] text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <Truck className="h-3.5 w-3.5" />
                    <span>Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      deliveryMethod === "pickup"
                        ? "border-[#0d1117] bg-[#0d1117] text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <Store className="h-3.5 w-3.5" />
                    <span>Store Pickup</span>
                  </button>
                </div>

                {deliveryMethod === "delivery" && (
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#0d1117] focus:outline-none"
                  >
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                )}

                <p className="text-[11px] text-slate-500">
                  {estimateDeliveryETA(district, deliveryMethod)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer totals & checkout buttons */}
        {cartDetails.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-4 sm:p-5 space-y-3">
            {hasQuoteItems ? (
              <div className="rounded-xl border border-amber-300/80 bg-amber-50/75 p-3 space-y-1 text-xs">
                <div className="font-extrabold text-amber-950">
                  Admin Price Quote → Online Slip Upload
                </div>
                <p className="text-[11px] text-amber-900/90 leading-relaxed">
                  Submit your request with zero upfront payment. Hands Holding will confirm exact
                  item prices &amp; send your direct slip-upload link right away.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium text-[#0d1117]">
                    {formatLKR(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {deliveryMethod === "pickup"
                      ? "Negombo Store Pickup"
                      : `Delivery (${district.split(" / ")[0]})`}
                  </span>
                  <span className="font-mono font-medium text-[#0d1117]">
                    {finalDeliveryFee === 0 ? (
                      <span className="text-emerald-600 font-bold">FREE</span>
                    ) : (
                      formatLKR(finalDeliveryFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-[#0d1117]">
                  <span>Total</span>
                  <span className="font-mono text-lg">{formatLKR(grandTotal)}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 pt-1">
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition"
              >
                <span>
                  {hasQuoteItems ? "Submit Price Request & Continue" : "Checkout & Arrange Delivery"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={handleWhatsAppCartOrder}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-3 text-sm font-bold text-white transition cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{hasQuoteItems ? "Request Quote via WhatsApp" : "Order Cart via WhatsApp"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
