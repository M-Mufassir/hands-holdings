"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FileText, Search, ShieldCheck, Upload } from "lucide-react";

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
            <span>Hands Holding Customer Portal</span>
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold">
            Track Your Price Quote &amp; Upload Payment Slip
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Enter your Quote / Order Reference number (e.g.{" "}
            <span className="font-mono font-bold text-white">HH-2026-1045-82</span>) to check
            confirmed prices from Hands Holding, download your PDF quotation, and upload your Bank /
            Mobile Transfer receipt online.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Quote / Order Reference Number *
            </label>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder="e.g. HH-2026-1045-82"
                className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-10 pr-4 font-mono text-sm font-bold text-[#0a0e16] focus:border-[#d4181f] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b11218] py-3.5 text-sm font-extrabold text-white shadow-md transition cursor-pointer"
          >
            <span>Open Quote &amp; Slip Upload Page</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/80 text-xs text-slate-600">
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <Upload className="h-4 w-4 text-[#d4181f] shrink-0 mt-0.5" />
              <span>Upload bank transfer screenshots or PDF receipts right after quote approval.</span>
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Instant Admin verification &amp; official PAID PDF invoice generation.</span>
            </div>
          </div>

          <div className="text-center pt-1">
            <Link
              href="/shop"
              className="text-xs font-bold text-slate-500 hover:text-[#d4181f] transition"
            >
              ← Return to Shop Catalog
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
