"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  Phone,
  Truck,
  Building,
  Store,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function AdminSettingsPage() {
  const { hydrated, siteContent, updateSiteContent, showToast } = useStore();
  const [form, setForm] = useState(siteContent);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdStatus, setPwdStatus] = useState<{ type: "error" | "success"; msg: string } | null>(
    null
  );
  const [changingPwd, setChangingPwd] = useState(false);

  useEffect(() => {
    if (hydrated) {
      setForm(siteContent);
    }
  }, [hydrated, siteContent]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent(form);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdStatus(null);
    if (newPassword.length < 6) {
      setPwdStatus({ type: "error", msg: "New password must be at least 6 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdStatus({ type: "error", msg: "New password and confirmation do not match." });
      return;
    }
    setChangingPwd(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setPwdStatus({ type: "error", msg: data.error || "Failed to update password." });
      } else {
        setPwdStatus({
          type: "success",
          msg: data.message || "Admin password updated in SQLite.",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        showToast("Admin password updated securely!");
      }
    } catch {
      setPwdStatus({ type: "error", msg: "Network error updating password." });
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
          Store Settings &amp; Admin Security
        </h1>
        <p className="text-xs sm:text-sm text-[#616161]">
          Manage business contact numbers, WhatsApp checkout destination, delivery fees, bank
          transfer details, and your Admin password.
        </p>
      </div>

      {/* Store Settings Form */}
      <form onSubmit={handleSave} className="space-y-5">
        {/* Store Identity */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <Store className="h-4 w-4 text-[#d4181f]" />
            <span>Business Profile &amp; Showroom</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#303030]">Store Name</label>
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Brand Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Showroom Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Official Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Opening Hours</label>
              <input
                type="text"
                value={form.openingHours}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp & Hotlines */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <Phone className="h-4 w-4 text-emerald-600" />
            <span>WhatsApp Direct &amp; Phone Hotlines</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#303030]">
                WhatsApp Order Number (International Format, no +)
              </label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="94722042204"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold"
              />
              <p className="mt-1 text-[11px] text-[#616161]">
                Updates every &ldquo;Order via WhatsApp&rdquo; button across the entire website.
              </p>
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Showroom Landline</label>
              <input
                type="text"
                value={form.secondaryPhone}
                onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">AC / Engineering Hotline</label>
              <input
                type="text"
                value={form.servicePhone}
                onChange={(e) => setForm({ ...form, servicePhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Sales Mobile</label>
              <input
                type="text"
                value={form.altMobile}
                onChange={(e) => setForm({ ...form, altMobile: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Delivery Rates */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <Truck className="h-4 w-4 text-[#d4181f]" />
            <span>Sri Lanka Delivery Fee Calculator (LKR)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-bold text-[#303030]">Negombo / Gampaha</label>
              <input
                type="number"
                value={form.deliveryRates.negombo}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: { ...form.deliveryRates, negombo: Number(e.target.value) },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Colombo</label>
              <input
                type="number"
                value={form.deliveryRates.colombo}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: { ...form.deliveryRates, colombo: Number(e.target.value) },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Island-Wide</label>
              <input
                type="number"
                value={form.deliveryRates.islandWide}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: { ...form.deliveryRates, islandWide: Number(e.target.value) },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-emerald-700">Free Delivery Over</label>
              <input
                type="number"
                value={form.deliveryRates.freeThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: {
                      ...form.deliveryRates,
                      freeThreshold: Number(e.target.value),
                    },
                  })
                }
                className="mt-1 w-full rounded-lg border border-emerald-300 bg-emerald-50/40 px-3 py-2 font-mono text-xs font-bold"
              />
            </div>
          </div>
        </div>

        {/* Bank Details */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <Building className="h-4 w-4 text-slate-700" />
            <span>Bank Transfer Account (Shown at Checkout)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#303030]">Bank Name</label>
              <input
                type="text"
                value={form.bankDetails.bankName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bankDetails: { ...form.bankDetails, bankName: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Branch</label>
              <input
                type="text"
                value={form.bankDetails.branch}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bankDetails: { ...form.bankDetails, branch: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Account Holder Name</label>
              <input
                type="text"
                value={form.bankDetails.accountName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bankDetails: { ...form.bankDetails, accountName: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Account Number</label>
              <input
                type="text"
                value={form.bankDetails.accountNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bankDetails: { ...form.bankDetails, accountNumber: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-6 py-3 text-xs font-bold text-white shadow-sm transition cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save Store Settings to Database</span>
          </button>
        </div>
      </form>

      {/* Admin Security — Change Password (Authenticated Admin Only!) */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-xl border border-[#e3e3e3] bg-white p-5 sm:p-6 space-y-4 shadow-2xs"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#ebebeb] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1a1a1a] text-white">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
                Admin Account Security — Reset Password
              </h2>
              <p className="text-xs text-[#616161]">
                Passwords are stored with salted scrypt hashes in SQLite. Only a signed-in Admin
                (or developer server CLI) can update credentials.
              </p>
            </div>
          </div>
          <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
        </div>

        {pwdStatus && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              pwdStatus.type === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {pwdStatus.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{pwdStatus.msg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-[#303030]">Current Password *</label>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#303030]">New Password *</label>
            <input
              required
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#303030]">Confirm New Password *</label>
            <input
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={changingPwd}
            className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] disabled:opacity-60 px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{changingPwd ? "Updating..." : "Update Admin Password"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
