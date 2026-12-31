"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  Building,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  buildWhatsAppUrl,
  formatLKR,
  formatShortDate,
  getReceiptViewerUrl,
  isPdfReceiptUrl,
} from "@/lib/utils";

interface TrackedQuoteData {
  orderNumber: string;
  invoiceId: string | null;
  invoiceNumber: string | null;
  invoiceNotes: string | null;
  customerName: string;
  city: string;
  district: string;
  deliveryMethod: "delivery" | "pickup";
  deliveryDate: string | null;
  paymentMethod: string;
  paymentStatus: string;
  paymentReceiptUrl: string | null;
  isPriceRequest: boolean;
  orderStatus: string;
  awaitingQuote: boolean;
  codEligible: boolean;
  subtotalLKR: number;
  discountLKR: number;
  deliveryFeeLKR: number;
  totalLKR: number;
  createdAt: string;
  updatedAt: string;
  items: {
    productId: string;
    itemCode: string;
    sku: string;
    name: string;
    image: string;
    quantity: number;
    priceLKR: number;
    priceOnRequest: boolean;
  }[];
}

interface TrackedResponse {
  quote: TrackedQuoteData;
  bankDetails: {
    bankName: string;
    branch: string;
    accountName: string;
    accountNumber: string;
  };
  storeContact: {
    storeName: string;
    whatsappNumber: string;
    servicePhone: string;
    secondaryPhone: string;
    address: string;
  };
}

