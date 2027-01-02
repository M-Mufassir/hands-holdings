"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useState } from "react";
import Link from "next/link";
import {
  Truck,
  Store,
  CheckCircle2,
  MessageCircle,
  ArrowLeft,
  ShieldCheck,
  ShoppingBag,
  Phone,
  AlertCircle,
  Loader2,
  Sparkles,
  FileText,
  ArrowRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Order } from "@/lib/types";
import {
  SRI_LANKA_DISTRICTS,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  calculateDeliveryFee,
  estimateDeliveryETA,
  formatLKR,
  isNegomboCodArea,
} from "@/lib/utils";

export default function CheckoutPage() {
  const {
    cart,
    products,
    cartSubtotal,
    siteContent,
    submitOrder,
    clearCart,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  const [district, setDistrict] = useState<string>("Negombo / Gampaha");
  const [city, setCity] = useState("Negombo");
  const [address, setAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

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

  const hasUnpricedItems = cartDetails.some(
    (c) => Boolean(c.product.priceOnRequest) || c.product.priceLKR <= 0
  );

  const finalDeliveryFee = calculateDeliveryFee(
    district,
    deliveryMethod,
    cartSubtotal,
    siteContent.deliveryRates
  );
  const grandTotal = cartSubtotal + finalDeliveryFee;

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartDetails.length === 0 || submitting) return;

    if (!customerName.trim() || !phone.trim()) {
      setErrorMsg("Please enter your name and mobile / WhatsApp number.");
      return;
    }

    if (deliveryMethod === "delivery" && !address.trim()) {
      setErrorMsg("Please enter your delivery address.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const codAllowed = deliveryMethod === "pickup" || isNegomboCodArea(district);

    const result = await submitOrder({
      source: "storefront",
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      address:
        deliveryMethod === "pickup"
          ? `Showroom Pickup — ${siteContent.address}`
          : address.trim(),
      city: deliveryMethod === "pickup" ? "Negombo" : city.trim() || district.split(" / ")[0],
      district,
      deliveryMethod,
      deliveryDate: deliveryDate || undefined,
      deliveryNotes: deliveryNotes.trim() || undefined,
      paymentMethod: codAllowed ? "COD" : "BANK_TRANSFER",
      isPriceRequest: hasUnpricedItems,
      paymentStatus: "pending",
      items: cartDetails.map((c) => {
        const unpriced = Boolean(c.product.priceOnRequest) || c.product.priceLKR <= 0;
        return {
          productId: c.product.id,
          itemCode: c.product.itemCode,
          sku: c.product.sku,
          name: c.product.name,
          image: c.product.images[0],
          priceLKR: unpriced ? 0 : c.product.priceLKR,
          priceOnRequest: unpriced,
          quantity: c.quantity,
        };
      }),
      subtotalLKR: hasUnpricedItems ? 0 : cartSubtotal,
      discountLKR: 0,
      deliveryFeeLKR: finalDeliveryFee,
      totalLKR: hasUnpricedItems ? 0 : grandTotal,
    });

    setSubmitting(false);

    if (!result.ok || !result.order) {
      setErrorMsg(result.error || "Unable to submit your request. Please check details and retry.");
      return;
    }

    clearCart();
    setPlacedOrder(result.order);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (placedOrder) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const waHref = buildWhatsAppUrl(
      siteContent.whatsappNumber,
      buildOrderWhatsAppMessage(placedOrder, origin)
    );

    return (
      <div className="storefront-checkout mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-16">
        <div className="techno-card rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 font-mono text-xs font-extrabold text-emerald-700">
                REQUEST #{placedOrder.orderNumber}
              </span>
              <span className="inline-block rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-[#B41C1C]">
                Received by Negombo Desk
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b0d12] pt-1">
              Thank You, {placedOrder.customerName}! We Will Contact You Soon.
            </h1>
            <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Your purchase request has been sent straight to our Hands Holding team. We will
              contact you shortly via <strong className="text-[#0b0d12]">WhatsApp or Mobile Call</strong>{" "}
              on <span className="font-mono font-bold text-[#0b0d12]">{placedOrder.phone}</span> to
              confirm stock, pricing, payment &amp; delivery and share your official invoice.
            </p>
          </div>

          {/* Simple 3-Step What Happens Next */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {[
              {
                step: "01",
                icon: Phone,
                title: "We Contact You",
                desc: "Our Negombo desk checks stock & calls or messages you on WhatsApp.",
                cls: "bg-red-50 border-red-200 text-[#D91A1A]",
              },
              {
                step: "02",
                icon: ShieldCheck,
                title: "Confirm & Pay",
                desc: "Agree on final pricing & settle conveniently by cash, pickup, or transfer.",
                cls: "bg-[#0b0d12] border-[#0b0d12] text-white",
              },
              {
                step: "03",
                icon: FileText,
                title: "Official Invoice & Dispatch",
                desc: "Receive your official Hands Holding invoice with fast delivery or pickup.",
                cls: "bg-emerald-50 border-emerald-200 text-emerald-700",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl border ${item.cls}`}
                  >
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs font-extrabold text-slate-300">
                    {item.step}
                  </span>
                </div>
                <div className="font-display text-xs font-extrabold text-[#0b0d12]">
                  {item.title}
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Requested Items Summary */}
          <div className="rounded-2xl border border-white/10 bg-[#120c0d] p-5 text-left space-y-3 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-white/10">
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-500">
                  Fulfillment Preference
                </div>
                <div className="font-semibold text-[#0b0d12] mt-0.5">
                  {placedOrder.deliveryMethod === "pickup"
                    ? "Negombo Showroom Pickup (Free)"
                    : `${placedOrder.address}, ${placedOrder.city} (${placedOrder.district})`}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-500">
                  Contact Number
                </div>
                <div className="font-mono font-bold text-[#0b0d12] mt-0.5">
                  {placedOrder.phone}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {placedOrder.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                  <span className="text-slate-700">
                    {item.itemCode && (
                      <span className="mr-1.5 rounded bg-[#0b0d12] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        #{item.itemCode}
                      </span>
                    )}
                    {item.name} × <strong className="font-mono text-[#0b0d12]">{item.quantity}</strong>
                  </span>
                  <span className="font-mono font-semibold text-amber-200 shrink-0">
                    {item.priceOnRequest || item.priceLKR <= 0
                      ? "Confirmed on Call"
                      : formatLKR(item.priceLKR * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {!placedOrder.isPriceRequest && placedOrder.totalLKR > 0 && (
              <div className="border-t border-white/10 pt-3 flex justify-between font-bold text-base text-slate-100">
                <span>Estimated Total (incl. delivery)</span>
                <span className="font-mono text-lg text-[#D91A1A]">
                  {formatLKR(placedOrder.totalLKR)}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-6 py-3.5 text-sm font-bold text-white shadow-md transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat With Us on WhatsApp Now</span>
            </a>
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/10 px-6 py-3.5 text-sm font-extrabold text-slate-100 transition"
            >
              <span>Continue Browsing Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartDetails.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/10 text-slate-300 shadow-xs">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#0b0d12]">
          Your Request Cart is Empty
        </h1>
        <p className="text-sm text-slate-600">
          Add the electronics, robotics components, lighting, or spare parts you need, then submit
          one quick request — no online payment or slip upload required.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-xl bg-[#D91A1A] hover:bg-[#B41C1C] px-6 py-3 text-sm font-extrabold text-white shadow-md transition"
        >
          <span>Browse Products</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="storefront-checkout mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#554a4c] hover:text-[#d71920] mb-5 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Shop</span>
      </Link>

      <div className="mb-7 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[10.5px] font-mono font-extrabold uppercase tracking-wider text-[#B41C1C]">
          <Sparkles className="h-3 w-3 text-[#D91A1A]" />
          <span>Fast Request to Buy • No Online Slip Upload Needed</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0b0d12]">
          Complete Your Purchase Request
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
          Fill in your contact &amp; delivery details below. Our Negombo team will reach out via
          WhatsApp or call to confirm pricing, arrange payment, and issue your official invoice.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-rose-300/25 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmitRequest} className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* LEFT 7 COLS: Contact & Fulfillment Form */}
        <div className="lg:col-span-7 space-y-5">
          <div className="techno-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D91A1A] font-mono text-xs font-extrabold text-white">
                1
              </span>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0b0d12]">
                Your Contact Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name / Shop Name *
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Kasun Perera"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="077 123 4567"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address (Optional — for PDF invoice copy)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
              />
            </div>
          </div>

          <div className="techno-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D91A1A] font-mono text-xs font-extrabold text-white">
                2
              </span>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0b0d12]">
                Delivery or Showroom Pickup
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod("delivery")}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  deliveryMethod === "delivery"
                    ? "border-[#D91A1A] bg-rose-500/[0.09] shadow-xs"
                    : "border-white/10 bg-white/[0.035] hover:border-white/25"
                }`}
              >
                <Truck
                  className={`h-5 w-5 mt-0.5 shrink-0 ${
                    deliveryMethod === "delivery" ? "text-[#D91A1A]" : "text-slate-400"
                  }`}
                />
                <div>
                  <div className="font-display text-sm font-extrabold text-[#0b0d12]">
                    Island-Wide Delivery
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Same-day Negombo dispatch • 1–3 day courier island-wide
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  deliveryMethod === "pickup"
                    ? "border-[#D91A1A] bg-rose-500/[0.09] shadow-xs"
                    : "border-white/10 bg-white/[0.035] hover:border-white/25"
                }`}
              >
                <Store
                  className={`h-5 w-5 mt-0.5 shrink-0 ${
                    deliveryMethod === "pickup" ? "text-[#D91A1A]" : "text-slate-400"
                  }`}
                />
                <div>
                  <div className="font-display text-sm font-extrabold text-[#0b0d12]">
                    Negombo Showroom Pickup
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    FREE pickup at 156/1 Mirigama Rd, Deen Junction
                  </p>
                </div>
              </button>
            </div>

            {deliveryMethod === "delivery" && (
              <div className="space-y-3.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      District *
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0b0d12] focus:border-[#D91A1A] focus:outline-none"
                    >
                      {SRI_LANKA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Town / City *
                    </label>
                    <input
                      required
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Negombo / Seeduwa / Colombo"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Delivery Street Address *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Building No, Road, Landmark"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                  />
                </div>

                <p className="text-[11px] font-medium text-slate-500">
                  {estimateDeliveryETA(district, deliveryMethod)}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Date (Optional)
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b0d12] focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Notes / Specifications (Optional)
                </label>
                <input
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Bulk qty, voltage, delivery time..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT 5 COLS: Request Summary & Single Submit Button */}
        <div className="lg:col-span-5">
          <div className="techno-card sticky top-24 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0b0d12]">
                Requested Items ({cartDetails.reduce((s, c) => s + c.quantity, 0)})
              </h2>
              <Link href="/shop" className="text-xs font-bold text-[#D91A1A] hover:text-[#0b0d12]">
                + Add More
              </Link>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-200 pr-1">
              {cartDetails.map(({ product, quantity }) => {
                const unpriced = Boolean(product.priceOnRequest) || product.priceLKR <= 0;
                return (
                  <div key={product.id} className="flex items-center gap-3 py-3 first:pt-0">
                    <div className="product-stage-bg h-14 w-14 shrink-0 rounded-xl border border-white/10 p-1">
                      <OptimizedImage
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#0b0d12] line-clamp-2">
                        {product.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-mono text-slate-500">
                        {product.itemCode && (
                          <span className="rounded bg-[#0b0d12] px-1.5 py-0.2 text-[9.5px] font-bold text-white">
                            #{product.itemCode}
                          </span>
                        )}
                        <span>Qty: {quantity}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {unpriced ? (
                        <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                          On Call
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-extrabold text-[#0b0d12]">
                          {formatLKR(product.priceLKR * quantity)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {hasUnpricedItems ? (
              <div className="rounded-2xl border border-rose-300/25 bg-rose-500/[0.08] p-4 space-y-1.5 text-xs">
                <div className="font-extrabold text-[#0b0d12] flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#D91A1A]" />
                  <span>Pricing Confirmed Directly by Our Team</span>
                </div>
                <p className="text-[11.5px] text-[#554a4c] leading-relaxed">
                  No upfront payment needed. Once you submit, our Negombo staff will contact you via{" "}
                  <strong className="text-[#0b0d12]">WhatsApp or phone call</strong> with today&apos;s
                  best prices and share your official invoice.
                </p>
              </div>
            ) : (
              <div className="border-t border-slate-200 pt-3.5 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal</span>
                  <span className="font-mono font-semibold text-[#0b0d12]">
                    {formatLKR(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {deliveryMethod === "pickup"
                      ? "Showroom Pickup"
                      : `Est. Delivery (${district.split(" / ")[0]})`}
                  </span>
                  <span className="font-mono font-semibold text-[#0b0d12]">
                    {finalDeliveryFee === 0 ? (
                      <span className="text-emerald-600 font-bold">FREE</span>
                    ) : (
                      formatLKR(finalDeliveryFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-[#0b0d12]">
                  <span>Estimated Total</span>
                  <span className="font-mono text-lg text-[#D91A1A]">
                    {formatLKR(grandTotal)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 pt-0.5">
                  No payment is charged online — our team will contact you to confirm &amp; issue
                  your official invoice.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 disabled:opacity-60 px-6 py-4 text-sm font-extrabold text-white shadow-lg transition cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending Request...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Submit Request to Buy</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Genuine Warranty • Negombo Showroom • Island-Wide Delivery</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
