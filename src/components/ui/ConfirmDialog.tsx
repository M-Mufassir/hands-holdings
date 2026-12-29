"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from "lucide-react";

export type ConfirmVariant = "danger" | "warning" | "success" | "info";

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  reasonMinLength?: number;
}

export interface ConfirmResult {
  confirmed: boolean;
  reason: string;
}

interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<ConfirmResult>;
}

const ConfirmContext = createContext<ConfirmContextValue | undefined>(undefined);

interface ActiveDialogState {
  options: ConfirmOptions;
  resolve: (result: ConfirmResult) => void;
}

export function ConfirmDialogProvider({ children }: { children: React.ReactNode }) {
  const [dialog, setDialog] = useState<ActiveDialogState | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  const confirm = useCallback((options: ConfirmOptions): Promise<ConfirmResult> => {
    setReason("");
    setReasonError("");
    return new Promise<ConfirmResult>((resolve) => {
      setDialog({ options, resolve });
    });
  }, []);

  const handleClose = useCallback(
    (confirmed: boolean) => {
      if (!dialog) return;
      if (confirmed && dialog.options.requireReason) {
        const minLen = dialog.options.reasonMinLength ?? 3;
        if (reason.trim().length < minLen) {
          setReasonError(`Please enter a clear reason (at least ${minLen} characters).`);
          return;
        }
      }
      const resolver = dialog.resolve;
      const finalReason = reason.trim();
      setDialog(null);
      setReason("");
      setReasonError("");
      resolver({ confirmed, reason: finalReason });
    },
    [dialog, reason]
  );

  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog, handleClose]);

  const variant: ConfirmVariant = dialog?.options.variant || "danger";
  const variantStyles: Record<
    ConfirmVariant,
    {
      iconBg: string;
      btnBg: string;
      ring: string;
      Icon: React.ComponentType<{ className?: string }>;
    }
  > = {
    danger: {
      iconBg: "bg-red-100 text-[#d4181f]",
      btnBg: "bg-[#d4181f] hover:bg-[#b51218] text-white shadow-red-600/20",
      ring: "border-red-200",
      Icon: ShieldAlert,
    },
    warning: {
      iconBg: "bg-amber-100 text-amber-700",
      btnBg: "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20",
      ring: "border-amber-200",
      Icon: AlertTriangle,
    },
    success: {
      iconBg: "bg-emerald-100 text-emerald-700",
      btnBg: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20",
      ring: "border-emerald-200",
      Icon: CheckCircle2,
    },
    info: {
      iconBg: "bg-slate-100 text-slate-800",
      btnBg: "bg-[#1a1a1a] hover:bg-[#303030] text-white",
      ring: "border-slate-200",
      Icon: Info,
    },
  };

  const activeStyle = variantStyles[variant];
  const IconComp = activeStyle.Icon;

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}

      {dialog && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          onClick={() => handleClose(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="hh-confirm-title"
        >
          <div
            className={`animate-fade-scale w-full max-w-md overflow-hidden rounded-2xl border ${activeStyle.ring} bg-white shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${activeStyle.iconBg}`}
                >
                  <IconComp className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      id="hh-confirm-title"
                      className="font-display text-base font-extrabold text-[#1a1a1a] leading-snug"
                    >
                      {dialog.options.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleClose(false)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      aria-label="Close confirmation"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {dialog.options.description}
                  </p>
                </div>
              </div>

              {dialog.options.requireReason && (
                <div className="mt-4 space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    {dialog.options.reasonLabel || "Reason (Required) *"}
                  </label>
                  <textarea
                    rows={3}
                    autoFocus
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      if (reasonError) setReasonError("");
                    }}
                    placeholder={
                      dialog.options.reasonPlaceholder ||
                      "Enter reason for audit log (e.g. transfer slip invalid / customer cancelled)..."
                    }
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
                  />
                  {reasonError && (
                    <p className="text-[11px] font-semibold text-[#d4181f]">{reasonError}</p>
                  )}
                </div>
              )}

              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleClose(false)}
                  className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  {dialog.options.cancelLabel || "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={() => handleClose(true)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold shadow-sm transition cursor-pointer ${activeStyle.btnBg}`}
                >
                  {dialog.options.confirmLabel || "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within ConfirmDialogProvider");
  }
  return ctx.confirm;
}
