"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
  Upload,
  Image as ImageIcon,
  ShieldAlert,
  Crown,
  UserPlus,
  Users,
  Share2,
  MapPin,
  FileText,
  Globe,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { AdminRole } from "@/lib/types";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";

export default function AdminSettingsPage() {
  const {
    hydrated,
    isSuperAdmin,
    adminUsers,
    siteContent,
    updateSiteContent,
    uploadMedia,
    createAdminAccount,
    showToast,
  } = useStore();
  const [form, setForm] = useState(siteContent);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdStatus, setPwdStatus] = useState<{ type: "error" | "success"; msg: string } | null>(
    null
  );
  const [changingPwd, setChangingPwd] = useState(false);

  // Super Admin: New Staff Account form
  const [staffUsername, setStaffUsername] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffRole, setStaffRole] = useState<AdminRole>("ADMIN");
  const [staffMsg, setStaffMsg] = useState<{ type: "error" | "success"; msg: string } | null>(null);
  const [creatingStaff, setCreatingStaff] = useState(false);

  useEffect(() => {
    if (hydrated) {
      setForm(siteContent);
    }
  }, [hydrated, siteContent]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const res = await uploadMedia(file, "logos");
    if (res?.url) {
      setForm((prev) => ({ ...prev, logoUrl: res.url }));
    }
    setUploadingLogo(false);
    e.target.value = "";
  };

  const handleSaveLogo = () => {
    updateSiteContent({ logoUrl: form.logoUrl });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent(form);
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffMsg(null);
    setCreatingStaff(true);
    const res = await createAdminAccount({
      username: staffUsername.trim(),
      password: staffPassword,
      role: staffRole,
    });
    setCreatingStaff(false);
    if (!res.ok) {
      setStaffMsg({ type: "error", msg: res.error || "Could not create user." });
    } else {
      setStaffMsg({ type: "success", msg: `Account "${staffUsername}" created successfully.` });
      setStaffUsername("");
      setStaffPassword("");
      setStaffRole("ADMIN");
    }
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
          msg: data.message || "Password updated securely in database.",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        showToast("Password updated securely!");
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
          Logo, Store Settings &amp; Role Security
        </h1>
        <p className="text-xs sm:text-sm text-[#616161]">
          Manage brand logo, separate Order &amp; Service WhatsApp numbers, Negombo showroom
          details, delivery rates, bank transfer info, and account security.
        </p>
      </div>

      {!isSuperAdmin && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Approval Required (Admin Role):</strong> Logo updates and Main Store Setting
              changes require <strong>Super Admin Approval</strong> before going live.
            </span>
          </div>
          <Link
            href="/admin/approvals"
            className="shrink-0 rounded-lg bg-amber-900 px-3 py-1.5 text-[11px] font-bold text-white"
          >
            View Approvals →
          </Link>
        </div>
      )}

      {/* Brand Logo Manager */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <ImageIcon className="h-4 w-4 text-[#d4181f]" />
            <span>Storefront Brand Logo</span>
          </div>
          <button
            type="button"
            onClick={handleSaveLogo}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSuperAdmin ? "Publish Logo" : "Submit Logo for Approval"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-center min-h-[88px]">
            {form.logoUrl ? (
              <img
                src={form.logoUrl}
                alt="Custom Store Logo"
                className="max-h-14 w-auto object-contain"
              />
            ) : (
              <HandsHoldingLogo variant="light" />
            )}
          </div>
          <div className="sm:col-span-7 space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-2 rounded-lg bg-[#1a1a1a] hover:bg-[#303030] px-3.5 py-2 text-xs font-bold text-white cursor-pointer transition">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingLogo ? "Optimizing Logo..." : "Upload Custom Logo (PNG/WebP)"}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingLogo}
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logoUrl: "" })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Reset Default Emblem
                </button>
              )}
            </div>
            <input
              type="text"
              value={form.logoUrl || ""}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="Leave empty for default vector HH emblem, or paste logo URL"
              className="w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-[11px]"
            />
          </div>
        </div>
      </div>

      {/* Store Settings Form */}
      <form onSubmit={handleSave} className="space-y-5">
        {/* Store Identity */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <Store className="h-4 w-4 text-[#d4181f]" />
            <span>Business Profile &amp; Negombo Showroom</span>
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
              <label className="text-xs font-bold text-[#303030]">Negombo Showroom Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Official Sales / Contact Email</label>
              <input
                type="email"
                value={form.salesEmail || form.email}
                onChange={(e) =>
                  setForm({ ...form, salesEmail: e.target.value, email: e.target.value })
                }
                placeholder="sales@handsholding.lk"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Official Website Domain</label>
              <div className="mt-1 relative">
                <Globe className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={form.websiteUrl || "www.handsholding.lk"}
                  onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                  placeholder="www.handsholding.lk"
                  className="w-full rounded-lg border border-[#d4d4d4] pl-8 pr-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Opening Hours</label>
              <input
                type="text"
                value={form.openingHours}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Footer Brand Bio / Description</label>
              <textarea
                rows={3}
                value={form.footerAbout || ""}
                onChange={(e) => setForm({ ...form, footerAbout: e.target.value })}
                placeholder="Short company description shown in the storefront footer..."
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* Separate Order Redirect & Public Service + Hotline Numbers */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <Phone className="h-4 w-4 text-emerald-600" />
            <span>Separate Order &amp; Service WhatsApp Channels</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
              <label className="text-xs font-extrabold text-emerald-900">
                Shop Orders WhatsApp (International, no +)
              </label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="94722022402"
                className="mt-1.5 w-full rounded-lg border border-emerald-300 bg-white px-3 py-2 font-mono text-xs font-bold"
              />
              <p className="mt-1 text-[11px] text-emerald-800">
                Hidden from public pages — automatically routes all product, cart &amp; checkout
                WhatsApp order redirects.
              </p>
            </div>

            <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-3.5">
              <label className="text-xs font-extrabold text-sky-900">
                Hotline WhatsApp (International, no +)
              </label>
              <input
                type="text"
                value={form.serviceWhatsappNumber || "94722042204"}
                onChange={(e) => setForm({ ...form, serviceWhatsappNumber: e.target.value })}
                placeholder="94722042204"
                className="mt-1.5 w-full rounded-lg border border-sky-300 bg-white px-3 py-2 font-mono text-xs font-bold"
              />
              <p className="mt-1 text-[11px] text-sky-800">
                Default: <strong>072 204 2204</strong> — powers the public Hotline, Social WhatsApp
                card &amp; AC/Lift service inquiries.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-[#303030]">HQ Contact Number</label>
              <input
                type="text"
                value={form.secondaryPhone}
                onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Display Hotline Number</label>
              <input
                type="text"
                value={form.servicePhone}
                onChange={(e) => setForm({ ...form, servicePhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Delivery Rates */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
              <Truck className="h-4 w-4 text-[#d4181f]" />
              <span>Delivery Charges &amp; Negombo COD Rules (LKR)</span>
            </div>
            <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
              COD Restricted to Negombo Area Only
            </span>
          </div>
          <p className="text-xs text-[#616161]">
            Delivery charges apply automatically on checkout based on customer district (Negombo
            showroom pickup is Rs. 0). Update charges anytime below.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-[#303030]">Negombo / Gampaha (LKR)</label>
              <input
                type="number"
                min={0}
                value={form.deliveryRates.negombo}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: { ...form.deliveryRates, negombo: Number(e.target.value) },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Colombo District (LKR)</label>
              <input
                type="number"
                min={0}
                value={form.deliveryRates.colombo}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: { ...form.deliveryRates, colombo: Number(e.target.value) },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Island-Wide Courier (LKR)</label>
              <input
                type="number"
                min={0}
                value={form.deliveryRates.islandWide}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: { ...form.deliveryRates, islandWide: Number(e.target.value) },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs font-bold"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.deliveryRates.freeDeliveryEnabled === true}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryRates: {
                      ...form.deliveryRates,
                      freeDeliveryEnabled: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 accent-[#1a1a1a]"
              />
              <span>Optional: Enable Free Delivery Over Minimum Order Amount</span>
            </label>
            {form.deliveryRates.freeDeliveryEnabled === true && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Threshold Rs.</span>
                <input
                  type="number"
                  min={0}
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
                  className="w-32 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-mono text-xs font-bold"
                />
              </div>
            )}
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

        {/* Social Media Channels & Footer Links (100% Synced Live to Storefront Footer) */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
              <Share2 className="h-4 w-4 text-[#d4181f]" />
              <span>Social Media Links &amp; Footer Cards</span>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              Live Synced to Footer &amp; SEO
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#303030]">Social Strip Heading</label>
              <input
                type="text"
                value={form.socialLinks?.heading || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, heading: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Social Strip Subtitle</label>
              <input
                type="text"
                value={form.socialLinks?.subheading || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, subheading: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(["facebook", "instagram", "tiktok"] as const).map((platform) => {
              const ch = form.socialLinks?.[platform];
              if (!ch) return null;
              return (
                <div
                  key={platform}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1a1a1a]">
                      {platform}
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ch.enabled}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            socialLinks: {
                              ...form.socialLinks,
                              [platform]: { ...ch, enabled: e.target.checked },
                            },
                          })
                        }
                        className="h-3.5 w-3.5 accent-[#d4181f]"
                      />
                      <span>Visible</span>
                    </label>
                  </div>
                  <input
                    type="url"
                    value={ch.url}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        socialLinks: {
                          ...form.socialLinks,
                          [platform]: { ...ch, url: e.target.value },
                        },
                      })
                    }
                    placeholder={`https://${platform}.com/handsholding.lk`}
                    className="w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 font-mono text-[11px]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={ch.handle}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          socialLinks: {
                            ...form.socialLinks,
                            [platform]: { ...ch, handle: e.target.value },
                          },
                        })
                      }
                      placeholder="@handsholding.lk"
                      className="rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 text-[11px]"
                    />
                    <input
                      type="text"
                      value={ch.subtitle}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          socialLinks: {
                            ...form.socialLinks,
                            [platform]: { ...ch, subtitle: e.target.value },
                          },
                        })
                      }
                      placeholder="Card subtitle"
                      className="rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 text-[11px]"
                    />
                  </div>
                </div>
              );
            })}

            {/* WhatsApp Social Card (Silently uses Hidden Orders Redirect Number) */}
            {form.socialLinks?.whatsapp && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-950">
                    WhatsApp Card
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.socialLinks.whatsapp.enabled}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          socialLinks: {
                            ...form.socialLinks,
                            whatsapp: {
                              ...form.socialLinks.whatsapp,
                              enabled: e.target.checked,
                            },
                          },
                        })
                      }
                      className="h-3.5 w-3.5 accent-emerald-600"
                    />
                    <span>Visible</span>
                  </label>
                </div>
                <p className="text-[10px] text-emerald-800">
                  Links directly to your public Hotline WhatsApp (072 204 2204).
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={form.socialLinks.whatsapp.handle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        socialLinks: {
                          ...form.socialLinks,
                          whatsapp: { ...form.socialLinks.whatsapp, handle: e.target.value },
                        },
                      })
                    }
                    placeholder="Hotline WhatsApp"
                    className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-[11px]"
                  />
                  <input
                    type="text"
                    value={form.socialLinks.whatsapp.subtitle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        socialLinks: {
                          ...form.socialLinks,
                          whatsapp: { ...form.socialLinks.whatsapp, subtitle: e.target.value },
                        },
                      })
                    }
                    placeholder="072 204 2204 • Quick Support"
                    className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-[11px]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3D Showroom Map GPS Coordinates */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <MapPin className="h-4 w-4 text-[#d4181f]" />
            <span>3D Interactive Map GPS Coordinates (Contact Page)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-[#303030]">Latitude (°N)</label>
              <input
                type="number"
                step="0.0000001"
                value={form.mapCoords?.lat ?? 7.2171623}
                onChange={(e) =>
                  setForm({
                    ...form,
                    mapCoords: { ...form.mapCoords, lat: parseFloat(e.target.value) || 0 },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Longitude (°E)</label>
              <input
                type="number"
                step="0.0000001"
                value={form.mapCoords?.lng ?? 79.8534039}
                onChange={(e) =>
                  setForm({
                    ...form,
                    mapCoords: { ...form.mapCoords, lng: parseFloat(e.target.value) || 0 },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Google Maps Plus Code</label>
              <input
                type="text"
                value={form.mapCoords?.plusCode || "6V83+V9 Negombo"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    mapCoords: { ...form.mapCoords, plusCode: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Official PDF Invoice Letterhead & Terms */}
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1a1a]">
            <FileText className="h-4 w-4 text-[#d4181f]" />
            <span>Official PDF Invoice Letterhead &amp; Terms</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#303030]">Document Header Label</label>
              <input
                type="text"
                value={form.invoiceConfig?.documentTitle || "INVOICE"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, documentTitle: e.target.value },
                  })
                }
                placeholder="INVOICE or ESTIMATE"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Default Sales Person</label>
              <input
                type="text"
                value={form.invoiceConfig?.defaultSalesPerson || "Hands Holding Desk"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, defaultSalesPerson: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Header Tagline Line 1</label>
              <input
                type="text"
                value={form.invoiceConfig?.taglineLine1 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, taglineLine1: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Header Tagline Line 2</label>
              <input
                type="text"
                value={form.invoiceConfig?.taglineLine2 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, taglineLine2: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Terms &amp; Conditions Bullet 1</label>
              <input
                type="text"
                value={form.invoiceConfig?.termsLine1 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, termsLine1: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Terms &amp; Conditions Bullet 2</label>
              <input
                type="text"
                value={form.invoiceConfig?.termsLine2 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, termsLine2: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#303030]">Thank-You Footer Line</label>
              <input
                type="text"
                value={form.invoiceConfig?.footerNote || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, footerNote: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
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
            <span>
              {isSuperAdmin ? "Save Store Settings Live" : "Submit Settings for Super Admin Approval"}
            </span>
          </button>
        </div>
      </form>

      {/* Super Admin Only: Admin Team & Roles */}
      {isSuperAdmin && (
        <div className="rounded-xl border border-amber-200 bg-white p-5 sm:p-6 space-y-5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#ebebeb] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
                  Admin Team &amp; Role Management (Super Admin Only)
                </h2>
                <p className="text-xs text-[#616161]">
                  Super Admins have full instant publish control; Admins manage orders, inquiries
                  &amp; products directly and submit Offers/Logo/Main changes for approval.
                </p>
              </div>
            </div>
            <Crown className="h-5 w-5 text-amber-500 shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {adminUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
              >
                <div>
                  <div className="text-xs font-extrabold text-[#1a1a1a]">{u.username}</div>
                  <div className="text-[10px] text-slate-500">
                    Active Staff Account
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                    u.role === "SUPER_ADMIN"
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : "bg-sky-100 text-sky-900 border border-sky-200"
                  }`}
                >
                  {u.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateStaff} className="space-y-3 pt-2 border-t border-slate-100">
            <div className="text-xs font-bold text-[#1a1a1a] flex items-center gap-1.5">
              <UserPlus className="h-3.5 w-3.5 text-[#d4181f]" />
              <span>Add New Staff Account</span>
            </div>
            {staffMsg && (
              <div
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  staffMsg.type === "error"
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                }`}
              >
                {staffMsg.msg}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                required
                type="text"
                value={staffUsername}
                onChange={(e) => setStaffUsername(e.target.value)}
                placeholder="Username (e.g. SalesAdmin)"
                className="rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
              <input
                required
                type="password"
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value as AdminRole)}
                className="rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="ADMIN">Admin (Approval Flow)</option>
                <option value="SUPER_ADMIN">Super Admin (Full)</option>
              </select>
              <button
                type="submit"
                disabled={creatingStaff}
                className="rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {creatingStaff ? "Adding..." : "Create Account"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Security — Change Own Password */}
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
                Account Security — Change Your Password
              </h2>
              <p className="text-xs text-[#616161]">
                Passwords use salted scrypt hashing. Only a signed-in user (or developer server CLI)
                can update credentials.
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
            <span>{changingPwd ? "Updating..." : "Update Password"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
