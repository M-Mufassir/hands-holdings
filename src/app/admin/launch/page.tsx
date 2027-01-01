"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  Globe,
  Lock,
  Play,
  RefreshCw,
  Save,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { INITIAL_LAUNCH_CONFIG } from "@/lib/seed-data";
import { LaunchConfig, LaunchRibbonTheme, LaunchStatus } from "@/lib/types";
import { playGrandLaunchCeremonyAudio } from "@/lib/ceremony-audio";

function isoToLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "2027-01-01T10:00";
  // Format as YYYY-MM-DDTHH:mm in local browser time
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function localInputToSLIso(val: string): string {
  if (!val) return INITIAL_LAUNCH_CONFIG.launchDateISO;
  return val.length === 16 ? `${val}:00+05:30` : `${val}+05:30`;
}

const RIBBON_THEMES: Array<{
  id: LaunchRibbonTheme;
  name: string;
  desc: string;
  swatch: string;
}> = [
  {
    id: "champagne-gold",
    name: "Champagne Gold & Crimson Trim",
    desc: "Metallic gold satin framed with Hands Holding crimson edges & ivory stitching",
    swatch: "linear-gradient(180deg, #b41c1c 0%, #d4af37 22%, #fae8a5 50%, #d4af37 78%, #6b1f20 100%)",
  },
  {
    id: "royal-crimson-gold",
    name: "Royal Crimson & Brushed Gold",
    desc: "Signature Hands Holding crimson silk bordered in gleaming champagne gold",
    swatch: "linear-gradient(180deg, #f5df98 0%, #d91a1a 22%, #8f1d1e 55%, #b41c1c 80%, #d4af37 100%)",
  },
  {
    id: "pearl-gold",
    name: "Pearl Glass White, Gold & Crimson",
    desc: "Luminous pearl-ivory silk ribbon edged in brushed gold & crimson trim",
    swatch: "linear-gradient(180deg, #8f1d1e 0%, #d4af37 16%, #ffffff 50%, #d4af37 84%, #462022 100%)",
  },
];

