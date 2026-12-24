"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Truck,
  Store,
  CreditCard,
  Banknote,
  Building,
  CheckCircle2,
  MessageCircle,
  ArrowLeft,
  ShieldCheck,
  Tag,
  LayoutDashboard,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Order, PaymentMethod } from "@/lib/types";
import {
  SRI_LANKA_DISTRICTS,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  calculateDeliveryFee,
  estimateDeliveryETA,
  formatLKR,
} from "@/lib/utils";

export default function CheckoutPage() {
  const {
    cart,
    products,
    cartSubtotal,
    siteContent,
    appliedPromoCode,
    applyPromoCode,
    removePromoCode,
    getPromoDiscount,
    createOrder,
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [bankRef, setBankRef] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const cartDetails = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: (typeof products)[number] }[];

  const rawDeliveryFee = calculateDeliveryFee(
    district,
    deliveryMethod,
    cartSubtotal,
    siteContent.deliveryRates
  );
  const { discount, freeDelivery } = getPromoDiscount(cartSubtotal, rawDeliveryFee);
  const finalDeliveryFee = freeDelivery ? 0 : rawDeliveryFee;
  const grandTotal = Math.max(0, cartSubtotal - discount + finalDeliveryFee);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMsg(res.message);
    if (res.ok) setPromoInput("");
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartDetails.length === 0) return;

    const order = createOrder({
      source: "storefront",
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      address:
        deliveryMethod === "pickup"
          ? "Showroom Pickup — 156/A Mirigama Rd, Deen Junction, Negombo"
          : address.trim(),
      city: deliveryMethod === "pickup" ? "Negombo" : city.trim() || district.split(" / ")[0],
      district,
      deliveryMethod,
      deliveryDate: deliveryDate || undefined,
      deliveryNotes:
        [
          deliveryNotes.trim(),
          paymentMethod === "BANK_TRANSFER" && bankRef.trim()
            ? `Bank Transfer Ref: ${bankRef.trim()}`
            : "",
        ]
          .filter(Boolean)
          .join(" | ") || undefined,
      paymentMethod,
      paymentStatus:
        paymentMethod === "CARD"
          ? "paid"
          : paymentMethod === "BANK_TRANSFER" && bankRef.trim()
          ? "slip_uploaded"
          : "pending",
      items: cartDetails.map((c) => ({
        productId: c.product.id,
        sku: c.product.sku,
        name: c.product.name,
        image: c.product.images[0],
        priceLKR: c.product.priceLKR,
        quantity: c.quantity,
      })),
      subtotalLKR: cartSubtotal,
      discountLKR: discount,
      promoCode: appliedPromoCode || undefined,
      deliveryFeeLKR: finalDeliveryFee,
      totalLKR: grandTotal,
    });

    clearCart();
    setPlacedOrder(order);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (placedOrder) {
    const waHref = buildWhatsAppUrl(
      siteContent.whatsappNumber,
      buildOrderWhatsAppMessage(placedOrder)
    );
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700">
            ORDER CONFIRMED • {placedOrder.orderNumber}
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
            Thank You, {placedOrder.customerName}!
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-lg mx-auto">
            Your order has been received and automatically logged into the Hands Holding Dispatch
            &amp; Admin Dashboard. Our Negombo team will reach out on{" "}
            <strong className="font-mono text-[#0d1117]">{placedOrder.phone}</strong> to finalize
            delivery.
          </p>

          <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left space-y-3 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-400">Fulfillment</div>
                <div className="font-semibold text-[#0d1117] mt-0.5">
                  {placedOrder.deliveryMethod === "pickup"
                    ? "Negombo Showroom Pickup"
                    : `${placedOrder.address}, ${placedOrder.city} (${placedOrder.district})`}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-400">Payment Method</div>
                <div className="font-semibold text-[#0d1117] mt-0.5">
                  {placedOrder.paymentMethod.replace("_", " ")} •{" "}
                  <span className="uppercase text-emerald-700">{placedOrder.paymentStatus}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {placedOrder.items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-2">
                  <span className="text-slate-700">
                    {item.name} × <strong className="font-mono">{item.quantity}</strong>
                  </span>
                  <span className="font-mono font-semibold text-[#0d1117] shrink-0">
                    {formatLKR(item.priceLKR * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-base text-[#0d1117]">
              <span>Grand Total</span>
              <span className="font-mono text-lg">{formatLKR(placedOrder.totalLKR)}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-6 py-3.5 text-sm font-bold text-white transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Receipt on WhatsApp</span>
            </a>
            <Link
              href="/admin/orders"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-3.5 text-sm font-bold text-[#0d1117] transition"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>View Live in Admin Panel</span>
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0d1117] hover:bg-[#1e293b] px-5 py-3.5 text-sm font-bold text-white transition"
            >
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartDetails.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#0d1117]">
          Your checkout cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Add products from our store to arrange island-wide delivery or Negombo showroom pickup.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#d4181f] px-6 py-3 text-sm font-bold text-white"
        >
          Browse Electronics Store
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0d1117] mb-5"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Shop</span>
      </Link>

      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117] mb-7">
        Checkout &amp; Delivery Arrangement
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Customer, Delivery, Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Customer Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0d1117] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d1117] text-xs text-white">
                1
              </span>
              <span>Contact Information</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Full Name *</label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Kasun Perera"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="077 123 4567"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Email Address (optional for invoice copy)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
              />
            </div>
          </div>

          {/* 2. Delivery / Pickup */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0d1117] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d1117] text-xs text-white">
                2
              </span>
              <span>Delivery Arrangement</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod("delivery")}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  deliveryMethod === "delivery"
                    ? "border-[#d4181f] bg-red-50/40"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Truck className="h-5 w-5 text-[#d4181f] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#0d1117]">Island-Wide Delivery</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Doorstep delivery across all 25 districts
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  deliveryMethod === "pickup"
                    ? "border-[#d4181f] bg-red-50/40"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Store className="h-5 w-5 text-[#d4181f] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#0d1117]">Negombo Store Pickup</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    FREE • 156/A Mirigama Rd, Deen Junction
                  </div>
                </div>
              </button>
            </div>

            {deliveryMethod === "delivery" ? (
              <div className="space-y-4 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">District *</label>
                    <select
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        setCity(e.target.value.split(" / ")[0]);
                      }}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                    >
                      {SRI_LANKA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Town / City *</label>
                    <input
                      required
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Street Address &amp; Landmark *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Building No, Road, Nearest Junction"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Preferred Delivery Date
                    </label>
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Delivery Instructions
                    </label>
                    <input
                      type="text"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="e.g. Call before arriving, gate code"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600">
                  Estimated Dispatch:{" "}
                  <strong className="text-[#0d1117]">
                    {estimateDeliveryETA(district, deliveryMethod)}
                  </strong>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 space-y-1">
                <div className="font-bold">Hands Holding Flagship Showroom</div>
                <div>{siteContent.address}</div>
                <div>{siteContent.openingHours}</div>
              </div>
            )}
          </div>

          {/* 3. Payment Method */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0d1117] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d1117] text-xs text-white">
                3
              </span>
              <span>Payment Method</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: "COD" as const,
                  title: "Cash on Delivery",
                  desc: "Pay cash at doorstep",
                  icon: Banknote,
                },
                {
                  id: "BANK_TRANSFER" as const,
                  title: "Bank Deposit",
                  desc: "Commercial Bank",
                  icon: Building,
                },
                {
                  id: "CARD" as const,
                  title: "Card / PayHere",
                  desc: "Visa & Mastercard",
                  icon: CreditCard,
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                    paymentMethod === m.id
                      ? "border-[#0d1117] bg-slate-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <m.icon className="h-5 w-5 text-[#d4181f] mb-2" />
                  <div className="text-sm font-bold text-[#0d1117]">{m.title}</div>
                  <div className="text-xs text-slate-500">{m.desc}</div>
                </button>
              ))}
            </div>

            {paymentMethod === "BANK_TRANSFER" && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
                <div className="font-bold text-[#0d1117]">
                  Direct Bank Deposit Account Details
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-slate-700">
                  <div>Bank: {siteContent.bankDetails.bankName}</div>
                  <div>Branch: {siteContent.bankDetails.branch}</div>
                  <div>Name: {siteContent.bankDetails.accountName}</div>
                  <div className="font-bold text-[#0d1117]">
                    A/C: {siteContent.bankDetails.accountNumber}
                  </div>
                </div>
                <input
                  type="text"
                  value={bankRef}
                  onChange={(e) => setBankRef(e.target.value)}
                  placeholder="Optional: Paste Transfer Reference / Slip Number"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0d1117] focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#0d1117]">Order Summary</h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cartDetails.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 rounded-xl bg-slate-50 border border-slate-200 p-1">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0d1117] font-mono text-[10px] font-bold text-white">
                      {quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[#0d1117] line-clamp-1">
                      {product.name}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">{product.sku}</div>
                  </div>
                  <div className="font-mono text-xs font-bold text-[#0d1117] shrink-0">
                    {formatLKR(product.priceLKR * quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Promo code */}
            <div className="border-t border-slate-100 pt-4">
              {appliedPromoCode ? (
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-800">
                    <Tag className="h-3.5 w-3.5" />
                    Code <span className="font-mono">{appliedPromoCode}</span> applied
                  </span>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Voucher code (e.g. XMAS2026)"
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono uppercase placeholder:normal-case placeholder:font-sans"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="rounded-xl bg-[#0d1117] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              )}
              {promoMsg && <p className="mt-1.5 text-[11px] text-slate-500">{promoMsg}</p>}
            </div>

            {/* Totals */}
            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-semibold text-[#0d1117]">
                  {formatLKR(cartSubtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Voucher Discount ({appliedPromoCode})</span>
                  <span className="font-mono font-bold">-{formatLKR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-mono font-semibold text-[#0d1117]">
                  {finalDeliveryFee === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE</span>
                  ) : (
                    formatLKR(finalDeliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[#0d1117]">
                <span>Total Payable</span>
                <span className="font-mono text-xl">{formatLKR(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#d4181f] hover:bg-[#b51218] py-4 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition cursor-pointer"
            >
              Confirm Order &amp; Arrange Delivery
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Instant Admin Dispatch Sync • Genuine Hands Holding Warranty</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
