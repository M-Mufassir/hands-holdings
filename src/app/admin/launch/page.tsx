"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Heart,
  Lightbulb,
  Lock,
  MessageCircle,
  PartyPopper,
  Play,
  RefreshCw,
  Save,
  Scissors,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { INITIAL_LAUNCH_CONFIG } from "@/lib/seed-data";
import { LaunchConfig, LaunchRibbonTheme, LaunchStatus, PageCommentKind } from "@/lib/types";
import { playGrandLaunchCeremonyAudio } from "@/lib/ceremony-audio";

interface AdminEngagementSummary {
  totalLikes: number;
  totalComments: number;
  visibleCount: number;
  hiddenCount: number;
  kindCounts: Record<PageCommentKind, number>;
  activePagesCount: number;
}

interface AdminPageBreakdown {
  pageKey: string;
  label: string;
  likes: number;
  comments: number;
  visibleComments: number;
}

interface AdminEngagementComment {
  id: string;
  pageKey: string;
  pageLabel: string;
  authorName: string;
  kind: PageCommentKind;
  message: string;
  status: "visible" | "hidden";
  createdAt: string;
}

const EMPTY_ENGAGEMENT_SUMMARY: AdminEngagementSummary = {
  totalLikes: 0,
  totalComments: 0,
  visibleCount: 0,
  hiddenCount: 0,
  kindCounts: { comment: 0, suggestion: 0, wish: 0 },
  activePagesCount: 0,
};