export default function AdminLaunchPage() {
  const { isSuperAdmin, showToast } = useStore();
  const confirm = useConfirm();

  const [config, setConfig] = useState<LaunchConfig>(INITIAL_LAUNCH_CONFIG);
  const [dateInput, setDateInput] = useState(() =>
    isoToLocalInput(INITIAL_LAUNCH_CONFIG.launchDateISO)
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stageUpdating, setStageUpdating] = useState(false);
  const [origin, setOrigin] = useState("https://handsholding.lk");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/launch", { cache: "no-store" });
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { launch?: LaunchConfig };
      if (data.launch) {
        setConfig(data.launch);
        setDateInput(isoToLocalInput(data.launch.launchDateISO));
      }
    } catch {
      showToast("Could not load launch ceremony settings", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isSuperAdmin) {
      loadConfig();
    } else {
      setLoading(false);
    }
  }, [isSuperAdmin, loadConfig]);

  const persistUpdate = async (patch: Partial<LaunchConfig>, successMsg: string) => {
    try {
      const res = await fetch("/api/admin/launch", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { launch?: LaunchConfig; error?: string };
      if (!res.ok || !data.launch) {
        showToast(data.error || "Failed to update launch settings", "error");
        return false;
      }
      setConfig(data.launch);
      setDateInput(isoToLocalInput(data.launch.launchDateISO));
      showToast(successMsg);
      return true;
    } catch {
      showToast("Network error while saving launch configuration", "error");
      return false;
    }
  };

  const handleSwitchStatus = async (nextStatus: LaunchStatus) => {
    if (nextStatus === config.status) return;

    const meta: Record<
      LaunchStatus,
      { title: string; desc: string; label: string; variant: "warning" | "danger" | "success" }
    > = {
      locked: {
        title: "Lock Entire Public Website?",
        desc: "All public storefront routes (/ , /shop, /services, etc.) will immediately show the White & Gold Launching Soon screen with ribbon cutting disabled. Only Super Admin can manage or preview.",
        label: "Lock Website Now",
        variant: "danger",
      },
      ceremony_ready: {
        title: "Enable Live Ribbon Cutting Ceremony?",
        desc: config.stageOnlyMode
          ? "Stage-Screen-Only Mode is ON: Only the authorized Stage Screen link (or Super Admin) will show the clickable golden scissors button. Once cut, the whole site unlocks for everyone."
          : "Every first-time visitor will see the ceremonial ribbon and cut it once to enter the website (cached per browser so they don't repeat it), then explore, like, comment & share!",
        label: "Enable Ribbon Cutting",
        variant: "warning",
      },
      live: {
        title: "Open Website Live Immediately?",
        desc: "This skips the ribbon-cutting ceremony and unlocks the entire Hands Holding website to all public visitors right now.",
        label: "Unlock Website Live",
        variant: "success",
      },
    };

    const chosen = meta[nextStatus];
    const ok = await confirm({
      title: chosen.title,
      description: chosen.desc,
      confirmLabel: chosen.label,
      variant: chosen.variant,
    });
    if (!ok.confirmed) return;

    setStageUpdating(true);
    await persistUpdate(
      { status: nextStatus },
      nextStatus === "locked"
        ? "Website is now LOCKED (Launching Soon active)"
        : nextStatus === "ceremony_ready"
          ? "Ribbon Cutting ENABLED! Chief Guest can now cut the ribbon."
          : "Website is now LIVE for all public visitors!"
    );
    setStageUpdating(false);
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await persistUpdate(
      {
        eventBadge: config.eventBadge,
        invitationHeading: config.invitationHeading,
        invitationSubheading: config.invitationSubheading,
        launchDateISO: localInputToSLIso(dateInput),
        launchDateLabel: config.launchDateLabel,
        venueLabel: config.venueLabel,
        chiefGuestName: config.chiefGuestName,
        chiefGuestTitle: config.chiefGuestTitle,
        chiefGuestDescription: config.chiefGuestDescription,
        welcomeMessage: config.welcomeMessage,
        ribbonTheme: config.ribbonTheme,
        soundEnabled: config.soundEnabled,
        stageOnlyMode: config.stageOnlyMode,
        stageKey: config.stageKey,
      },
      "Grand Launch Ceremony details saved & synced live!"
    );
    setSaving(false);
  };

  const stageUrl = `${origin}/?stage=${encodeURIComponent(config.stageKey || "hh-newyear-2027")}`;

  const copyStageUrl = async () => {
    try {
      await navigator.clipboard.writeText(stageUrl);
      showToast("Ceremony Stage Screen URL copied!");
    } catch {
      showToast("Could not copy URL automatically — please copy from box", "info");
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="max-w-2xl mx-auto my-8 rounded-2xl border border-[#e3e3e3] bg-white p-8 text-center shadow-sm space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 border border-amber-300 text-amber-700">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display text-xl font-extrabold text-[#141416]">
          Super Admin Exclusive Control
        </h1>
        <p className="text-sm text-[#52545a] leading-relaxed">
          The <strong>Grand Launch Ceremony &amp; Website Lock</strong> can only be configured,
          enabled, or unlocked by a <strong>Super Admin</strong> account.
        </p>
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-xl bg-[#141416] hover:bg-[#D91A1A] px-5 py-2.5 text-xs font-bold text-white transition"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Royal Gold & Obsidian Command Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#d4af37]/45 bg-gradient-to-r from-[#0D0D0E] via-[#1d1810] to-[#3a2a0e] p-5 sm:p-6 text-white shadow-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-[#d4af37]/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/60 bg-[#d4af37]/15 px-3 py-0.5 text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#faebb3]">
                <Crown className="h-3.5 w-3.5 text-[#f5df98]" />
                <span>Super Admin Ceremony Console</span>
              </span>

              {config.status === "locked" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-200">
                  <Lock className="h-3 w-3" />
                  <span>Website Locked • Launching Soon</span>
                </span>
              )}
              {config.status === "ceremony_ready" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d4af37]/25 border border-[#f5df98] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#fff3c4] animate-pulse">
                  <Scissors className="h-3 w-3" />
                  <span>
                    Ribbon Cutting Active
                    {typeof config.ceremonyCutCount === "number" && config.ceremonyCutCount > 0
                      ? ` · ${config.ceremonyCutCount} Entered`
                      : ""}
                  </span>
                </span>
              )}
              {config.status === "live" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-200">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Officially Live</span>
                </span>
              )}
            </div>

            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Grand Launch Ceremony &amp; Website Lock
            </h1>
            <p className="text-xs sm:text-sm text-[#d4cfc3] max-w-2xl">
              Keep the storefront locked behind your royal White &amp; Gold invitation screen, enter
              the Chief Guest details, rehearse animations &amp; sound effects, and activate live
              ribbon cutting on launch day.
            </p>
          </div>

          {/* Quick Rehearsal & Preview Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="/?rehearse=1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af37] bg-[#d4af37] hover:bg-[#e5c24f] px-3.5 py-2.5 text-xs font-extrabold text-[#141416] shadow-md transition"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Rehearse Ceremony</span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>

            <a
              href="/?preview=1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-3.5 py-2.5 text-xs font-bold text-white transition"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Real Site</span>
            </a>

            <button
              type="button"
              onClick={() => {
                playGrandLaunchCeremonyAudio();
                showToast("Playing ceremony sound effects preview", "info");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-3 py-2.5 text-xs font-bold text-[#faebb3] transition cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Test Sound</span>
            </button>

            <button
              type="button"
              onClick={loadConfig}
              disabled={loading}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 p-2.5 text-slate-200 transition cursor-pointer"
              title="Refresh launch status"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 3-STAGE CEREMONY MODE SWITCHER */}
      <div className="rounded-2xl border border-[#e3e3e3] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm sm:text-base font-extrabold text-[#141416]">
              1. Live Ceremony Stage Control
            </h2>
            <p className="text-xs text-[#616161]">
              Changes sync live to every open browser &amp; venue projector within 3 seconds — no
              manual page refresh required.
            </p>
          </div>
          {config.status === "ceremony_ready" && typeof config.ceremonyCutCount === "number" && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-[#D91A1A]" />
              <span>
                {config.ceremonyCutCount} {config.ceremonyCutCount === 1 ? "Guest" : "Guests"} Cut
                the Ribbon &amp; Entered
              </span>
            </div>
          )}
          {config.launchedAt && config.status === "live" && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                Launched {new Date(config.launchedAt).toLocaleString()}
                {config.launchedBy ? ` · ${config.launchedBy}` : ""}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* STAGE 1: LOCKED */}
          <button
            type="button"
            disabled={stageUpdating}
            onClick={() => handleSwitchStatus("locked")}
            className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer ${
              config.status === "locked"
                ? "border-[#141416] bg-[#fdfaf2] shadow-[4px_4px_0px_#141416]"
                : "border-[#e3e3e3] bg-white hover:border-[#b3871e]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 border border-amber-300">
                <Lock className="h-5 w-5" />
              </span>
              {config.status === "locked" && (
                <span className="rounded-full bg-[#141416] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#faebb3]">
                  Active
                </span>
              )}
            </div>
            <h3 className="mt-3 font-display text-sm font-extrabold text-[#141416]">
              Locked — Launching Soon
            </h3>
            <p className="mt-1 text-xs text-[#52545a] leading-relaxed">
              Full site locked behind blurred backdrop &amp; sealed White &amp; Gold ribbon. Nobody
              can enter or cut yet.
            </p>
          </button>

          {/* STAGE 2: CEREMONY READY */}
          <button
            type="button"
            disabled={stageUpdating}
            onClick={() => handleSwitchStatus("ceremony_ready")}
            className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer ${
              config.status === "ceremony_ready"
                ? "border-[#d4af37] bg-gradient-to-br from-[#fffdf6] to-[#fdf1ce] shadow-[4px_4px_0px_#d4af37]"
                : "border-[#e3e3e3] bg-white hover:border-[#d4af37]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141416] text-[#f5df98] border border-[#d4af37]">
                <Scissors className="h-5 w-5" />
              </span>
              {config.status === "ceremony_ready" && (
                <span className="rounded-full bg-[#d4af37] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#141416]">
                  Live on Stage
                </span>
              )}
            </div>
            <h3 className="mt-3 font-display text-sm font-extrabold text-[#141416]">
              Enable Ribbon Cutting
            </h3>
            <p className="mt-1 text-xs text-[#52545a] leading-relaxed">
              Activates golden scissors &amp; &ldquo;Start Grand Launch&rdquo;. Cutting unlocks the
              site worldwide with confetti &amp; fanfare.
            </p>
          </button>

          {/* STAGE 3: LIVE */}
          <button
            type="button"
            disabled={stageUpdating}
            onClick={() => handleSwitchStatus("live")}
            className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer ${
              config.status === "live"
                ? "border-emerald-600 bg-emerald-50/70 shadow-[4px_4px_0px_#059669]"
                : "border-[#e3e3e3] bg-white hover:border-emerald-500"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-300">
                <Globe className="h-5 w-5" />
              </span>
              {config.status === "live" && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                  Website Open
                </span>
              )}
            </div>
            <h3 className="mt-3 font-display text-sm font-extrabold text-[#141416]">
              Live — Website Open
            </h3>
            <p className="mt-1 text-xs text-[#52545a] leading-relaxed">
              Normal storefront operation. All customers can browse products, quotes, services &amp;
              contact freely.
            </p>
          </button>
        </div>
      </div>

      {/* FORM: CHIEF GUEST, INVITATION CONTENT, RIBBON STYLE & STAGE PROTECTION */}
      <form onSubmit={handleSaveDetails} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Chief Guest & Event Invitation Details */}
        <div className="lg:col-span-7 space-y-5">
          {/* Chief Guest Card */}
          <div className="rounded-2xl border-2 border-[#d4af37]/60 bg-gradient-to-br from-white via-[#fffdf8] to-[#fdf6e3] p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#9e7b1e]">
                  <UserCheck className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>Optional Ceremonial Honor Plaque</span>
                </div>
                <h2 className="mt-0.5 font-display text-base font-extrabold text-[#141416]">
                  2. Chief Guest Details
                </h2>
                <p className="text-xs text-[#52545a]">
                  Hidden automatically while blank. Enter the Chief Guest&apos;s name &amp; small
                  description whenever ready — it will immediately appear on the Launch Invitation
                  and post-cut inauguration banner.
                </p>
              </div>
              {(config.chiefGuestName || config.chiefGuestTitle || config.chiefGuestDescription) && (
                <button
                  type="button"
                  onClick={() =>
                    setConfig((c) => ({
                      ...c,
                      chiefGuestName: "",
                      chiefGuestTitle: "",
                      chiefGuestDescription: "",
                    }))
                  }
                  className="rounded-lg border border-slate-300 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-300 px-2.5 py-1 text-[11px] font-bold text-slate-600 transition cursor-pointer"
                >
                  Clear Guest
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-extrabold text-[#141416] mb-1">
                  Chief Guest Name
                </label>
                <input
                  type="text"
                  value={config.chiefGuestName}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, chiefGuestName: e.target.value }))
                  }
                  placeholder="Leave blank to hide until launch day..."
                  className="w-full rounded-xl border border-[#d4af37]/50 bg-white px-3.5 py-2.5 text-sm text-[#141416] placeholder:text-slate-400 focus:border-[#141416] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#141416] mb-1">
                  Designation / Title
                </label>
                <input
                  type="text"
                  value={config.chiefGuestTitle}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, chiefGuestTitle: e.target.value }))
                  }
                  placeholder="e.g. Chief Guest • Founder / Managing Director"
                  className="w-full rounded-xl border border-[#d4af37]/50 bg-white px-3.5 py-2.5 text-sm text-[#141416] placeholder:text-slate-400 focus:border-[#141416] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#141416] mb-1">
                Small Chief Guest Description / Dedication Note
              </label>
              <textarea
                rows={3}
                value={config.chiefGuestDescription}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, chiefGuestDescription: e.target.value }))
                }
                placeholder="e.g. Honoring our New Year 2027 Digital Launch Ceremony in Negombo, unveiling Hands Holding's new online electronics & robotics platform."
                className="w-full rounded-xl border border-[#d4af37]/50 bg-white px-3.5 py-2.5 text-sm text-[#141416] placeholder:text-slate-400 focus:border-[#141416] focus:outline-none"
              />
            </div>
          </div>

          {/* Invitation Text & Schedule Card */}
          <div className="rounded-2xl border border-[#e3e3e3] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#b3871e]" />
              <h2 className="font-display text-base font-extrabold text-[#141416]">
                3. Invitation Copy &amp; New Year 2027 Countdown
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#303030] mb-1">
                  Top Event Badge
                </label>
                <input
                  type="text"
                  value={config.eventBadge}
                  onChange={(e) => setConfig((c) => ({ ...c, eventBadge: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#141416] focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#303030] mb-1">
                  Countdown Target Date &amp; Time (Sri Lanka)
                </label>
                <input
                  type="datetime-local"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-[#141416] focus:border-[#d4af37] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#303030] mb-1">
                Main Ceremony Heading
              </label>
              <input
                type="text"
                value={config.invitationHeading}
                onChange={(e) => setConfig((c) => ({ ...c, invitationHeading: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#141416] focus:border-[#d4af37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#303030] mb-1">
                Invitation Subheading
              </label>
              <textarea
                rows={2}
                value={config.invitationSubheading}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, invitationSubheading: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#141416] focus:border-[#d4af37] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#303030] mb-1">
                  Date Pill Label
                </label>
                <input
                  type="text"
                  value={config.launchDateLabel}
                  onChange={(e) => setConfig((c) => ({ ...c, launchDateLabel: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#141416] focus:border-[#d4af37] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#303030] mb-1">
                  Venue / Location Label
                </label>
                <input
                  type="text"
                  value={config.venueLabel}
                  onChange={(e) => setConfig((c) => ({ ...c, venueLabel: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#141416] focus:border-[#d4af37] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#303030] mb-1">
                Post-Cut Celebration Welcome Message
              </label>
              <textarea
                rows={2}
                value={config.welcomeMessage}
                onChange={(e) => setConfig((c) => ({ ...c, welcomeMessage: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#141416] focus:border-[#d4af37] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Ribbon Theme, Sound & Stage Screen Security */}
        <div className="lg:col-span-5 space-y-5">
          {/* Ribbon Theme Selector */}
          <div className="rounded-2xl border border-[#e3e3e3] bg-white p-5 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#d4af37]" />
              <h2 className="font-display text-base font-extrabold text-[#141416]">
                4. Satin Ribbon Style
              </h2>
            </div>

            <div className="space-y-2.5">
              {RIBBON_THEMES.map((theme) => {
                const selected = config.ribbonTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, ribbonTheme: theme.id }))}
                    className={`w-full text-left rounded-xl border-2 p-3 transition cursor-pointer ${
                      selected
                        ? "border-[#141416] bg-[#fdfaf2] shadow-[3px_3px_0px_#d4af37]"
                        : "border-slate-200 bg-white hover:border-[#d4af37]/70"
                    }`}
                  >
                    <div
                      className="h-4 w-full rounded-full border border-black/10 shadow-inner"
                      style={{ background: theme.swatch }}
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-extrabold text-[#141416]">
                        {theme.name}
                      </span>
                      {selected && (
                        <span className="text-[10px] font-extrabold uppercase text-[#9e7b1e]">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#616161]">{theme.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sound & Stage Screen Security */}
          <div className="rounded-2xl border border-[#e3e3e3] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#b3871e]" />
              <h2 className="font-display text-base font-extrabold text-[#141416]">
                5. Audio &amp; Stage Protection
              </h2>
            </div>

            {/* Sound Toggle */}
            <label className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-[#fafafa] p-3.5 cursor-pointer">
              <div className="flex items-start gap-2.5">
                {config.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-[#b3871e] mt-0.5 shrink-0" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                )}
                <div>
                  <div className="text-xs font-extrabold text-[#141416]">
                    Ceremony Sound Effects
                  </div>
                  <div className="text-[11px] text-[#616161]">
                    Plays crisp scissors snip, silk unfurl &amp; celebratory launch fanfare when
                    ribbon is cut.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.soundEnabled}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, soundEnabled: e.target.checked }))
                }
                className="mt-1 h-4 w-4 accent-[#d4af37] cursor-pointer"
              />
            </label>

            {/* Stage-Only Protection Toggle */}
            <label className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-[#fafafa] p-3.5 cursor-pointer">
              <div>
                <div className="text-xs font-extrabold text-[#141416]">
                  Stage-Screen-Only Protection (Prevent Early Public Clicks)
                </div>
                <div className="text-[11px] text-[#616161] mt-0.5 leading-relaxed">
                  When checked, ONLY the venue Stage Screen URL below (or Super Admin) can click
                  &ldquo;Start Grand Launch&rdquo;. Public guests watch safely and unlock together
                  the second the Chief Guest cuts!
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.stageOnlyMode}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, stageOnlyMode: e.target.checked }))
                }
                className="mt-1 h-4 w-4 accent-[#d4af37] cursor-pointer"
              />
            </label>

            {/* Stage Secret Key & Copyable Stage URL */}
            <div className="rounded-xl border border-[#d4af37]/50 bg-[#fffdf7] p-3.5 space-y-2.5">
              <div>
                <label className="block text-[11px] font-extrabold text-[#141416] mb-1">
                  Private Stage Screen Key
                </label>
                <input
                  type="text"
                  value={config.stageKey}
                  onChange={(e) => setConfig((c) => ({ ...c, stageKey: e.target.value }))}
                  className="w-full rounded-lg border border-[#d4af37]/50 bg-white px-3 py-1.5 font-mono text-xs text-[#141416] focus:border-[#141416] focus:outline-none"
                />
              </div>

              <div>
                <div className="text-[11px] font-extrabold text-[#141416] mb-1">
                  Venue Stage / Projector URL
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    readOnly
                    value={stageUrl}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={copyStageUrl}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#141416] bg-[#141416] hover:bg-[#d4af37] hover:text-[#141416] px-2.5 py-1.5 text-[11px] font-bold text-white transition cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </button>
                  <a
                    href={stageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50 p-1.5 text-slate-700"
                    title="Open Stage Screen"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Save Details CTA */}
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#141416] bg-gradient-to-r from-[#141416] via-[#2b2110] to-[#141416] hover:from-[#d4af37] hover:via-[#e5c14d] hover:to-[#d4af37] hover:text-[#141416] px-5 py-3 text-sm font-display font-extrabold text-[#faebb3] shadow-[3px_3px_0px_#d4af37] transition disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving Ceremony Details..." : "Save Launch Ceremony Details"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
