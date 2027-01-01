"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FileText, PhoneCall, Search, ShieldCheck } from "lucide-react";

export default function QuoteLookupPage() {
  const router = useRouter();
  const [refInput, setRefInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = refInput.trim();
    if (!cleaned) return;
    router.push(`/quote/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <div className="techno-card overflow-hidden rounded-3xl">
        <div className="bg-techno-dark px-6 py-8 sm:px-8 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-200">
            <FileText className="h-3 w-3" />
            <span>Hands Holding Order Tracker</span>
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold">
            Check Your Order &amp; Invoice Status
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Enter your Request / Order Reference number (e.g.{" "}
            <span className="font-mono font-bold text-white">HH-2027-1045-82</span>) to check your
            request progress, confirmed prices, and download your official PDF invoice once issued.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div>
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
              Order / Request Reference Number *
            </label>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder="e.g. HH-2027-1045-82"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3.5 pl-10 pr-4 font-mono text-sm font-bold text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 py-3.5 text-sm font-extrabold text-white shadow-md transition cursor-pointer"
          >
            <span>View Order &amp; Invoice Status</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs text-slate-700">
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
              <PhoneCall className="h-4 w-4 text-[#D91A1A] shrink-0 mt-0.5" />
              <span>Our Negombo team contacts you directly by WhatsApp or phone to confirm pricing &amp; delivery.</span>
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Download your official Hands Holding PDF invoice directly once finalized.</span>
            </div>
          </div>

          <div className="text-center pt-1">
            <Link
              href="/shop"
              className="text-xs font-bold text-slate-500 hover:text-[#0b0d12] transition"
            >
              ← Return to Shop Catalog
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
