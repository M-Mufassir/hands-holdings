"use client";

import React, { useEffect, useState } from "react";
import { Save, RotateCcw, Phone, Truck, Building, Store } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function AdminSettingsPage() {
  const { hydrated, siteContent, updateSiteContent, resetStoreData } = useStore();
  const [form, setForm] = useState(siteContent);

  useEffect(() => {
    if (hydrated) {
      setForm(siteContent);
    }
  }, [hydrated, siteContent]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent(form);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
          Store Settings &amp; Essentials
        </h1>
        <p className="text-xs sm:text-sm text-[#616161]">
          Manage business contact numbers, WhatsApp checkout destination, delivery fee rules, and
          bank transfer details.
        </p>
      </div>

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

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              resetStoreData();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore Factory Catalog &amp; Content</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-6 py-3 text-xs font-bold text-white shadow-sm transition cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save All Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
