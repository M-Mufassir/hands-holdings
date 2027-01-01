"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Crown, Eye } from "lucide-react";
import { PublicLaunchConfig } from "@/lib/types";
import { LaunchCeremonyOverlay } from "./LaunchCeremonyOverlay";

interface LaunchGateProps {
  initialLaunch: PublicLaunchConfig;
  isSuperAdmin: boolean;
  children: React.ReactNode;
}

export function LaunchGate({
  initialLaunch,
  isSuperAdmin,
  children,
}: LaunchGateProps) {
  const [launch, setLaunch] = useState<PublicLaunchConfig>(initialLaunch);
  const [previewParam, setPreviewParam] = useState(false);
  const [rehearseParam, setRehearseParam] = useState(false);
  const [stageParam, setStageParam] = useState("");
  const [overlayDismissed, setOverlayDismissed] = useState(
    initialLaunch.status === "live"
  );
  const [ceremonyPhase, setCeremonyPhase] = useState<
    "idle" | "cutting" | "revealing" | "done"
  >("idle");

  const backdropRef = useRef<HTMLDivElement | null>(null);

  const cutCacheKey = `hh_launch_cut_v1:${launch.ceremonyEpoch || "launch-2027-v1"}`;

  // Read URL query params & per-visitor ribbon-cut cache synchronously on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get("preview") === "1";
    const r = params.get("rehearse") === "1";
    const s = params.get("stage")?.trim() || "";
    setPreviewParam(p);
    setRehearseParam(r);
    setStageParam(s);
    if (isSuperAdmin && r) {
      setOverlayDismissed(false);
      return;
    }
    if (launch.status === "ceremony_ready") {
      try {
        if (window.localStorage.getItem(cutCacheKey) === "1") {
          setOverlayDismissed(true);
        } else {
          setOverlayDismissed(false);
        }
      } catch {
        // Storage blocked — let visitor experience ribbon normally
      }
    } else if (launch.status === "locked") {
      setOverlayDismissed(false);
    } else if (launch.status === "live") {
      setOverlayDismissed(true);
    }
  }, [isSuperAdmin, launch.status, cutCacheKey]);

  const isAdminPreview = isSuperAdmin && previewParam && !rehearseParam;
  const isRehearsal = isSuperAdmin && rehearseParam;

  const showOverlay =
    !isAdminPreview &&
    !overlayDismissed &&
    (isRehearsal || launch.status !== "live");

  const unblurring = ceremonyPhase === "revealing" || ceremonyPhase === "done";

  // Verify stage key on mount if ceremony device opened a ?stage=... link
  useEffect(() => {
    if (!stageParam || launch.status === "live") return;
    let active = true;
    fetch(`/api/launch?stage=${encodeURIComponent(stageParam)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { launch?: PublicLaunchConfig } | null) => {
        if (active && data?.launch) {
          setLaunch(data.launch);
          if (data.launch.status === "live" && !isRehearsal) {
            setOverlayDismissed(true);
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [stageParam, isRehearsal, launch.status]);

  // Enforce native HTML `inert` + body scroll lock so nobody can tab, scroll, or click behind the blur!
  useEffect(() => {
    const el = backdropRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) {
      el.inert = showOverlay;
    }
    if (showOverlay) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [showOverlay]);

  const handleUnlocked = useCallback(() => {
    setOverlayDismissed(true);
    if (!isRehearsal) {
      try {
        window.localStorage.setItem(cutCacheKey, "1");
      } catch {
        // Ignore private browsing storage error
      }
      if (launch.stageOnlyMode) {
        setLaunch((prev) => ({ ...prev, status: "live", canCutRibbon: false }));
      }
    }
  }, [isRehearsal, cutCacheKey, launch.stageOnlyMode]);

  const handleSyncConfig = useCallback((next: PublicLaunchConfig) => {
    setLaunch(next);
  }, []);

  return (
    <>
      {/* Super Admin Private Preview Banner (Only shown when Super Admin visits ?preview=1 while site is locked) */}
      {isAdminPreview && launch.status !== "live" && (
        <div className="sticky top-0 z-[9998] flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/60 bg-[#141416] px-4 py-2 text-xs text-[#faebb3] shadow-md">
          <div className="inline-flex items-center gap-2 font-semibold">
            <Eye className="h-3.5 w-3.5 text-[#f5df98]" />
            <span>
              <strong>Super Admin Preview:</strong> Public website is currently{" "}
              <span className="uppercase text-[#f5df98]">
                {launch.status === "ceremony_ready" ? "Ceremony Ready" : "Locked"}
              </span>
              .
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-lg border border-[#d4af37]/60 bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white transition"
            >
              View Lock Screen
            </Link>
            <Link
              href="/admin/launch"
              className="inline-flex items-center gap-1 rounded-lg bg-[#d4af37] hover:bg-[#e5c14d] px-2.5 py-1 text-[11px] font-extrabold text-[#141416] transition"
            >
              <Crown className="h-3 w-3" />
              <span>Launch Control</span>
            </Link>
          </div>
        </div>
      )}

      {/* REAL WEBSITE BACKGROUND — Blurred & Strictly Locked behind the White & Gold Ceremony Overlay, then smoothly Unblurs Live! */}
      <div
        ref={backdropRef}
        aria-hidden={showOverlay ? true : undefined}
        className={
          showOverlay
            ? "fixed inset-0 h-screen w-screen overflow-hidden pointer-events-none select-none transition-[filter,transform] duration-[1500ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            : "min-h-screen"
        }
        style={
          showOverlay
            ? {
                filter: unblurring
                  ? "blur(0px) brightness(1) saturate(1)"
                  : "blur(13px) brightness(1.06) saturate(0.88)",
                transform: unblurring ? "scale(1)" : "scale(1.03)",
              }
            : undefined
        }
      >
        {children}
      </div>

      {/* WHITE & GOLD LAUNCH CEREMONY OVERLAY */}
      {showOverlay && (
        <LaunchCeremonyOverlay
          config={launch}
          isSuperAdmin={isSuperAdmin}
          rehearsalMode={isRehearsal}
          stageKey={stageParam}
          onPhaseChange={setCeremonyPhase}
          onUnlocked={handleUnlocked}
          onSyncConfig={handleSyncConfig}
        />
      )}
    </>
  );
}
