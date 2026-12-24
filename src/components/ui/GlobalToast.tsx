"use client";

import React from "react";
import { CheckCircle2, Info, AlertCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function GlobalToast() {
  const { toast } = useStore();
  if (!toast) return null;

  const styles = {
    success: "bg-[#0d1117] text-white border-emerald-500/40",
    info: "bg-[#0d1117] text-white border-slate-600/40",
    error: "bg-[#991b1b] text-white border-red-400/40",
  }[toast.type];

  const Icon =
    toast.type === "success"
      ? CheckCircle2
      : toast.type === "error"
      ? AlertCircle
      : Info;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[120] pointer-events-none px-4 w-full max-w-md flex justify-center">
      <div
        className={`animate-fade-scale flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-sm font-medium ${styles}`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${
            toast.type === "success"
              ? "text-emerald-400"
              : toast.type === "error"
              ? "text-red-200"
              : "text-sky-400"
          }`}
        />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