export default function CustomerQuotePortalPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = decodeURIComponent(params.orderNumber || "");
  const { uploadPaymentReceipt, showToast } = useStore();

  const [data, setData] = useState<TrackedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedAcct, setCopiedAcct] = useState(false);

  const [payOption, setPayOption] = useState<"BANK_TRANSFER" | "COD">("BANK_TRANSFER");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [receiptKind, setReceiptKind] = useState<"image" | "pdf" | null>(null);
  const [bankRef, setBankRef] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadQuote = useCallback(async () => {
    if (!orderNumber) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNumber)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Quote reference not found.");
        setData(null);
      } else {
        setData(json as TrackedResponse);
      }
    } catch {
      setErrorMsg("Unable to connect right now. Please try refreshing.");
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    loadQuote();
  }, [loadQuote]);

  const handleCopyAccount = async () => {
    if (!data?.bankDetails.accountNumber) return;
    try {
      await navigator.clipboard.writeText(data.bankDetails.accountNumber);
      setCopiedAcct(true);
      setTimeout(() => setCopiedAcct(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    const uploaded = await uploadPaymentReceipt(file);
    setUploading(false);
    if (uploaded) {
      setReceiptUrl(uploaded.url);
      setReceiptKind(uploaded.kind);
    }
    e.target.value = "";
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || submitting) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNumber)}/slip`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          payOption === "COD"
            ? { action: "confirm_cod" }
            : {
                action: "upload_slip",
                paymentReceiptUrl: receiptUrl,
                bankRef: bankRef.trim(),
              }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Submission failed. Please try again.");
      } else {
        setSubmitSuccess(
          payOption === "COD"
            ? "Cash on Delivery confirmed! Our Negombo dispatch team has been notified."
            : "Payment slip uploaded! Hands Holding Admin will verify and issue your PAID invoice shortly."
        );
        showToast(
          payOption === "COD"
            ? "Negombo COD order confirmed!"
            : "Payment slip uploaded to Admin!"
        );
        setReceiptUrl("");
        setBankRef("");
        await loadQuote();
      }
    } catch {
      setErrorMsg("Network error submitting payment confirmation.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center space-y-3">
        <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#d4181f]" />
        <p className="text-sm font-semibold text-slate-600">
          Loading quote <span className="font-mono font-bold text-[#0a0e16]">{orderNumber}</span>...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 border border-red-200 text-[#d4181f]">
          <FileText className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#0a0e16]">
          Quote Reference Not Found
        </h1>
        <p className="text-sm text-slate-600">{errorMsg}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/quote"
            className="rounded-xl bg-[#0a0e16] px-5 py-2.5 text-xs font-bold text-white"
          >
            Try Another Reference
          </Link>
          <Link
            href="/shop"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0a0e16]"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const { quote, bankDetails, storeContact } = data;
  const isPaid = quote.paymentStatus === "paid";
  const isSlipUploaded = quote.paymentStatus === "slip_uploaded";
  const isCodConfirmed = quote.paymentMethod === "COD" && quote.orderStatus === "confirmed";
  const canSubmitPayment = !quote.awaitingQuote && !isPaid;

  const activeStage = isPaid
    ? 4
    : isSlipUploaded || isCodConfirmed
    ? 3
    : !quote.awaitingQuote
    ? 2
    : 1;

  const whatsappFollowUp = buildWhatsAppUrl(
    storeContact.whatsappNumber,
    quote.awaitingQuote
      ? `Hello Hands Holding! Following up on my Price Request *${quote.orderNumber}*. Could you please share the confirmed quotation?`
      : isSlipUploaded
      ? `Hello Hands Holding! I have uploaded my bank transfer slip for *${quote.orderNumber}* (Total: ${formatLKR(
          quote.totalLKR
        )}) on the website. Please verify and confirm dispatch!`
      : `Hello Hands Holding! Regarding Quote/Order *${quote.orderNumber}* (Total: ${formatLKR(
          quote.totalLKR
        )}).`
  );

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-6 py-7 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0a0e16]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Shop</span>
        </Link>
        <button
          type="button"
          onClick={loadQuote}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Top Dark Header + 4-Step Live Tracker */}
      <div className="bg-techno-dark overflow-hidden rounded-3xl border border-slate-700/80 p-5 sm:p-8 text-white shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-200">
              <span>{quote.isPriceRequest ? "Price Request & Slip Portal" : "Order & Payment Portal"}</span>
            </div>
            <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold flex flex-wrap items-center gap-2.5">
              <span className="font-mono">{quote.orderNumber}</span>
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider ${
                  isPaid
                    ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200"
                    : isSlipUploaded
                    ? "bg-sky-500/20 border border-sky-400/50 text-sky-200"
                    : quote.awaitingQuote
                    ? "bg-amber-500/20 border border-amber-400/50 text-amber-200"
                    : "bg-[#d4181f]/30 border border-[#ff7a82]/50 text-[#ffd1d4]"
                }`}
              >
                {isPaid
                  ? "PAID — Verified"
                  : isSlipUploaded
                  ? "Slip Uploaded — Verifying"
                  : quote.awaitingQuote
                  ? "Awaiting Admin Price Quote"
                  : "Quote Ready — Proceed to Pay"}
              </span>
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
              Customer: <strong className="text-white">{quote.customerName}</strong> •{" "}
              {quote.deliveryMethod === "pickup"
                ? "Negombo Showroom Pickup"
                : `${quote.city} (${quote.district})`}{" "}
              • Submitted {formatShortDate(quote.createdAt)}
            </p>
          </div>

          <a
            href={whatsappFollowUp}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition self-start"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Message Orders Desk</span>
          </a>
        </div>

        {/* 4-Step Progress Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { step: 1, title: "Request Logged", desc: "Received by Negombo team" },
            { step: 2, title: "Price Confirmed", desc: "Official LKR quote ready" },
            { step: 3, title: "Slip / COD Sent", desc: "Payment confirmation" },
            { step: 4, title: "Verified & Dispatch", desc: "PAID invoice & delivery" },
          ].map((st) => {
            const done = activeStage >= st.step;
            const current = activeStage === st.step;
            return (
              <div
                key={st.step}
                className={`rounded-2xl border p-3 transition ${
                  done
                    ? current
                      ? "border-[#ff6b72] bg-[#d4181f]/20"
                      : "border-emerald-400/40 bg-emerald-500/12"
                    : "border-white/10 bg-white/[0.04] opacity-60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-extrabold ${
                      done
                        ? current
                          ? "bg-[#d4181f] text-white"
                          : "bg-emerald-500 text-white"
                        : "bg-white/10 text-slate-400"
                    }`}
                  >
                    {done && !current ? <Check className="h-3.5 w-3.5" /> : st.step}
                  </span>
                  <span className="font-display text-xs font-extrabold text-white">{st.title}</span>
                </div>
                <div className="mt-1 text-[10.5px] text-slate-300">{st.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {submitSuccess && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 flex items-start gap-3 text-emerald-950">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm font-semibold">{submitSuccess}</div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-xs sm:text-sm font-semibold text-red-800">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Requested Items & Confirmed Quote Breakdown */}
        <div className="lg:col-span-7 techno-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0a0e16]">
                {quote.awaitingQuote ? "Requested Items (Pricing Pending)" : "Confirmed Quotation Summary"}
              </h2>
              {quote.invoiceNumber && (
                <p className="text-xs text-slate-500">
                  Invoice / Quote Ref:{" "}
                  <strong className="font-mono text-[#0a0e16]">{quote.invoiceNumber}</strong>
                </p>
              )}
            </div>
            {!quote.awaitingQuote && quote.invoiceId && (
              <a
                href={`/api/invoices/${quote.invoiceId}/pdf?download=1`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-3.5 py-2 text-xs font-bold text-white transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isPaid ? "Download PAID Invoice PDF" : "Download Quotation PDF"}</span>
              </a>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {quote.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-center gap-3 py-3">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl border border-slate-200 bg-white object-contain p-1 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                    {item.itemCode && (
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-bold text-white">
                        #{item.itemCode}
                      </span>
                    )}
                    <span className="text-slate-500">{item.sku}</span>
                  </div>
                  <div className="mt-0.5 text-xs sm:text-sm font-bold text-[#0a0e16]">
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    Qty: <strong className="font-mono text-[#0a0e16]">{item.quantity}</strong>
                    {!quote.awaitingQuote && item.priceLKR > 0 && (
                      <>
                        {" "}
                        × <span className="font-mono">{formatLKR(item.priceLKR)}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  {quote.awaitingQuote || item.priceOnRequest ? (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold uppercase text-amber-900">
                      <Clock className="h-3 w-3" />
                      Quoting
                    </span>
                  ) : (
                    <div className="font-mono text-sm font-extrabold text-[#0a0e16]">
                      {formatLKR(item.priceLKR * item.quantity)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {quote.awaitingQuote ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3 text-xs text-amber-950">
              <Clock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-extrabold text-sm">
                  Hands Holding is Preparing Your Exact Prices
                </div>
                <p className="leading-relaxed">
                  Our Negombo team reviews each item&apos;s live availability and generates your
                  official quotation. As soon as your quote is confirmed, we&apos;ll send you a
                  WhatsApp alert and this page will unlock your Bank Transfer Slip Upload / COD
                  confirmation automatically.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-mono font-bold text-[#0a0e16]">
                  {formatLKR(quote.subtotalLKR)}
                </span>
              </div>
              {quote.discountLKR > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Special Discount</span>
                  <span className="font-mono font-bold">-{formatLKR(quote.discountLKR)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>
                  {quote.deliveryMethod === "pickup"
                    ? "Negombo Showroom Pickup"
                    : `Delivery Charge (${quote.district})`}
                </span>
                <span className="font-mono font-bold text-[#0a0e16]">
                  {quote.deliveryFeeLKR === 0 ? "FREE" : formatLKR(quote.deliveryFeeLKR)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base sm:text-lg font-extrabold text-[#0a0e16]">
                <span>Total Payable</span>
                <span className="font-mono text-[#d4181f]">{formatLKR(quote.totalLKR)}</span>
              </div>
              {quote.invoiceNotes && (
                <p className="pt-1 text-xs text-slate-500">Note: {quote.invoiceNotes}</p>
              )}
            </div>
          )}
        </div>

        {/* Right: Proceed to Payment / Upload Slip Box */}
        <div className="lg:col-span-5 space-y-4">
          {quote.awaitingQuote ? (
            <div className="techno-card rounded-2xl p-6 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-display text-base font-extrabold text-[#0a0e16]">
                Payment Unlocks After Quote Confirmation
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                No payment is needed right now. Bookmark this page or wait for our WhatsApp message
                — once confirmed, refresh this screen to upload your bank slip.
              </p>
              <button
                type="button"
                onClick={loadQuote}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Check If Quote Is Ready</span>
              </button>
            </div>
          ) : isPaid ? (
            <div className="techno-card rounded-2xl border-emerald-300 bg-emerald-50/70 p-6 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-display text-lg font-extrabold text-emerald-950">
                Payment Verified — Order PAID!
              </h3>
              <p className="text-xs text-emerald-900 leading-relaxed">
                Thank you! Hands Holding has verified your payment of{" "}
                <strong className="font-mono">{formatLKR(quote.totalLKR)}</strong> and your order is
                being prepared for {quote.deliveryMethod === "pickup" ? "showroom pickup" : "delivery"}.
              </p>
              {quote.invoiceId && (
                <a
                  href={`/api/invoices/${quote.invoiceId}/pdf?download=1`}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white shadow-sm"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Official PAID Invoice</span>
                </a>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleConfirmPayment}
              className="techno-card rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0a0e16]">
                  Proceed with Payment &amp; Slip Upload
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Transfer <strong className="font-mono text-[#d4181f]">{formatLKR(quote.totalLKR)}</strong>{" "}
                  and upload your receipt below for fast verification.
                </p>
              </div>

              {/* Existing uploaded receipt preview if already uploaded */}
              {quote.paymentReceiptUrl && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                    <span>Receipt Already Uploaded (Pending Admin Check)</span>
                    <a
                      href={getReceiptViewerUrl(quote.paymentReceiptUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-[#d4181f]"
                    >
                      View Slip ↗
                    </a>
                  </div>
                  {!isPdfReceiptUrl(quote.paymentReceiptUrl) && (
                    <img
                      src={quote.paymentReceiptUrl}
                      alt="Uploaded payment slip"
                      className="h-28 w-full rounded-lg border border-sky-200 bg-white object-contain p-1"
                    />
                  )}
                  <p className="text-[11px] text-sky-800">
                    Need to replace the slip? Upload a new file below.
                  </p>
                </div>
              )}

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPayOption("BANK_TRANSFER")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-extrabold transition cursor-pointer ${
                    payOption === "BANK_TRANSFER"
                      ? "border-[#0a0e16] bg-[#0a0e16] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  <Building className="h-3.5 w-3.5" />
                  <span>Bank / Mobile Slip</span>
                </button>
                <button
                  type="button"
                  disabled={!quote.codEligible}
                  onClick={() => quote.codEligible && setPayOption("COD")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-extrabold transition ${
                    !quote.codEligible
                      ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                      : payOption === "COD"
                      ? "border-[#0a0e16] bg-[#0a0e16] text-white cursor-pointer"
                      : "border-slate-200 bg-slate-50 text-slate-700 cursor-pointer"
                  }`}
                >
                  <Banknote className="h-3.5 w-3.5" />
                  <span>{quote.codEligible ? "Negombo COD" : "COD (Negombo Only)"}</span>
                </button>
              </div>

              {payOption === "BANK_TRANSFER" ? (
                <div className="space-y-3.5">
                  {/* Bank Account Details Box */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ff8b92]">
                        Official Bank Account
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2 py-1 text-[10px] font-bold text-white cursor-pointer"
                      >
                        {copiedAcct ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy A/C</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-xs text-slate-300">
                      {bankDetails.bankName} — {bankDetails.branch}
                    </div>
                    <div className="text-xs font-bold text-white">{bankDetails.accountName}</div>
                    <div className="font-mono text-base font-extrabold tracking-wider text-amber-300">
                      {bankDetails.accountNumber}
                    </div>
                  </div>

                  {/* Slip Upload Dropzone */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Upload Payment Slip / Screenshot (JPG, PNG, WebP or PDF) *
                    </label>
                    {receiptUrl ? (
                      <div className="relative rounded-xl border border-emerald-300 bg-emerald-50/60 p-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {receiptKind === "pdf" ? (
                            <FileText className="h-7 w-7 text-[#d4181f] shrink-0" />
                          ) : (
                            <ImageIcon className="h-7 w-7 text-emerald-600 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-emerald-950 truncate">
                              Slip Ready to Submit
                            </div>
                            <a
                              href={getReceiptViewerUrl(receiptUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-[#d4181f] underline"
                            >
                              Preview Uploaded File ↗
                            </a>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setReceiptUrl("");
                            setReceiptKind(null);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-white cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#d4181f] hover:bg-red-50/30 p-5 text-center transition cursor-pointer">
                        {uploading ? (
                          <Loader2 className="h-6 w-6 animate-spin text-[#d4181f]" />
                        ) : (
                          <Upload className="h-6 w-6 text-[#d4181f]" />
                        )}
                        <span className="text-xs font-extrabold text-[#0a0e16]">
                          {uploading ? "Uploading & Optimizing..." : "Tap to Upload Bank / Mobile Receipt"}
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          Supports Screenshots, Photos &amp; PDF Slips
                        </span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          disabled={uploading}
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700">
                      Transfer Reference / Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={bankRef}
                      onChange={(e) => setBankRef(e.target.value)}
                      placeholder="e.g. ComBank Ref #88412"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!canSubmitPayment || !receiptUrl || submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b11218] disabled:opacity-50 py-3.5 text-sm font-extrabold text-white shadow-md transition cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>
                      {submitting
                        ? "Submitting Slip..."
                        : `Submit Payment Slip (${formatLKR(quote.totalLKR)})`}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950 space-y-1">
                    <div className="font-extrabold flex items-center gap-1.5">
                      {quote.deliveryMethod === "pickup" ? (
                        <Store className="h-4 w-4 text-emerald-700" />
                      ) : (
                        <Truck className="h-4 w-4 text-emerald-700" />
                      )}
                      <span>
                        {quote.deliveryMethod === "pickup"
                          ? "Pay on Negombo Showroom Pickup"
                          : "Cash on Delivery — Negombo Area"}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      Confirm below to lock in your quoted total of{" "}
                      <strong className="font-mono">{formatLKR(quote.totalLKR)}</strong> and pay in
                      cash when receiving your items.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={!canSubmitPayment || submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a0e16] hover:bg-[#d4181f] disabled:opacity-50 py-3.5 text-sm font-extrabold text-white shadow-md transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {submitting
                        ? "Confirming..."
                        : `Confirm COD Order (${formatLKR(quote.totalLKR)})`}
                    </span>
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
