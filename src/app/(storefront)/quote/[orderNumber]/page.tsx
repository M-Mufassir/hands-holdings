"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  Store,
  Truck,
} from "lucide-react";
import { buildWhatsAppUrl, formatLKR, formatShortDate } from "@/lib/utils";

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
  isPriceRequest: boolean;
  orderStatus: string;
  awaitingQuote: boolean;
  subtotalLKR: number;
  discountLKR: number;
  deliveryFeeLKR: number;
  totalLKR: number;
  createdAt: string;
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
  storeContact: {
    storeName: string;
    whatsappNumber: string;
    servicePhone: string;
    secondaryPhone: string;
    address: string;
  };
}

export default function CustomerOrderStatusPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = decodeURIComponent(params.orderNumber || "");

  const [data, setData] = useState<TrackedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadOrder = useCallback(async () => {
    if (!orderNumber) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNumber)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Order reference not found.");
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
    loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center space-y-3">
        <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#D91A1A]" />
        <p className="text-sm font-semibold text-zinc-400">
          Loading request <span className="font-mono font-bold text-white">{orderNumber}</span>...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D91A1A]/18 border border-[#D91A1A]/45 text-[#ff6b72]">
          <FileText className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-white">
          Request Reference Not Found
        </h1>
        <p className="text-sm text-zinc-400">{errorMsg}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="rounded-xl bg-white hover:bg-[#D91A1A] px-5 py-2.5 text-xs font-extrabold text-[#08090c] hover:text-white transition"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  const { quote, storeContact } = data;
  const isPaid = quote.paymentStatus === "paid";

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Shop</span>
        </Link>
        <button
          type="button"
          onClick={loadOrder}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white hover:bg-white/14 cursor-pointer transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Status</span>
        </button>
      </div>

      <div className="techno-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#D91A1A] px-3 py-0.5 font-mono text-xs font-extrabold text-white">
                {quote.orderNumber}
              </span>
              {quote.invoiceNumber && (
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-0.5 font-mono text-xs font-bold text-zinc-200">
                  {quote.invoiceNumber}
                </span>
              )}
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-white">
              Order &amp; Invoice Status
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Requested by <strong className="text-white">{quote.customerName}</strong> •{" "}
              {formatShortDate(quote.createdAt)}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase ${
              isPaid
                ? "bg-emerald-500/18 text-emerald-300 border border-emerald-400/35"
                : "bg-amber-400/15 text-amber-300 border border-amber-400/35"
            }`}
          >
            {isPaid ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
            <span>{isPaid ? "Payment Received (PAID)" : "We Will Contact You Soon"}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-white/10 bg-black/45 p-3.5">
            <div className="text-[10px] font-bold uppercase text-zinc-500">Fulfillment</div>
            <div className="mt-1 font-bold text-white flex items-center gap-1.5">
              {quote.deliveryMethod === "pickup" ? (
                <>
                  <Store className="h-4 w-4 text-emerald-400" />
                  <span>Negombo Showroom Pickup</span>
                </>
              ) : (
                <>
                  <Truck className="h-4 w-4 text-[#ff6b72]" />
                  <span>
                    {quote.city} ({quote.district})
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/45 p-3.5">
            <div className="text-[10px] font-bold uppercase text-zinc-500">Current Stage</div>
            <div className="mt-1 font-bold text-white uppercase">
              {quote.orderStatus.replace(/_/g, " ")}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
            Requested Products ({quote.items.length})
          </div>
          <div className="divide-y divide-white/8 rounded-2xl border border-white/10 bg-black/45 px-4">
            {quote.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between gap-3 py-3 text-xs sm:text-sm"
              >
                <div className="min-w-0">
                  {item.itemCode && (
                    <span className="mr-1.5 rounded bg-white/12 border border-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      #{item.itemCode}
                    </span>
                  )}
                  <span className="font-semibold text-white">{item.name}</span>{" "}
                  <span className="font-mono text-zinc-400">× {item.quantity}</span>
                </div>
                <span className="font-mono font-bold text-amber-300 shrink-0">
                  {item.priceLKR <= 0
                    ? "Confirmed by Staff"
                    : formatLKR(item.priceLKR * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {quote.totalLKR > 0 && (
          <div className="rounded-2xl bg-black/70 border border-[#D91A1A]/40 p-4 text-white flex items-center justify-between">
            <span className="text-sm font-bold">Total Invoice Amount</span>
            <span className="font-mono text-xl font-extrabold text-amber-300">
              {formatLKR(quote.totalLKR)}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {quote.invoiceId && quote.totalLKR > 0 && (
            <a
              href={`/api/invoices/${quote.invoiceId}/pdf?download=1`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D91A1A] hover:bg-[#ff2636] px-5 py-3 text-xs font-extrabold text-white shadow-md transition"
            >
              <Download className="h-4 w-4" />
              <span>Download Official Invoice PDF</span>
            </a>
          )}
          <a
            href={buildWhatsAppUrl(
              storeContact.whatsappNumber,
              `Hello ${storeContact.storeName}! Checking on my request ${quote.orderNumber}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3 text-xs font-extrabold text-white shadow-md transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat on WhatsApp</span>
          </a>
          <a
            href={`tel:${(storeContact.servicePhone || "0722042204").replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-2 rounded-xl border border-white/16 bg-white/[0.06] hover:bg-white hover:text-[#08090c] px-5 py-3 text-xs font-bold text-white transition"
          >
            <Phone className="h-4 w-4 text-[#ff6b72]" />
            <span>Call {storeContact.servicePhone || "072 204 2204"}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
