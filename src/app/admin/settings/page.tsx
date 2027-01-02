"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  Layers,
  ArrowRight,
  Settings,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { HorizontalScrollArea } from "@/components/ui/ScrollAffordances";
import { MediaLibraryModal } from "@/components/admin/MediaLibraryModal";
import { AdminRole } from "@/lib/types";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";

type SettingsSection = "identity" | "channels" | "delivery" | "invoice" | "security";

const SETTINGS_SECTIONS: {
  key: SettingsSection;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  activeBg: string;
}[] = [
  {
    key: "identity",
    label: "Logo & Identity",
    desc: "Brand logo, store name & bio",
    icon: ImageIcon,
    activeBg: "from-[#D91A1A] to-[#B41C1C]",
  },
  {
    key: "channels",
    label: "Phones, Socials & Map",
    desc: "WhatsApp, Hotline, Social & GPS",
    icon: Phone,
    activeBg: "from-[#B41C1C] to-[#8F1D1E]",
  },
  {
    key: "delivery",
    label: "Delivery & Bank",
    desc: "Courier fees, COD & bank info",
    icon: Truck,
    activeBg: "from-[#8F1D1E] to-[#6B1F20]",
  },
  {
    key: "invoice",
    label: "Invoice Letterhead",
    desc: "PDF headers, terms & notes",
    icon: FileText,
    activeBg: "from-[#6B1F20] to-[#462022]",
  },
  {
    key: "security",
    label: "Team & Security",
    desc: "Roles, staff accounts & password",
    icon: KeyRound,
    activeBg: "from-[#212224] to-[#0D0D0E]",
  },
];

