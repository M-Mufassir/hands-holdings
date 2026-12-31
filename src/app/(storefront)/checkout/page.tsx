"use client";

import React, { useEffect, useState } from "react";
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
  ShoppingBag,
  Upload,
  FileText,
  Download,
  Lock,
  AlertCircle,
  X,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Invoice, Order, PaymentMethod } from "@/lib/types";
import {
  SRI_LANKA_DISTRICTS,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  calculateDeliveryFee,
  estimateDeliveryETA,
  formatLKR,
  getReceiptViewerUrl,
  isNegomboCodArea,
} from "@/lib/utils";

export default function CheckoutPage() {
  const {
    cart,
    products,
    cartSubtotal,
    siteContent,
    submitOrder,
    uploadPaymentReceipt,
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("BANK_TRANSFER");
  const [bankRef, setBankRef] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [receiptKind, setReceiptKind] = useState<"image" | "pdf" | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [placedInvoice, setPlacedInvoice] = useState<Invoice | null>(null);

  const codAvailable = deliveryMethod === "pickup" || isNegomboCodArea(district);

  // Automatically switch away from COD if user chooses a district outside Negombo
  useEffect(() => {
    if (!codAvailable && paymentMethod === "COD") {
      setPaymentMethod("BANK_TRANSFER");
    }
  }, [codAvailable, paymentMethod]);

  const cartDetails = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as { productId: string; quantity: number; product: (typeof products)[number] }[];

  const isPriceRequestCart = cartDetails.some((c) => Boolean(c.product.priceOnRequest));

  const finalDeliveryFee = calculateDeliveryFee(
    district,
    deliveryMethod,
    cartSubtotal,
    siteContent.deliveryRates
  );
  const grandTotal = cartSubtotal + finalDeliveryFee;

  const handleReceiptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingReceipt(true);
    setErrorMsg("");
    const uploaded = await uploadPaymentReceipt(file);
    setUploadingReceipt(false);
    if (uploaded) {
      setReceiptUrl(uploaded.url);
      setReceiptKind(uploaded.kind);
    }
    e.target.value = "";
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartDetails.length === 0 || submitting) return;

    if (!isPriceRequestCart && paymentMethod === "CARD") {
      setErrorMsg("Online Card Payment is coming soon. Please select Bank/Mobile Transfer or COD (Negombo area only).");
      return;
    }

    if (!isPriceRequestCart && deliveryMethod === "delivery" && paymentMethod === "COD" && !codAvailable) {
      setErrorMsg("Cash on Delivery (COD) is available only in the Negombo area.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const effectivePaymentMethod: PaymentMethod = isPriceRequestCart
      ? codAvailable
        ? paymentMethod === "COD"
          ? "COD"
          : "BANK_TRANSFER"
        : "BANK_TRANSFER"
      : paymentMethod;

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
      deliveryNotes:
        [
          deliveryNotes.trim(),
          !isPriceRequestCart && paymentMethod === "BANK_TRANSFER" && bankRef.trim()
            ? `Bank/Mobile Ref: ${bankRef.trim()}`
            : "",
        ]
          .filter(Boolean)
          .join(" | ") || undefined,
      paymentMethod: effectivePaymentMethod,
      isPriceRequest: isPriceRequestCart,
      paymentStatus: isPriceRequestCart
        ? "awaiting_quote"
        : paymentMethod === "BANK_TRANSFER" && (receiptUrl || bankRef.trim())
        ? "slip_uploaded"
        : "pending",
      paymentReceiptUrl:
        !isPriceRequestCart && paymentMethod === "BANK_TRANSFER" && receiptUrl
          ? receiptUrl
          : undefined,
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
      subtotalLKR: isPriceRequestCart ? 0 : cartSubtotal,
      discountLKR: 0,
      deliveryFeeLKR: finalDeliveryFee,
      totalLKR: isPriceRequestCart ? 0 : grandTotal,
    });

    setSubmitting(false);

    if (!result.ok || !result.order) {
      setErrorMsg(result.error || "Unable to complete order. Please verify details and retry.");
      return;
    }

    clearCart();
    setPlacedOrder(result.order);
    setPlacedInvoice(result.invoice || null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (placedOrder) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const waHref = buildWhatsAppUrl(
      siteContent.whatsappNumber,
      buildOrderWhatsAppMessage(placedOrder, origin)
    );
    const invoiceId = placedInvoice?.id || placedOrder.invoiceId;
    const invoiceNumber = placedInvoice?.invoiceNumber || placedOrder.invoiceNumber;
    const isAwaitingQuote =
      Boolean(placedOrder.isPriceRequest) &&
      (placedOrder.paymentStatus === "awaiting_quote" ||
        placedOrder.orderStatus === "quote_requested");
    const statusBanner = isAwaitingQuote
      ? {
          label: "PRICE QUOTE REQUESTED",
          cls: "bg-amber-50 text-amber-900 border-amber-300",
          note: "Your price request is now with our Negombo team! Once we confirm the exact prices, you'll receive a WhatsApp link (or refresh your Quote Portal below) to upload your Bank Transfer slip or confirm Negombo COD.",
        }
      : placedOrder.paymentStatus === "slip_uploaded"
        ? {
            label: "PENDING VERIFICATION",
            cls: "bg-amber-50 text-amber-800 border-amber-200",
            note: "Your transfer receipt has been submitted to our Admin team for verification. Once confirmed, we will dispatch your order and issue a PAID invoice.",
          }
        : {
            label: "PAYMENT PENDING",
            cls: "bg-red-50 text-[#b91c1c] border-red-200",
            note:
              placedOrder.paymentMethod === "BANK_TRANSFER"
                ? "Please complete your bank/mobile transfer and send the receipt via our Orders WhatsApp button below for fast verification."
                : "Cash on Delivery confirmed for Negombo area. Please keep the exact total ready upon arrival.",
          };

    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-mono text-xs font-bold text-emerald-700">
              ORDER #{placedOrder.orderNumber}
            </span>
            {invoiceNumber && (
              <span className="inline-block rounded-full bg-slate-100 border border-slate-200 px-3 py-1 font-mono text-xs font-bold text-slate-800">
                INVOICE #{invoiceNumber}
              </span>
            )}
            <span className={`inline-block rounded-full border px-3 py-1 font-mono text-xs font-bold ${statusBanner.cls}`}>
              {statusBanner.label}
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
            Thank You, {placedOrder.customerName}!
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto">
            {statusBanner.note}
          </p>

          <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left space-y-3 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-400">Fulfillment</div>
                <div className="font-semibold text-[#0d1117] mt-0.5">
                  {placedOrder.deliveryMethod === "pickup"
                    ? "Negombo Showroom Pickup (Free)"
                    : `${placedOrder.address}, ${placedOrder.city} (${placedOrder.district})`}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-400">Payment Method</div>
                <div className="font-semibold text-[#0d1117] mt-0.5">
                  {placedOrder.paymentMethod === "BANK_TRANSFER"
                    ? "Online Bank / Mobile Transfer"
                    : "Cash on Delivery (Negombo Area)"}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {placedOrder.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                  <span className="text-slate-700">
                    {item.itemCode && (
                      <span className="mr-1.5 rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        #{item.itemCode}
                      </span>
                    )}
                    {item.name} × <strong className="font-mono">{item.quantity}</strong>
                  </span>
                  <span className="font-mono font-semibold text-[#0d1117] shrink-0">
                    {isAwaitingQuote || item.priceOnRequest
                      ? "Price on Request"
                      : formatLKR(item.priceLKR * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {!isAwaitingQuote && (
              <>
                <div className="border-t border-slate-200 pt-2.5 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatLKR(placedOrder.subtotalLKR)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Charge</span>
                    <span className="font-mono">
                      {placedOrder.deliveryFeeLKR === 0
                        ? "Rs. 0 (Pickup)"
                        : formatLKR(placedOrder.deliveryFeeLKR)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-base text-[#0d1117]">
                  <span>Grand Total</span>
                  <span className="font-mono text-lg">{formatLKR(placedOrder.totalLKR)}</span>
                </div>
              </>
            )}

            {placedOrder.paymentReceiptUrl && (
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Payment Receipt Uploaded for Admin Verification
                </span>
                <a
                  href={getReceiptViewerUrl(placedOrder.paymentReceiptUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#d4181f] underline"
                >
                  View Receipt
                </a>
              </div>
            )}
          </div>

          {/* Action Buttons: Customer Quote / Slip Portal + Download Invoice PDF + WhatsApp Dispatch */}
          <div className="mt-7 flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
            <Link
              href={`/quote/${placedOrder.orderNumber}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition"
            >
              <Upload className="h-4 w-4" />
              <span>
                {isAwaitingQuote
                  ? "Open Quote Status & Slip Upload Page"
                  : "Track Order / Upload Payment Slip"}
              </span>
            </Link>
            {!isAwaitingQuote && invoiceId && (
              <a
                href={`/api/invoices/${invoiceId}/pdf?download=1`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-3.5 text-sm font-bold text-[#0d1117] transition"
              >
                <Download className="h-4 w-4" />
                <span>Download Invoice PDF ({statusBanner.label})</span>
              </a>
            )}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-6 py-3.5 text-sm font-bold text-white transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>
                {isAwaitingQuote ? "Send Price Request on WhatsApp" : "Send Order & Receipt on WhatsApp"}
              </span>
            </a>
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
    <div className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-8 sm:py-10">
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

      {errorMsg && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          <AlertCircle className="h-5 w-5 text-[#d4181f] shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Customer, Delivery, Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Customer Information */}
          <div className="techno-card rounded-2xl p-6 space-y-4">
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
          <div className="techno-card rounded-2xl p-6 space-y-4">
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
                    Negombo {formatLKR(siteContent.deliveryRates.negombo)} • Colombo{" "}
                    {formatLKR(siteContent.deliveryRates.colombo)} • Island-Wide{" "}
                    {formatLKR(siteContent.deliveryRates.islandWide)}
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
                    Rs. 0 • {siteContent.address}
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

                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Estimated Dispatch:{" "}
                    <strong className="text-[#0d1117]">
                      {estimateDeliveryETA(district, deliveryMethod)}
                    </strong>
                  </span>
                  <span className="font-mono font-bold text-[#d4181f]">
                    Delivery Fee: {formatLKR(finalDeliveryFee)}
                  </span>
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

          {/* 3. Payment Method OR Price Request Flow Notice */}
          {isPriceRequestCart ? (
            <div className="techno-card rounded-2xl border-amber-300/90 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/50 p-6 space-y-4">
              <h2 className="font-display text-base font-extrabold text-[#0d1117] flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-white">
                  3
                </span>
                <span>How Price-on-Request &amp; Slip Upload Works</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-amber-200 bg-white p-3.5 space-y-1">
                  <div className="font-mono text-[10px] font-extrabold uppercase text-amber-700">
                    Step 1 • Now
                  </div>
                  <div className="font-bold text-[#0a0e16]">Submit Free Request</div>
                  <p className="text-[11px] text-slate-600">
                    No payment needed now. Send your item list to Hands Holding Negombo.
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-white p-3.5 space-y-1">
                  <div className="font-mono text-[10px] font-extrabold uppercase text-amber-700">
                    Step 2 • Quote Sent
                  </div>
                  <div className="font-bold text-[#0a0e16]">Official Price Generated</div>
                  <p className="text-[11px] text-slate-600">
                    Our team confirms exact prices &amp; sends your personal Quote Portal link via
                    WhatsApp.
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-white p-3.5 space-y-1">
                  <div className="font-mono text-[10px] font-extrabold uppercase text-emerald-700">
                    Step 3 • Proceed
                  </div>
                  <div className="font-bold text-[#0a0e16]">Upload Bank Slip / COD</div>
                  <p className="text-[11px] text-slate-600">
                    Open your Quote Link to upload your Bank Transfer receipt or confirm Negombo COD.
                  </p>
                </div>
              </div>
            </div>
          ) : (
          <div className="techno-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0d1117] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d1117] text-xs text-white">
                3
              </span>
              <span>Payment Method</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Online Bank / Mobile Transfer */}
              <button
                type="button"
                onClick={() => setPaymentMethod("BANK_TRANSFER")}
                className={`relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  paymentMethod === "BANK_TRANSFER"
                    ? "border-[#0d1117] bg-slate-50 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="absolute right-2.5 top-2.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-extrabold uppercase text-emerald-800">
                  Island-Wide
                </span>
                <Building className="h-5 w-5 text-[#d4181f] mb-2" />
                <div className="text-sm font-bold text-[#0d1117]">Bank / Mobile Pay</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Transfer &amp; upload receipt for verification
                </div>
              </button>

              {/* Cash on Delivery — Strictly Negombo Only */}
              <button
                type="button"
                disabled={!codAvailable}
                onClick={() => codAvailable && setPaymentMethod("COD")}
                className={`relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                  !codAvailable
                    ? "border-slate-200 bg-slate-100/80 opacity-65 cursor-not-allowed"
                    : paymentMethod === "COD"
                    ? "border-[#0d1117] bg-slate-50 shadow-xs cursor-pointer"
                    : "border-slate-200 hover:border-slate-300 cursor-pointer"
                }`}
              >
                <span
                  className={`absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                    codAvailable
                      ? "bg-amber-100 text-amber-800"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  Negombo Only
                </span>
                <Banknote className="h-5 w-5 text-[#d4181f] mb-2" />
                <div className="text-sm font-bold text-[#0d1117]">Cash on Delivery</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {codAvailable
                    ? "COD available in Negombo area"
                    : "COD available only in Negombo area"}
                </div>
              </button>

              {/* Card Payment — Disabled Coming Soon */}
              <div
                aria-disabled="true"
                className="relative flex flex-col items-start rounded-2xl border-2 border-dashed border-slate-200 bg-slate-100/70 p-4 text-left opacity-70 select-none cursor-not-allowed"
              >
                <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[9px] font-extrabold uppercase text-white">
                  <Lock className="h-2.5 w-2.5" />
                  Coming Soon
                </span>
                <CreditCard className="h-5 w-5 text-slate-400 mb-2" />
                <div className="text-sm font-bold text-slate-500">Card Payment</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Visa / Mastercard online gateway coming soon
                </div>
              </div>
            </div>

            {!codAvailable && deliveryMethod === "delivery" && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Notice:</strong> Cash on Delivery (COD) is available{" "}
                  <strong>only in the Negombo area</strong>. For{" "}
                  <strong>{district}</strong>, please pay via Online Bank / Mobile Banking and
                  upload your payment receipt below.
                </span>
              </div>
            )}

            {paymentMethod === "BANK_TRANSFER" && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4 text-xs">
                <div>
                  <div className="font-bold text-[#0d1117] text-sm">
                    Online Bank &amp; Mobile Transfer Details
                  </div>
                  <p className="text-slate-500 mt-0.5">
                    Transfer <strong>{formatLKR(grandTotal)}</strong> via Online Banking, FriMi,
                    Genie, or Bank Deposit, then upload your payment receipt below (and optionally
                    share via our Orders WhatsApp after checkout) for instant Admin verification.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-white border border-slate-200 p-3.5 font-mono text-slate-700">
                  <div>
                    <span className="text-slate-400 font-sans text-[11px] block">Bank</span>
                    <strong>{siteContent.bankDetails.bankName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 font-sans text-[11px] block">Branch</span>
                    <strong>{siteContent.bankDetails.branch}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 font-sans text-[11px] block">Account Name</span>
                    <strong>{siteContent.bankDetails.accountName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 font-sans text-[11px] block">Account Number</span>
                    <strong className="text-[#d4181f] text-sm">
                      {siteContent.bankDetails.accountNumber}
                    </strong>
                  </div>
                </div>

                {/* Upload Payment Slip / Screenshot */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#0d1117]">
                    Upload Payment Receipt / Transfer Slip (JPG, PNG, WebP or PDF)
                  </label>
                  {receiptUrl ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50/70 p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {receiptKind === "pdf" ? (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-100 text-[#d4181f]">
                            <FileText className="h-6 w-6" />
                          </div>
                        ) : (
                          <img
                            src={receiptUrl}
                            alt="Uploaded payment receipt"
                            className="h-12 w-12 shrink-0 rounded-lg object-cover border border-emerald-300 bg-white"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-emerald-900 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            Receipt Attached — Ready for Admin Verification
                          </div>
                          <a
                            href={getReceiptViewerUrl(receiptUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-emerald-700 underline truncate block"
                          >
                            Preview Uploaded Slip
                          </a>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setReceiptUrl("");
                          setReceiptKind(null);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-red-600 cursor-pointer"
                        title="Remove receipt"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-[#d4181f] hover:bg-red-50/20 px-4 py-5 text-center transition cursor-pointer">
                      {uploadingReceipt ? (
                        <>
                          <Loader2 className="h-6 w-6 animate-spin text-[#d4181f]" />
                          <span className="font-semibold text-slate-700">
                            Uploading &amp; securing payment slip...
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-[#d4181f]">
                            <Upload className="h-5 w-5" />
                          </div>
                          <div className="font-bold text-slate-800">
                            Click to Upload Bank / Mobile Transfer Screenshot or PDF
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <ImageIcon className="h-3.5 w-3.5" />
                            Sent securely to Hands Holding Admin Panel &amp; WhatsApp confirmation
                          </div>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleReceiptFileChange}
                        className="hidden"
                        disabled={uploadingReceipt}
                      />
                    </label>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Transfer Reference Number (optional)
                  </label>
                  <input
                    type="text"
                    value={bankRef}
                    onChange={(e) => setBankRef(e.target.value)}
                    placeholder="e.g. FT2612345678 / Mobile Banking Ref"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0d1117] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
          )}
        </div>

        {/* Right: Sticky Summary */}
        <div className="lg:col-span-5">
          <div className="techno-card sticky top-24 rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#0d1117]">
              {isPriceRequestCart ? "Price Request Summary" : "Order Summary"}
            </h2>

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
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                      {product.itemCode && (
                        <span className="rounded bg-slate-900 px-1 py-0.2 text-[9px] font-bold text-white">
                          #{product.itemCode}
                        </span>
                      )}
                      <span>{product.sku}</span>
                    </div>
                  </div>
                  <div className="font-mono text-xs font-bold text-[#0d1117] shrink-0">
                    {product.priceOnRequest ? (
                      <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-sans text-[10px] font-extrabold uppercase text-amber-900">
                        On Request
                      </span>
                    ) : (
                      formatLKR(product.priceLKR * quantity)
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            {isPriceRequestCart ? (
              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items Total</span>
                  <span className="font-bold text-amber-800">Quoted by Admin</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {deliveryMethod === "pickup"
                      ? "Negombo Showroom Pickup"
                      : `Estimated Delivery (${district.split(" / ")[0]})`}
                  </span>
                  <span className="font-mono font-semibold text-[#0d1117]">
                    {finalDeliveryFee === 0 ? (
                      <span className="text-emerald-600 font-bold">Rs. 0</span>
                    ) : (
                      formatLKR(finalDeliveryFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[#0d1117]">
                  <span>Due Now</span>
                  <span className="font-mono text-lg text-emerald-700">Rs. 0 (Free Quote)</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal</span>
                  <span className="font-mono font-semibold text-[#0d1117]">
                    {formatLKR(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {deliveryMethod === "pickup"
                      ? "Negombo Showroom Pickup"
                      : `Delivery Charge (${district.split(" / ")[0]})`}
                  </span>
                  <span className="font-mono font-semibold text-[#0d1117]">
                    {finalDeliveryFee === 0 ? (
                      <span className="text-emerald-600 font-bold">Rs. 0</span>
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
            )}

            <button
              type="submit"
              disabled={submitting || uploadingReceipt}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] disabled:opacity-60 py-4 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {isPriceRequestCart
                      ? "Submitting Price Request..."
                      : "Confirming Order & Generating Invoice PDF..."}
                  </span>
                </>
              ) : (
                <span>
                  {isPriceRequestCart
                    ? "Submit Official Price Request (Free)"
                    : "Place Order & Generate Invoice PDF"}
                </span>
              )}
            </button>

            <div className="space-y-1.5 text-[11px] text-slate-500 text-center">
              <div className="flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>
                  {isPriceRequestCart
                    ? "Upload payment slip online once Hands Holding confirms your price"
                    : "Auto Invoice PDF generated (Payment Pending until verified)"}
                </span>
              </div>
              <div>COD available in Negombo only • Island-wide Bank/Mobile Transfer</div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