const COMMENT_KIND_META: Record<
  PageCommentKind,
  { label: string; badgeClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  wish: {
    label: "Launch Wish",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-800",
    Icon: PartyPopper,
  },
  suggestion: {
    label: "Suggestion",
    badgeClass: "border-sky-300 bg-sky-50 text-sky-800",
    Icon: Lightbulb,
  },
  comment: {
    label: "Comment",
    badgeClass: "border-rose-300 bg-rose-50 text-[#B41C1C]",
    Icon: MessageCircle,
  },
};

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

  // Live Visitor Likes & Comments state
  const [engagementLoading, setEngagementLoading] = useState(true);
  const [engagementSummary, setEngagementSummary] =
    useState<AdminEngagementSummary>(EMPTY_ENGAGEMENT_SUMMARY);
  const [pageBreakdown, setPageBreakdown] = useState<AdminPageBreakdown[]>([]);
  const [engagementComments, setEngagementComments] = useState<AdminEngagementComment[]>([]);
  const [selectedPageFilter, setSelectedPageFilter] = useState<string>("all");
  const [selectedKindFilter, setSelectedKindFilter] = useState<"all" | PageCommentKind>("all");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<"all" | "visible" | "hidden">(
    "all"
  );
  const [commentSearch, setCommentSearch] = useState("");
  const [busyCommentId, setBusyCommentId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const loadEngagement = useCallback(async () => {
    setEngagementLoading(true);
    try {
      const res = await fetch("/api/admin/engagement", { cache: "no-store" });
      if (!res.ok) {
        setEngagementLoading(false);
        return;
      }
      const data = (await res.json()) as {
        summary?: AdminEngagementSummary;
        pageBreakdown?: AdminPageBreakdown[];
        comments?: AdminEngagementComment[];
      };
      if (data.summary) setEngagementSummary(data.summary);
      if (Array.isArray(data.pageBreakdown)) setPageBreakdown(data.pageBreakdown);
      if (Array.isArray(data.comments)) setEngagementComments(data.comments);
    } catch {
      showToast("Could not load visitor likes and comments", "error");
    } finally {
      setEngagementLoading(false);
    }
  }, [showToast]);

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
      loadEngagement();
    } else {
      setLoading(false);
      setEngagementLoading(false);
    }
  }, [isSuperAdmin, loadConfig, loadEngagement]);

  const filteredComments = useMemo(() => {
    const q = commentSearch.trim().toLowerCase();
    return engagementComments.filter((c) => {
      if (selectedPageFilter !== "all" && c.pageKey !== selectedPageFilter) return false;
      if (selectedKindFilter !== "all" && c.kind !== selectedKindFilter) return false;
      if (selectedStatusFilter !== "all" && c.status !== selectedStatusFilter) return false;
      if (
        q &&
        !(
          c.authorName.toLowerCase().includes(q) ||
          c.message.toLowerCase().includes(q) ||
          c.pageKey.toLowerCase().includes(q) ||
          c.pageLabel.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [
    engagementComments,
    selectedPageFilter,
    selectedKindFilter,
    selectedStatusFilter,
    commentSearch,
  ]);

  const handleToggleCommentVisibility = async (comment: AdminEngagementComment) => {
    const nextStatus: "visible" | "hidden" =
      comment.status === "visible" ? "hidden" : "visible";
    setBusyCommentId(comment.id);
    try {
      const res = await fetch(`/api/admin/engagement/${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        showToast("Could not update comment visibility", "error");
        return;
      }
      showToast(
        nextStatus === "hidden"
          ? `Hidden comment from ${comment.authorName}`
          : `Restored comment from ${comment.authorName} to public view`
      );
      await loadEngagement();
    } catch {
      showToast("Network error while updating comment", "error");
    } finally {
      setBusyCommentId(null);
    }
  };

  const handleDeleteComment = async (comment: AdminEngagementComment) => {
    const ok = await confirm({
      title: "Delete Visitor Comment Permanently?",
      description: `Remove "${comment.message.slice(0, 90)}${
        comment.message.length > 90 ? "..." : ""
      }" by ${comment.authorName} from ${comment.pageLabel}? This cannot be undone.`,
      confirmLabel: "Delete Comment",
      variant: "danger",
    });
    if (!ok.confirmed) return;

    setBusyCommentId(comment.id);
    try {
      const res = await fetch(`/api/admin/engagement/${comment.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Could not delete comment", "error");
        return;
      }
      showToast("Visitor comment deleted");
      await loadEngagement();
    } catch {
      showToast("Network error while deleting comment", "error");
    } finally {
      setBusyCommentId(null);
    }
  };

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
        engagementRailEnabled: config.engagementRailEnabled,
        launchWeekBannerEnabled: config.launchWeekBannerEnabled,
        launchWeekBadge: config.launchWeekBadge,
        launchWeekTitle: config.launchWeekTitle,
        launchWeekMessage: config.launchWeekMessage,
      },
      "Grand Launch & Launch Week settings saved & synced live!"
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

          {/* Quick Rehearsal, Engagement Jump & Preview Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("launch-engagement-section")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-500/20 hover:bg-rose-500/35 px-3.5 py-2.5 text-xs font-extrabold text-rose-100 shadow-sm transition cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
              <span>{engagementSummary.totalLikes}</span>
              <span className="opacity-50">·</span>
              <MessageCircle className="h-3.5 w-3.5 text-sky-300" />
              <span>{engagementSummary.totalComments} Comments</span>
            </button>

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
              onClick={() => {
                loadConfig();
                loadEngagement();
              }}
              disabled={loading || engagementLoading}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 p-2.5 text-slate-200 transition cursor-pointer"
              title="Refresh launch status & comments"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading || engagementLoading ? "animate-spin" : ""}`}
              />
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

        {/* LIVE LAUNCH WEEK CONTROLS: FLOATING ENGAGEMENT RAIL + SCROLL FEEDBACK BANNER */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Toggle 1: Floating Like, Comment & Share Rail */}
          <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/70 via-white to-white p-4 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#141416]">
                <Heart className="h-4 w-4 fill-[#E11D2E] text-[#E11D2E]" />
                <span>Floating Like, Comment &amp; Share Rail</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold uppercase ${
                    config.engagementRailEnabled
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {config.engagementRailEnabled ? "ON — Live" : "OFF"}
                </span>
              </div>
              <p className="text-[11px] text-[#52545a] leading-relaxed">
                Keeps the floating Like, Comments &amp; WhatsApp Share rail active on the live
                website until you turn this switch OFF.
              </p>
            </div>
            <button
              type="button"
              disabled={stageUpdating}
              onClick={async () => {
                const next = !config.engagementRailEnabled;
                setStageUpdating(true);
                await persistUpdate(
                  { engagementRailEnabled: next },
                  next
                    ? "Floating Like, Comment & Share rail is now ON!"
                    : "Floating Like, Comment & Share rail turned OFF."
                );
                setStageUpdating(false);
              }}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                config.engagementRailEnabled
                  ? "bg-emerald-600 hover:bg-rose-600 text-white shadow-sm"
                  : "bg-slate-200 hover:bg-[#141416] text-slate-800 hover:text-white"
              }`}
            >
              {config.engagementRailEnabled ? "Turn OFF" : "Turn ON"}
            </button>
          </div>

          {/* Toggle 2: Launching Week!! Scroll Feedback & Share Banner */}
          <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-br from-amber-50/75 via-white to-white p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#141416]">
                  <PartyPopper className="h-4 w-4 text-amber-600" />
                  <span>&ldquo;Launching Week!!&rdquo; Scroll Feedback Banner</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold uppercase ${
                      config.launchWeekBannerEnabled
                        ? "bg-amber-200 text-amber-950"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {config.launchWeekBannerEnabled ? "ON — Live" : "OFF"}
                  </span>
                </div>
                <p className="text-[11px] text-[#52545a] leading-relaxed">
                  Appears cleanly as visitors scroll, asking them to like, share suggestions, and
                  forward the website to a friend on WhatsApp.
                </p>
              </div>
              <button
                type="button"
                disabled={stageUpdating}
                onClick={async () => {
                  const next = !config.launchWeekBannerEnabled;
                  setStageUpdating(true);
                  await persistUpdate(
                    { launchWeekBannerEnabled: next },
                    next
                      ? "Launching Week!! scroll banner enabled live!"
                      : "Launching Week!! scroll banner turned OFF."
                  );
                  setStageUpdating(false);
                }}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                  config.launchWeekBannerEnabled
                    ? "bg-amber-500 hover:bg-rose-600 text-white shadow-sm"
                    : "bg-slate-200 hover:bg-[#141416] text-slate-800 hover:text-white"
                }`}
              >
                {config.launchWeekBannerEnabled ? "Turn OFF" : "Turn ON"}
              </button>
            </div>

            {config.launchWeekBannerEnabled && (
              <div className="space-y-2 pt-2 border-t border-amber-200/80">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.launchWeekBadge}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, launchWeekBadge: e.target.value }))
                    }
                    placeholder="LAUNCHING WEEK!!"
                    className="rounded-lg border border-amber-300/70 bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#141416]"
                  />
                  <input
                    type="text"
                    value={config.launchWeekTitle}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, launchWeekTitle: e.target.value }))
                    }
                    placeholder="We Need Your Help to Improve Our Website!"
                    className="rounded-lg border border-amber-300/70 bg-white px-2.5 py-1.5 text-xs font-bold text-[#141416]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={config.launchWeekMessage}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, launchWeekMessage: e.target.value }))
                    }
                    placeholder="Invite visitors to like, comment & share with a friend..."
                    className="flex-1 rounded-lg border border-amber-300/70 bg-white px-2.5 py-1.5 text-xs text-[#141416]"
                  />
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      await persistUpdate(
                        {
                          launchWeekBadge: config.launchWeekBadge,
                          launchWeekTitle: config.launchWeekTitle,
                          launchWeekMessage: config.launchWeekMessage,
                        },
                        "Launching Week banner text updated live!"
                      );
                      setSaving(false);
                    }}
                    className="shrink-0 rounded-lg bg-[#141416] hover:bg-[#D91A1A] px-3 py-1.5 text-[11px] font-bold text-white transition cursor-pointer"
                  >
                    Save Copy
                  </button>
                </div>
              </div>
            )}
          </div>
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

      {/* ===================================================================== */}
      {/* 6. LIVE VISITOR LIKES, LAUNCH WISHES & PAGE COMMENTS MONITOR          */}
      {/* ===================================================================== */}
      <section
        id="launch-engagement-section"
        className="scroll-mt-24 rounded-2xl border border-[#e3e3e3] bg-white p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#B41C1C]">
              <Heart className="h-3.5 w-3.5 fill-[#E11D2E] text-[#E11D2E]" />
              <span>Live Storefront Reactions &amp; Feedback</span>
            </div>
            <h2 className="mt-0.5 font-display text-base sm:text-lg font-extrabold text-[#141416]">
              6. Page Likes, Launch Wishes &amp; Visitor Comments
            </h2>
            <p className="text-xs text-[#52545a]">
              View every like count per page and moderate all visitor comments, suggestions, and
              launch wishes submitted from the floating reaction rail.
            </p>
          </div>

          <button
            type="button"
            onClick={loadEngagement}
            disabled={engagementLoading}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-slate-300 bg-slate-50 hover:bg-[#141416] hover:text-white hover:border-[#141416] px-3.5 py-2 text-xs font-extrabold text-[#141416] transition cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${engagementLoading ? "animate-spin" : ""}`} />
            <span>{engagementLoading ? "Syncing..." : "Refresh Likes & Comments"}</span>
          </button>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                Total Page Likes
              </span>
              <Heart className="h-4 w-4 fill-[#E11D2E] text-[#E11D2E]" />
            </div>
            <div className="mt-2 font-mono text-2xl sm:text-3xl font-black text-[#141416]">
              {engagementSummary.totalLikes}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              Across {engagementSummary.activePagesCount}{" "}
              {engagementSummary.activePagesCount === 1 ? "active page" : "active pages"}
            </div>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                Total Comments
              </span>
              <MessageCircle className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-2 font-mono text-2xl sm:text-3xl font-black text-[#141416]">
              {engagementSummary.totalComments}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              {engagementSummary.visibleCount} public · {engagementSummary.hiddenCount} hidden
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Wishes &amp; Suggestions
              </span>
              <PartyPopper className="h-4 w-4 text-amber-600" />
            </div>
            <div className="mt-2 font-mono text-2xl sm:text-3xl font-black text-[#141416]">
              {engagementSummary.kindCounts.wish + engagementSummary.kindCounts.suggestion}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              {engagementSummary.kindCounts.wish} wishes ·{" "}
              {engagementSummary.kindCounts.suggestion} suggestions
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Ribbon Cuts
              </span>
              <Scissors className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 font-mono text-2xl sm:text-3xl font-black text-[#141416]">
              {config.ceremonyCutCount || 0}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              First-time visitors entered
            </div>
          </div>
        </div>

        {/* Per-Page Like & Comment Breakdown Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#141416]">
              Likes &amp; Comments by Page (click a page to filter)
            </span>
            {selectedPageFilter !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedPageFilter("all")}
                className="text-[11px] font-bold text-[#D91A1A] hover:underline cursor-pointer"
              >
                Show All Pages
              </button>
            )}
          </div>

          {pageBreakdown.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
              No page likes or comments recorded yet. Once visitors tap the heart or post a comment
              on any storefront page, each page&apos;s counts will appear right here.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedPageFilter("all")}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  selectedPageFilter === "all"
                    ? "border-[#141416] bg-[#141416] text-white shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                }`}
              >
                <span>All Pages</span>
                <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-rose-400">
                  ♥ {engagementSummary.totalLikes}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-sky-400">
                  💬 {engagementSummary.totalComments}
                </span>
              </button>

              {pageBreakdown.map((pg) => {
                const active = selectedPageFilter === pg.pageKey;
                return (
                  <button
                    key={pg.pageKey}
                    type="button"
                    onClick={() => setSelectedPageFilter(active ? "all" : pg.pageKey)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                      active
                        ? "border-[#D91A1A] bg-[#D91A1A] text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-800 hover:border-[#D91A1A]/60"
                    }`}
                  >
                    <span className="truncate max-w-[180px]">{pg.label}</span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                        active ? "bg-white/20 text-white" : "bg-rose-50 text-[#B41C1C]"
                      }`}
                    >
                      ♥ {pg.likes}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                        active ? "bg-white/20 text-white" : "bg-sky-50 text-sky-700"
                      }`}
                    >
                      💬 {pg.comments}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-2">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={commentSearch}
              onChange={(e) => setCommentSearch(e.target.value)}
              placeholder="Search by visitor name, message, or page..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs font-medium text-[#141416] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "wish", "suggestion", "comment"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setSelectedKindFilter(kind)}
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  selectedKindFilter === kind
                    ? "border-[#141416] bg-[#141416] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                }`}
              >
                {kind === "all"
                  ? "All Types"
                  : kind === "wish"
                    ? `Wishes (${engagementSummary.kindCounts.wish})`
                    : kind === "suggestion"
                      ? `Suggestions (${engagementSummary.kindCounts.suggestion})`
                      : `Comments (${engagementSummary.kindCounts.comment})`}
              </button>
            ))}

            <select
              value={selectedStatusFilter}
              onChange={(e) =>
                setSelectedStatusFilter(e.target.value as "all" | "visible" | "hidden")
              }
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 focus:border-[#D91A1A] focus:outline-none"
            >
              <option value="all">All Visibility</option>
              <option value="visible">Public Only</option>
              <option value="hidden">Hidden Only</option>
            </select>
          </div>
        </div>

        {/* Comments List */}
        {engagementLoading && engagementComments.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
            Loading visitor comments &amp; likes from database...
          </div>
        ) : filteredComments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-1.5">
            <MessageCircle className="mx-auto h-8 w-8 text-slate-400" />
            <div className="font-display text-sm font-extrabold text-[#141416]">
              {engagementComments.length === 0
                ? "No visitor comments yet"
                : "No comments match your current filter"}
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {engagementComments.length === 0
                ? "When visitors tap the floating Comment button on any storefront page and post a comment, suggestion, or launch wish, it will appear here immediately."
                : "Try clearing the search box or switching page/type filters above."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredComments.map((item) => {
              const kindMeta = COMMENT_KIND_META[item.kind] || COMMENT_KIND_META.comment;
              const KindIcon = kindMeta.Icon;
              const isHidden = item.status === "hidden";
              const isBusy = busyCommentId === item.id;
              const initials = item.authorName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                    isHidden
                      ? "border-slate-200 bg-slate-50/80 opacity-75"
                      : "border-slate-200 bg-white hover:border-[#d4af37] shadow-2xs"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#141416] to-[#B41C1C] font-display text-xs font-extrabold text-white">
                          {initials || "V"}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-display text-sm font-extrabold text-[#141416] truncate">
                              {item.authorName}
                            </span>
                            {isHidden && (
                              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase text-slate-600">
                                Hidden
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>
                              {new Date(item.createdAt).toLocaleString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${kindMeta.badgeClass}`}
                      >
                        <KindIcon className="h-3 w-3" />
                        <span>{kindMeta.label}</span>
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#1e2025] leading-relaxed whitespace-pre-wrap break-words bg-[#fafafa] border border-slate-100 rounded-xl px-3.5 py-2.5">
                      {item.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={item.pageKey}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 font-mono text-[10.5px] font-bold text-slate-700 transition max-w-[210px] truncate"
                      title={`Open ${item.pageKey}`}
                    >
                      <span className="truncate">{item.pageLabel}</span>
                      <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-70" />
                    </a>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleCommentVisibility(item)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer disabled:opacity-50 ${
                          isHidden
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-amber-50 hover:border-amber-400 hover:text-amber-800"
                        }`}
                      >
                        {isHidden ? (
                          <>
                            <Eye className="h-3 w-3" />
                            <span>Show Publicly</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" />
                            <span>Hide</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteComment(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 hover:bg-[#D91A1A] text-[#B41C1C] hover:text-white px-2.5 py-1 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