function AdminSettingsInner() {
  const searchParams = useSearchParams();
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

  const [section, setSection] = useState<SettingsSection>("identity");
  const [form, setForm] = useState(siteContent);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoLibraryOpen, setLogoLibraryOpen] = useState(false);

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
    const s = searchParams.get("section") as SettingsSection | null;
    if (s && SETTINGS_SECTIONS.some((item) => item.key === s)) {
      setSection(s);
    }
  }, [searchParams]);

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
    <div className="max-w-5xl space-y-6">
      {/* Executive Brand Crimson-Carbon Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0D0D0E] via-[#212224] to-[#6B1F20] p-5 sm:p-6 text-white shadow-xl border border-white/10">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white">
              <Settings className="h-3 w-3 text-[#D91A1A]" />
              <span>Store Configuration &amp; Access</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Logo, Store Settings &amp; Role Security
            </h1>
            <p className="text-xs sm:text-sm text-[#BFBFBF] mt-1">
              Cleanly organized into sections — update logo, phone channels, delivery fees, bank
              account, PDF letterhead, or staff logins.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Page-by-Page Content Studio Shortcut Strip */}
      <div className="rounded-2xl border border-[#BFBFBF]/80 bg-white p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D91A1A] to-[#8F1D1E] text-white shadow-sm">
            <Layers className="h-4 w-4" />
          </span>
          <div>
            <div className="font-display text-xs sm:text-sm font-extrabold text-[#212224]">
              Looking to edit Page-by-Page Website Text, Hero Video, or Banners?
            </div>
            <p className="text-[11px] text-[#7F7F7F]">
              Jump directly to any page inside the Page Content Studio:
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {[
            { label: "Home", href: "/admin/content?page=home" },
            { label: "Shop", href: "/admin/content?page=shop" },
            { label: "Services", href: "/admin/content?page=services" },
            { label: "About Us", href: "/admin/content?page=about" },
            { label: "Gallery", href: "/admin/content?page=gallery" },
            { label: "Contact", href: "/admin/content?page=contact" },
          ].map((p) => (
            <Link
              key={p.label}
              href={p.href}
              className="inline-flex items-center gap-1 rounded-lg border border-[#BFBFBF]/80 bg-[#F2F2F3] hover:bg-[#D91A1A] hover:border-[#D91A1A] hover:text-white px-2.5 py-1 text-[11px] font-bold text-[#212224] transition"
            >
              <span>{p.label}</span>
              <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          ))}
        </div>
      </div>

      {!isSuperAdmin && section !== "security" && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/95 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950 shadow-xs">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Approval Required (Admin Role):</strong> Logo updates and Store Setting
              changes require <strong>Super Admin Approval</strong> before going live.
            </span>
          </div>
          <Link
            href="/admin/approvals"
            className="shrink-0 rounded-xl bg-amber-900 hover:bg-amber-950 px-3 py-1.5 text-[11px] font-bold text-white transition"
          >
            View Approvals →
          </Link>
        </div>
      )}

      {/* TABBED SECTION NAVIGATION (With Left/Right Scroll Arrows) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-2.5 shadow-md">
        <HorizontalScrollArea
          theme="light"
          showSwipeHint
          ariaLabel="Settings sections"
          trackClassName="flex items-center gap-2 py-0.5"
        >
          {SETTINGS_SECTIONS.map((s) => {
            const active = section === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setSection(s.key)}
                className={`shrink-0 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? `border-transparent bg-gradient-to-r ${s.activeBg} text-white shadow-md`
                    : "border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  <s.icon className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <div className="font-display text-xs font-extrabold whitespace-nowrap">
                    {s.label}
                  </div>
                  <div
                    className={`text-[10px] font-medium whitespace-nowrap ${
                      active ? "text-white/80" : "text-slate-500"
                    }`}
                  >
                    {s.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </HorizontalScrollArea>
      </div>

      {/* SECTION 1: LOGO & IDENTITY */}
      {section === "identity" && (
        <div className="space-y-5">
          {/* Brand Logo Manager */}
          <div className="rounded-2xl border border-rose-200/80 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#0f172a]">
                <ImageIcon className="h-4 w-4 text-[#d4181f]" />
                <span>Storefront Brand Logo</span>
              </div>
              <button
                type="button"
                onClick={handleSaveLogo}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:brightness-110 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSuperAdmin ? "Publish Logo" : "Submit Logo for Approval"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-center min-h-[92px]">
                {form.logoUrl ? (
                  <OptimizedImage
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
                  <button
                    type="button"
                    onClick={() => setLogoLibraryOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-600 hover:text-white px-3.5 py-2 text-xs font-bold text-sky-800 transition cursor-pointer"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Pick from Gallery / Media</span>
                  </button>
                  <label className="inline-flex items-center gap-2 rounded-xl bg-[#0d1324] hover:bg-[#d4181f] px-3.5 py-2 text-xs font-bold text-white cursor-pointer transition">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadingLogo ? "Optimizing Logo..." : "Upload Custom Logo (PNG/WebP)"}
                    </span>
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
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Reset Default Emblem
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={form.logoUrl || ""}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="Leave empty for default HH emblem, or paste logo URL"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-[11px]"
                />
              </div>
            </div>
          </div>

          {/* Business Profile */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md"
          >
            <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#0f172a] border-b border-slate-100 pb-3">
              <Store className="h-4 w-4 text-[#d4181f]" />
              <span>Business Identity &amp; Footer Bio</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Store Name</label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Brand Tagline</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Official Sales Email</label>
                <input
                  type="email"
                  value={form.salesEmail || form.email}
                  onChange={(e) =>
                    setForm({ ...form, salesEmail: e.target.value, email: e.target.value })
                  }
                  placeholder="sales@handsholding.lk"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Official Website Domain</label>
                <div className="mt-1 relative">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={form.websiteUrl || "www.handsholding.lk"}
                    onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                    placeholder="www.handsholding.lk"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">
                  Footer Brand Bio / Description
                </label>
                <textarea
                  rows={3}
                  value={form.footerAbout || ""}
                  onChange={(e) => setForm({ ...form, footerAbout: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
                />
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0d1324] to-[#d4181f] hover:brightness-110 px-6 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{isSuperAdmin ? "Save Identity Live" : "Submit for Approval"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SECTION 2: PHONES, SHOWROOM, SOCIAL MEDIA & 3D MAP */}
      {section === "channels" && (
        <form onSubmit={handleSave} className="space-y-5">
          {/* Separate Order & Hotline Numbers */}
          <div className="rounded-2xl border border-[#BFBFBF]/80 bg-white p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#212224] border-b border-[#E5E5E6] pb-3">
              <Phone className="h-4 w-4 text-[#D91A1A]" />
              <span>Separate Order &amp; Hotline Channels + Showroom Info</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#BFBFBF]/80 bg-[#F7F7F8] p-3.5">
                <label className="text-xs font-extrabold text-[#212224]">
                  Shop Orders WhatsApp (International, no +)
                </label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  placeholder="94722022402"
                  className="mt-1.5 w-full rounded-lg border border-[#BFBFBF] bg-white px-3 py-2 font-mono text-xs font-bold"
                />
                <p className="mt-1 text-[11px] text-[#7F7F7F]">
                  Hidden publicly — automatically routes all product, cart &amp; checkout WhatsApp
                  order redirects.
                </p>
              </div>

              <div className="rounded-xl border border-[#BFBFBF]/80 bg-[#F7F7F8] p-3.5">
                <label className="text-xs font-extrabold text-[#212224]">
                  Hotline WhatsApp (International, no +)
                </label>
                <input
                  type="text"
                  value={form.serviceWhatsappNumber || "94722042204"}
                  onChange={(e) => setForm({ ...form, serviceWhatsappNumber: e.target.value })}
                  placeholder="94722042204"
                  className="mt-1.5 w-full rounded-lg border border-[#BFBFBF] bg-white px-3 py-2 font-mono text-xs font-bold"
                />
                <p className="mt-1 text-[11px] text-[#7F7F7F]">
                  Default: <strong>072 204 2204</strong> — powers public Hotline, Social WhatsApp
                  card &amp; AC/Lift service inquiries.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Contact Number</label>
                <input
                  type="text"
                  value={form.secondaryPhone}
                  onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Display Hotline Number</label>
                <input
                  type="text"
                  value={form.servicePhone}
                  onChange={(e) => setForm({ ...form, servicePhone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">Negombo Showroom Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">Opening Hours</label>
                <input
                  type="text"
                  value={form.openingHours}
                  onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Social Media Links */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#0f172a]">
                <Share2 className="h-4 w-4 text-[#d4181f]" />
                <span>Social Media Links &amp; Footer Cards</span>
              </div>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                Live Synced to Footer &amp; SEO
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Social Strip Heading</label>
                <input
                  type="text"
                  value={form.socialLinks?.heading || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, heading: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Social Strip Subtitle</label>
                <input
                  type="text"
                  value={form.socialLinks?.subheading || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, subheading: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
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
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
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
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-[11px]"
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
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px]"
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
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px]"
                      />
                    </div>
                  </div>
                );
              })}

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

          {/* 3D Map GPS */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#0f172a]">
              <MapPin className="h-4 w-4 text-[#d4181f]" />
              <span>3D Interactive Map GPS Coordinates (Contact Page)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Latitude (°N)</label>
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
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Longitude (°E)</label>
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
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Google Maps Plus Code</label>
                <input
                  type="text"
                  value={form.mapCoords?.plusCode || "6V83+V9 Negombo"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mapCoords: { ...form.mapCoords, plusCode: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 px-6 py-3 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>
                {isSuperAdmin ? "Save Channels & Map Live" : "Submit for Super Admin Approval"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* SECTION 3: DELIVERY RATES & BANK DETAILS */}
      {section === "delivery" && (
        <form onSubmit={handleSave} className="space-y-5">
          <div className="rounded-2xl border border-[#BFBFBF]/80 bg-white p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E6] pb-3">
              <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#212224]">
                <Truck className="h-4 w-4 text-[#D91A1A]" />
                <span>Delivery Charges &amp; Negombo COD Rules (LKR)</span>
              </div>
              <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                COD Restricted to Negombo Area Only
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Delivery charges apply automatically on checkout &amp; quotes based on customer
              district (Negombo showroom pickup is Rs. 0).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Negombo / Gampaha (LKR)</label>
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
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Colombo District (LKR)</label>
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
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Island-Wide Courier (LKR)</label>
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
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#BFBFBF]/70 bg-[#F7F7F8] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                  className="h-4 w-4 accent-indigo-600"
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

          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#0f172a] border-b border-slate-100 pb-3">
              <Building className="h-4 w-4 text-indigo-600" />
              <span>Bank Transfer Account (Shown on Official Invoices &amp; Reference)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Bank Name</label>
                <input
                  type="text"
                  value={form.bankDetails.bankName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, bankName: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Branch</label>
                <input
                  type="text"
                  value={form.bankDetails.branch}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, branch: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Account Holder Name</label>
                <input
                  type="text"
                  value={form.bankDetails.accountName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, accountName: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Account Number</label>
                <input
                  type="text"
                  value={form.bankDetails.accountNumber}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, accountNumber: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 px-6 py-3 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>
                {isSuperAdmin ? "Save Delivery & Bank Live" : "Submit for Super Admin Approval"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* SECTION 4: OFFICIAL PDF INVOICE LETTERHEAD */}
      {section === "invoice" && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#BFBFBF]/80 bg-white p-5 sm:p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#212224] border-b border-[#E5E5E6] pb-3">
            <FileText className="h-4 w-4 text-[#D91A1A]" />
            <span>Official PDF Invoice Letterhead &amp; Terms</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700">Document Header Label</label>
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
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Default Sales Person</label>
              <input
                type="text"
                value={form.invoiceConfig?.defaultSalesPerson || "Hands Holding Desk"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, defaultSalesPerson: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Header Tagline Line 1</label>
              <input
                type="text"
                value={form.invoiceConfig?.taglineLine1 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, taglineLine1: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Header Tagline Line 2</label>
              <input
                type="text"
                value={form.invoiceConfig?.taglineLine2 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, taglineLine2: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">
                Terms &amp; Conditions Bullet 1
              </label>
              <input
                type="text"
                value={form.invoiceConfig?.termsLine1 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, termsLine1: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">
                Terms &amp; Conditions Bullet 2
              </label>
              <input
                type="text"
                value={form.invoiceConfig?.termsLine2 || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, termsLine2: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Thank-You Footer Line</label>
              <input
                type="text"
                value={form.invoiceConfig?.footerNote || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoiceConfig: { ...form.invoiceConfig, footerNote: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 px-6 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>
                {isSuperAdmin ? "Save Invoice Letterhead Live" : "Submit for Super Admin Approval"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* SECTION 5: TEAM ACCOUNTS & PASSWORD SECURITY */}
      {section === "security" && (
        <div className="space-y-5">
          {isSuperAdmin && (
            <div className="rounded-2xl border border-amber-200/90 bg-white/95 p-5 sm:p-6 space-y-5 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-extrabold text-[#0f172a]">
                      Admin Team &amp; Role Management (Super Admin Only)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Super Admins publish instantly; Admins manage orders, products &amp; gallery
                      directly and queue major changes for approval.
                    </p>
                  </div>
                </div>
                <Crown className="h-5 w-5 text-amber-500 shrink-0" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {adminUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">{u.username}</div>
                      <div className="text-[10px] text-slate-500">Active Staff Account</div>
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
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <UserPlus className="h-3.5 w-3.5 text-[#d4181f]" />
                  <span>Add New Staff Account</span>
                </div>
                {staffMsg && (
                  <div
                    className={`rounded-xl px-3 py-2 text-xs font-semibold ${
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
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    type="password"
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    placeholder="Password (min 6 chars)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as AdminRole)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                  >
                    <option value="ADMIN">Admin (Approval Flow)</option>
                    <option value="SUPER_ADMIN">Super Admin (Full)</option>
                  </select>
                  <button
                    type="submit"
                    disabled={creatingStaff}
                    className="rounded-xl bg-[#0d1324] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50 transition"
                  >
                    {creatingStaff ? "Adding..." : "Create Account"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Change Own Password */}
          <form
            onSubmit={handleChangePassword}
            className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0d1324] text-white">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-extrabold text-[#0f172a]">
                    Account Security — Change Your Password
                  </h2>
                  <p className="text-xs text-slate-500">
                    Passwords use salted scrypt hashing. Only signed-in staff can update their own
                    credentials.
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
                <label className="text-xs font-bold text-slate-700">Current Password *</label>
                <input
                  required
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">New Password *</label>
                <input
                  required
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Confirm New Password *</label>
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={changingPwd}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:brightness-110 disabled:opacity-60 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>{changingPwd ? "Updating..." : "Update Password"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaLibraryModal
        open={logoLibraryOpen}
        onClose={() => setLogoLibraryOpen(false)}
        onSelect={(url) => setForm((prev) => ({ ...prev, logoUrl: url }))}
        currentUrl={form.logoUrl}
        uploadFolder="logos"
        defaultFilter="Brand"
        title="Pick Storefront Brand Logo from Media Library"
        registerUploadInGallery={false}
      />
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs font-semibold text-slate-500">
          Loading Settings...
        </div>
      }
    >
      <AdminSettingsInner />
    </Suspense>
  );
}
