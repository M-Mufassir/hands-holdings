"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Crown,
  Lock,
  MapPin,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PublicLaunchConfig } from "@/lib/types";
import { playGrandLaunchCeremonyAudio } from "@/lib/ceremony-audio";

type CeremonyPhase = "idle" | "cutting" | "revealing" | "done";

interface LaunchCeremonyOverlayProps {
  config: PublicLaunchConfig;
  isSuperAdmin: boolean;
  rehearsalMode?: boolean;
  stageKey?: string;
  onPhaseChange?: (phase: CeremonyPhase) => void;
  onUnlocked?: () => void;
  onSyncConfig?: (next: PublicLaunchConfig) => void;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  color: string;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  life: number;
  maxLife: number;
  shape: "foil" | "spark" | "ribbon";
}

interface AmbientMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

const RIBBON_PALETTES = {
  "champagne-gold": {
    stripBg:
      "linear-gradient(180deg, #9f791d 0%, #d4af37 14%, #f8e59d 36%, #d9b43b 58%, #b3871e 84%, #826011 100%)",
    edgeColor: "#fff8dc",
    knotMain: "#d4af37",
    knotLight: "#faebb3",
    knotDark: "#8c6814",
    accentSeal: "#b41c1c",
  },
  "royal-crimson-gold": {
    stripBg:
      "linear-gradient(180deg, #6e0e13 0%, #b41c1c 16%, #e1262c 38%, #b8191e 62%, #7f1217 86%, #520a0e 100%)",
    edgeColor: "#f3d883",
    knotMain: "#c91c22",
    knotLight: "#f46266",
    knotDark: "#6e0e13",
    accentSeal: "#d4af37",
  },
  "pearl-gold": {
    stripBg:
      "linear-gradient(180deg, #d8c79b 0%, #fffdf8 18%, #ffffff 42%, #f7eed6 68%, #d4af37 92%, #9e7b1e 100%)",
    edgeColor: "#d4af37",
    knotMain: "#f5e4b2",
    knotLight: "#ffffff",
    knotDark: "#b58d24",
    accentSeal: "#b41c1c",
  },
} as const;

function computeTimeLeft(iso: string) {
  const target = new Date(iso).getTime();
  if (!Number.isFinite(target)) {
    return { arrived: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { arrived: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { arrived: false, days, hours, minutes, seconds };
}

/**
 * Custom 3D-shaded SVG Golden Ceremonial Scissors with independent animated blades.
 */
function GoldenCeremonialScissors({
  snapping,
  className = "",
}: {
  snapping: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldBlade" x1="0" y1="0" x2="120" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="32%" stopColor="#e5be49" />
          <stop offset="68%" stopColor="#b98e1e" />
          <stop offset="100%" stopColor="#7a580c" />
        </linearGradient>
        <linearGradient id="goldHandle" x1="65" y1="10" x2="115" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fae7a5" />
          <stop offset="50%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#8b6511" />
        </linearGradient>
      </defs>

      {/* Top Blade + Lower Ring (pivots cleanly at 56, 42) */}
      <g
        style={{
          transformOrigin: "56px 42px",
          transform: snapping ? "rotate(-2deg)" : "rotate(-22deg)",
          transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <path
          d="M8 38 L66 36 L68 45 L14 44 C9 44 6 41 8 38 Z"
          fill="url(#goldBlade)"
          stroke="#75540c"
          strokeWidth="1.2"
        />
        <path
          d="M62 42 L84 56"
          stroke="url(#goldHandle)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="97"
          cy="62"
          rx="14"
          ry="10.5"
          stroke="url(#goldHandle)"
          strokeWidth="5.5"
          fill="rgba(255, 250, 232, 0.25)"
        />
      </g>

      {/* Bottom Blade + Upper Ring (pivots cleanly at 56, 42) */}
      <g
        style={{
          transformOrigin: "56px 42px",
          transform: snapping ? "rotate(2deg)" : "rotate(22deg)",
          transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <path
          d="M8 46 L66 48 L68 39 L14 40 C9 40 6 43 8 46 Z"
          fill="url(#goldBlade)"
          stroke="#75540c"
          strokeWidth="1.2"
        />
        <path
          d="M62 42 L84 28"
          stroke="url(#goldHandle)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="97"
          cy="22"
          rx="14"
          ry="10.5"
          stroke="url(#goldHandle)"
          strokeWidth="5.5"
          fill="rgba(255, 250, 232, 0.25)"
        />
      </g>

      {/* Center Jewel Pivot Rivet */}
      <circle cx="56" cy="42" r="4.5" fill="#fff7d6" stroke="#8a6511" strokeWidth="1.6" />
      <circle cx="56" cy="42" r="1.6" fill="#b41c1c" />
    </svg>
  );
}

/**
 * Sculpted 3D Satin Bow Knot with trailing ribbon streamers.
 */
function SatinBowKnot({
  main,
  light,
  dark,
  seal,
  locked,
}: {
  main: string;
  light: string;
  dark: string;
  seal: string;
  locked: boolean;
}) {
  return (
    <div className="relative flex items-center justify-center">
      <svg
        viewBox="0 0 180 120"
        className="h-24 w-36 sm:h-28 sm:w-44 drop-shadow-[0_12px_22px_rgba(120,86,12,0.35)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bowLoopL" x1="10" y1="15" x2="90" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={light} />
            <stop offset="48%" stopColor={main} />
            <stop offset="100%" stopColor={dark} />
          </linearGradient>
          <linearGradient id="bowLoopR" x1="170" y1="15" x2="90" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={light} />
            <stop offset="48%" stopColor={main} />
            <stop offset="100%" stopColor={dark} />
          </linearGradient>
          <linearGradient id="goldBorder" x1="0" y1="0" x2="180" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff7d6" />
            <stop offset="50%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8c6814" />
          </linearGradient>
        </defs>

        {/* Left & Right Swallowtail Hanging Tails */}
        <path
          d="M84 56 L50 112 L68 104 L76 116 L90 62 Z"
          fill="url(#bowLoopL)"
          stroke="url(#goldBorder)"
          strokeWidth="1.5"
        />
        <path
          d="M96 56 L130 112 L112 104 L104 116 L90 62 Z"
          fill="url(#bowLoopR)"
          stroke="url(#goldBorder)"
          strokeWidth="1.5"
        />

        {/* Back Pleated Silk Loops */}
        <path
          d="M86 52 C52 10, 12 22, 16 52 C20 80, 56 80, 86 58 Z"
          fill="url(#bowLoopL)"
          stroke="url(#goldBorder)"
          strokeWidth="1.8"
        />
        <path
          d="M94 52 C128 10, 168 22, 164 52 C160 80, 124 80, 94 58 Z"
          fill="url(#bowLoopR)"
          stroke="url(#goldBorder)"
          strokeWidth="1.8"
        />

        {/* Inner Silk Crease Shadows */}
        <path d="M84 54 C56 36, 36 44, 28 52" stroke={dark} strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M96 54 C124 36, 144 44, 152 52" stroke={dark} strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* Center Golden Medallion Knot */}
        <circle cx="90" cy="54" r="19" fill="url(#goldBorder)" />
        <circle cx="90" cy="54" r="15" fill={seal} stroke="#fff7d6" strokeWidth="1.4" />
      </svg>

      {/* Center Medallion Icon */}
      <div className="pointer-events-none absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
        {locked ? (
          <Lock className="h-4 w-4 text-[#fff7d6]" />
        ) : (
          <Sparkles className="h-4 w-4 text-[#fff7d6]" />
        )}
      </div>
    </div>
  );
}

export function LaunchCeremonyOverlay({
  config,
  isSuperAdmin,
  rehearsalMode = false,
  stageKey = "",
  onPhaseChange,
  onUnlocked,
  onSyncConfig,
}: LaunchCeremonyOverlayProps) {
  const [phase, setPhase] = useState<CeremonyPhase>("idle");
  const [soundOn, setSoundOn] = useState<boolean>(config.soundEnabled);
  const [snapping, setSnapping] = useState(false);
  const [cutError, setCutError] = useState("");
  const [countdown, setCountdown] = useState(() => computeTimeLeft(config.launchDateISO));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const motesRef = useRef<AmbientMote[]>([]);
  const timersRef = useRef<number[]>([]);
  const triggeredRef = useRef(false);

  const palette = RIBBON_PALETTES[config.ribbonTheme] || RIBBON_PALETTES["champagne-gold"];

  const effectiveCanCut = rehearsalMode ? true : config.canCutRibbon;
  const effectiveStatus = rehearsalMode ? "ceremony_ready" : config.status;
  const hasChiefGuest = Boolean(
    config.chiefGuestName.trim() || config.chiefGuestDescription.trim()
  );

  // Notify parent gate of phase changes (drives background unblur smoothly)
  useEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  // Sync audio default if updated by Super Admin
  useEffect(() => {
    setSoundOn(config.soundEnabled);
  }, [config.soundEnabled]);

  // Live 1-second New Year 2027 countdown timer
  useEffect(() => {
    setCountdown(computeTimeLeft(config.launchDateISO));
    const id = window.setInterval(() => {
      setCountdown(computeTimeLeft(config.launchDateISO));
    }, 1000);
    return () => window.clearInterval(id);
  }, [config.launchDateISO]);

  // Clear pending animation timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Spawn focused golden spark burst at the ribbon snip point
  const spawnSnipSparks = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.62;
    const sparkColors = ["#fff8dc", "#f7df8b", "#d4af37", "#ffffff", "#e5b832"];

    for (let i = 0; i < 55; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 9.5;
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 16,
        y: cy + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 2.5 + Math.random() * 4.5,
        aspect: 1,
        color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        tilt: Math.random() * Math.PI,
        vTilt: 0.15,
        life: 0,
        maxLife: 45 + Math.random() * 35,
        shape: "spark",
      });
    }
  }, []);

  // Spawn realistic dual-side metallic gold, pearl white & ruby foil confetti cannons
  const spawnConfettiCannons = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const foilColors = [
      "#d4af37",
      "#f5df98",
      "#fffdf5",
      "#c5961e",
      "#fae8a8",
      "#ffffff",
      "#b41c1c",
    ];

    const fireCannon = (originX: number, originY: number, dirX: number) => {
      for (let i = 0; i < 95; i++) {
        const spread = (Math.random() - 0.5) * 0.95;
        const speed = 7 + Math.random() * 14;
        const angle = (dirX > 0 ? -0.92 : -Math.PI + 0.92) + spread;
        particlesRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3,
          size: 7 + Math.random() * 8,
          aspect: 0.45 + Math.random() * 0.45,
          color: foilColors[Math.floor(Math.random() * foilColors.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 0.08 + Math.random() * 0.16,
          life: 0,
          maxLife: 150 + Math.random() * 110,
          shape: i % 5 === 0 ? "ribbon" : "foil",
        });
      }
    };

    fireCannon(w * 0.08, h * 0.78, 1);
    fireCannon(w * 0.92, h * 0.78, -1);

    // Top center celebratory shower
    for (let i = 0; i < 55; i++) {
      particlesRef.current.push({
        x: Math.random() * w,
        y: -15 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 2.5,
        vy: 1.8 + Math.random() * 3.8,
        size: 6 + Math.random() * 7,
        aspect: 0.5,
        color: foilColors[Math.floor(Math.random() * foilColors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 0.12,
        life: 0,
        maxLife: 170 + Math.random() * 90,
        shape: "foil",
      });
    }
  }, []);

  // 60fps HTML5 Canvas loop (gentle floating gold dust + high-impact foil confetti)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (motesRef.current.length === 0) {
        motesRef.current = Array.from({ length: 30 }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 1.2 + Math.random() * 2.4,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          alpha: 0.22 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
        }));
      }
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let tickCount = 0;

    const render = () => {
      tickCount += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Ambient gold stardust motes while locked / ready
      if (phase === "idle" || phase === "cutting") {
        for (const m of motesRef.current) {
          m.x += m.vx + Math.sin(tickCount * 0.015 + m.phase) * 0.15;
          m.y += m.vy;
          if (m.y < -10) {
            m.y = canvas.height + 10;
            m.x = Math.random() * canvas.width;
          }
          if (m.x < -10) m.x = canvas.width + 10;
          if (m.x > canvas.width + 10) m.x = -10;

          const twinkle = 0.65 + 0.35 * Math.sin(tickCount * 0.04 + m.phase);
          ctx.save();
          ctx.globalAlpha = m.alpha * twinkle;
          ctx.fillStyle = "#d4af37";
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Active confetti & gold spark particles
      const arr = particlesRef.current;
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        p.life += 1;
        if (p.life >= p.maxLife || p.y > canvas.height + 40) {
          arr.splice(i, 1);
          continue;
        }

        if (p.shape === "spark") {
          p.vx *= 0.94;
          p.vy = p.vy * 0.94 + 0.16;
        } else {
          p.vx *= 0.985;
          p.vy = Math.min(p.vy + 0.18, 6.2);
          p.x += Math.sin(p.life * 0.09 + p.tilt) * 0.85;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.tilt += p.vTilt;

        const fadeOut =
          p.life > p.maxLife * 0.72
            ? Math.max(0, 1 - (p.life - p.maxLife * 0.72) / (p.maxLife * 0.28))
            : 1;

        ctx.save();
        ctx.globalAlpha = fadeOut;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === "spark") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const scaleY = Math.cos(p.tilt);
          ctx.scale(1, Math.max(0.18, Math.abs(scaleY)));
          ctx.fillStyle = p.color;
          const w = p.shape === "ribbon" ? p.size * 1.8 : p.size;
          const h = p.shape === "ribbon" ? p.size * 0.35 : p.size * p.aspect;
          ctx.fillRect(-w / 2, -h / 2, w, h);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [phase]);

  // Execute the choreographed ribbon-cutting & unblur reveal sequence
  const runCeremonySequence = useCallback(
    (playAudio: boolean, persistUnlock: boolean) => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      setCutError("");

      // 1. Trigger realistic Web Audio sound effects inside the user gesture
      if (playAudio && soundOn) {
        playGrandLaunchCeremonyAudio();
      }

      // 2. Snap golden scissors closed immediately + start cutting state
      setSnapping(true);
      setPhase("cutting");

      // Persist unlock to Turso DB asynchronously (unless rehearsal mode or remote unlock)
      if (persistUnlock && !rehearsalMode) {
        fetch("/api/launch/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stageKey }),
        }).catch(() => {});
      }

      // 3. Gold spark burst at exact snip moment
      timersRef.current.push(
        window.setTimeout(() => {
          spawnSnipSparks();
        }, 120)
      );

      // 4. Dual confetti cannons erupt as ribbon strips curl outward
      timersRef.current.push(
        window.setTimeout(() => {
          spawnConfettiCannons();
        }, 420)
      );

      // 5. Part white & gold silk curtains + smoothly unblur real website behind
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("revealing");
        }, 1150)
      );

      // 6. Second celebratory gold confetti flutter during curtain opening
      timersRef.current.push(
        window.setTimeout(() => {
          spawnConfettiCannons();
        }, 1650)
      );

      // 7. Complete reveal -> hand control cleanly to live website
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("done");
          onUnlocked?.();
        }, 4100)
      );
    },
    [soundOn, rehearsalMode, stageKey, spawnSnipSparks, spawnConfettiCannons, onUnlocked]
  );

  const handleStartLaunchClick = async () => {
    if (!effectiveCanCut || phase !== "idle") return;
    runCeremonySequence(true, !rehearsalMode);
  };

  // Live 3.5s sync poll while overlay is open:
  // - Automatically reveals "Start Grand Launch" when Super Admin enables cutting!
  // - Automatically updates Chief Guest details live without page refresh!
  // - Automatically unlocks every guest's phone the moment the Chief Guest cuts the ribbon!
  useEffect(() => {
    if (rehearsalMode || phase !== "idle") return;

    const poll = async () => {
      try {
        const qs = stageKey ? `?stage=${encodeURIComponent(stageKey)}` : "";
        const res = await fetch(`/api/launch${qs}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { launch?: PublicLaunchConfig };
        if (!data.launch) return;
        onSyncConfig?.(data.launch);

        // If the Chief Guest just launched the website on the stage screen -> celebrate & unlock live!
        if (data.launch.status === "live") {
          runCeremonySequence(false, false);
        }
      } catch {
        // Ignore transient network drops
      }
    };

    const interval = window.setInterval(poll, 3500);
    return () => window.clearInterval(interval);
  }, [rehearsalMode, phase, stageKey, onSyncConfig, runCeremonySequence]);

  const countdownBlocks = useMemo(
    () => [
      { label: "Days", value: String(countdown.days).padStart(2, "0") },
      { label: "Hours", value: String(countdown.hours).padStart(2, "0") },
      { label: "Minutes", value: String(countdown.minutes).padStart(2, "0") },
      { label: "Seconds", value: String(countdown.seconds).padStart(2, "0") },
    ],
    [countdown]
  );

  const isCutting = phase === "cutting" || phase === "revealing" || phase === "done";
  const isRevealing = phase === "revealing" || phase === "done";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hands Holding Grand Launch Ceremony"
      className={`fixed inset-0 z-[9999] flex flex-col justify-between overflow-y-auto overflow-x-hidden transition-opacity duration-700 ${
        phase === "done" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* LAYER 1: Dual Translucent Pearl-White & Champagne-Gold Silk Curtains (Over Blurred Real Website!) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Left Silk Curtain */}
        <div
          className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#d4af37]/65 backdrop-blur-[4px] transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isRevealing ? "translateX(-106%)" : "translateX(0%)",
            background:
              "linear-gradient(125deg, rgba(255,255,255,0.84) 0%, rgba(253,249,239,0.78) 45%, rgba(246,234,202,0.76) 100%)",
            boxShadow: "inset -18px 0 42px rgba(180, 140, 32, 0.14)",
          }}
        >
          {/* Subtle vertical silk drape pleats */}
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0px, rgba(255,255,255,0.55) 28px, rgba(212,175,55,0.08) 54px, rgba(255,255,255,0.4) 84px)",
            }}
          />
          {/* Embroidered gold inner edge trim */}
          <div className="absolute inset-y-0 right-2 w-[1px] bg-gradient-to-b from-transparent via-[#d4af37]/65 to-transparent" />
        </div>

        {/* Right Silk Curtain */}
        <div
          className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#d4af37]/65 backdrop-blur-[4px] transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isRevealing ? "translateX(106%)" : "translateX(0%)",
            background:
              "linear-gradient(235deg, rgba(255,255,255,0.84) 0%, rgba(253,249,239,0.78) 45%, rgba(246,234,202,0.76) 100%)",
            boxShadow: "inset 18px 0 42px rgba(180, 140, 32, 0.14)",
          }}
        >
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0px, rgba(255,255,255,0.55) 28px, rgba(212,175,55,0.08) 54px, rgba(255,255,255,0.4) 84px)",
            }}
          />
          <div className="absolute inset-y-0 left-2 w-[1px] bg-gradient-to-b from-transparent via-[#d4af37]/65 to-transparent" />
        </div>

        {/* Soft Golden Ambient Spotlight Behind Center Crest */}
        <div
          className={`absolute left-1/2 top-1/3 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5df98]/35 blur-[120px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
        />
      </div>

      {/* LAYER 2: 60fps Gold Stardust & Metallic Foil Confetti Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
        aria-hidden="true"
      />

      {/* LAYER 3: Top Subtle Utility Bar (Rehearsal Notice + Sound Toggle + Discreet Super Admin Link) */}
      <div className="relative z-30 flex items-center justify-between gap-2 px-4 sm:px-7 pt-4 sm:pt-5">
        <div className="flex items-center gap-2">
          {rehearsalMode && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37] bg-[#141416] px-3.5 py-1.5 text-[11px] font-bold text-[#f8e59d] shadow-lg">
              <Crown className="h-3.5 w-3.5 text-[#f5df98]" />
              <span>Rehearsal Mode — Public Site Unchanged</span>
            </div>
          )}
          {isSuperAdmin && !rehearsalMode && (
            <Link
              href="/admin/launch"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/70 bg-white/90 hover:bg-[#141416] hover:text-[#f8e59d] px-3 py-1.5 text-[11px] font-extrabold text-[#141416] shadow-sm backdrop-blur-md transition"
            >
              <Crown className="h-3.5 w-3.5 text-[#c99c24]" />
              <span>Launch Control</span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {rehearsalMode && phase !== "idle" && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37] bg-white/95 hover:bg-[#fdf6e2] px-3 py-1.5 text-[11px] font-extrabold text-[#141416] shadow-sm cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#b3871e]" />
              <span>Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/65 bg-white/90 hover:bg-[#fffaf0] px-3 py-1.5 text-[11px] font-extrabold text-[#141416] shadow-sm backdrop-blur-md transition cursor-pointer"
            aria-label={soundOn ? "Mute ceremony sound effects" : "Enable ceremony sound effects"}
          >
            {soundOn ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#b3871e]" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-slate-500" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* LAYER 4: Center Royal White & Gold Invitation Card + Full-Width Satin Ribbon Stage */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-3 sm:px-6 py-4">
        {/* POST-CUT CELEBRATION PLAQUE (Appears smoothly as curtains part) */}
        {isRevealing ? (
          <div className="hh-plaque-bloom relative w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-[#d4af37] bg-white/95 px-6 py-8 sm:px-10 sm:py-10 text-center shadow-[0_28px_80px_-15px_rgba(158,123,30,0.45)] backdrop-blur-xl">
            <div className="hh-gold-foil-sheen pointer-events-none absolute inset-0" />
            <div className="relative z-10 flex flex-col items-center">
              <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl border-2 border-[#d4af37] bg-gradient-to-br from-[#fffdf7] to-[#f8ecc8] p-2.5 shadow-lg">
                <img
                  src="/images/brand/hands-holding-icon-light.webp"
                  alt="Hands Holding"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/70 bg-[#fffaf0] px-4 py-1 text-[10.5px] sm:text-xs font-mono font-extrabold uppercase tracking-[0.22em] text-[#9e7b1e]">
                <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>Officially Inaugurated</span>
                <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
              </div>

              <h2 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#141416]">
                Welcome to <span className="hh-gold-shimmer-text">Hands Holding</span>
              </h2>

              {config.chiefGuestName.trim() && (
                <div className="mt-3 rounded-xl border border-[#d4af37]/45 bg-[#fffcf4] px-4 py-2">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#9e7b1e]">
                    Officially Launched By
                  </div>
                  <div className="font-display text-base sm:text-lg font-extrabold text-[#141416]">
                    {config.chiefGuestName}
                  </div>
                  {config.chiefGuestTitle.trim() && (
                    <div className="text-xs font-semibold text-[#6b6d72]">
                      {config.chiefGuestTitle}
                    </div>
                  )}
                </div>
              )}

              <p className="mt-4 max-w-lg text-xs sm:text-sm leading-relaxed text-[#45474d]">
                {config.welcomeMessage}
              </p>

              <div className="mt-5 inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#9e7b1e]">
                <span className="h-2 w-2 rounded-full bg-[#d4af37] animate-ping" />
                <span>Unveiling Live Website...</span>
              </div>
            </div>
          </div>
        ) : (
          /* ROYAL WHITE & GOLD INVITATION CARD (Before Curtain Parting) */
          <div
            className={`relative w-full max-w-2xl overflow-hidden rounded-3xl border-[1.5px] border-[#d4af37] bg-white/93 px-5 py-6 sm:px-9 sm:py-8 text-center shadow-[0_24px_70px_-18px_rgba(130,96,17,0.34),0_2px_10px_rgba(0,0,0,0.06)] backdrop-blur-xl transition-all duration-700 ${
              isCutting ? "scale-[0.97] opacity-85" : "scale-100 opacity-100"
            }`}
          >
            {/* Inner Gold Filigree Double Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#d4af37]/40"
            />
            {/* Corner Royal Gold Brackets */}
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-4 w-4 border-l-2 border-t-2 border-[#d4af37]" />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-4 w-4 border-r-2 border-t-2 border-[#d4af37]" />
            <span aria-hidden="true" className="pointer-events-none absolute left-4 bottom-4 h-4 w-4 border-l-2 border-b-2 border-[#d4af37]" />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r-2 border-b-2 border-[#d4af37]" />

            <div className="relative z-10 flex flex-col items-center">
              {/* Hands Holding Gold-Crowned Medallion Crest */}
              <div className="relative flex items-center justify-center">
                <div className="absolute -inset-2 rounded-full bg-[#f5df98]/45 blur-xl" />
                <div className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border-2 border-[#d4af37] bg-gradient-to-br from-white via-[#fffdf7] to-[#f9edd0] p-2 shadow-md">
                  <img
                    src="/images/brand/hands-holding-icon-light.webp"
                    alt="Hands Holding"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              {/* Event Badge Pill */}
              <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/65 bg-gradient-to-r from-[#fffdf7] via-[#fdf3d7] to-[#fffdf7] px-3.5 py-1 text-[9.5px] sm:text-[10.5px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#8f6b14] shadow-2xs">
                <Sparkles className="h-3 w-3 text-[#d4af37] shrink-0" />
                <span>{config.eventBadge}</span>
                <Sparkles className="h-3 w-3 text-[#d4af37] shrink-0" />
              </div>

              {/* Main Ceremonial Title */}
              <h1 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#141416] leading-tight">
                {config.invitationHeading}
              </h1>

              {/* Subtitle */}
              <p className="mt-2 max-w-xl text-xs sm:text-[13.5px] leading-relaxed text-[#52545a]">
                {config.invitationSubheading}
              </p>

              {/* Event Date & Venue Meta Strip */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#3f4147]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#fffcf4] px-3 py-1">
                  <Calendar className="h-3.5 w-3.5 text-[#b3871e]" />
                  <span>{config.launchDateLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#141416]/12 bg-white px-3 py-1">
                  <MapPin className="h-3.5 w-3.5 text-[#b41c1c]" />
                  <span>{config.venueLabel}</span>
                </span>
              </div>

              {/* DYNAMIC CHIEF GUEST HONOR PLAQUE (Only renders once Super Admin enters Chief Guest info!) */}
              {hasChiefGuest && (
                <div className="mt-4 w-full max-w-lg rounded-2xl border border-[#d4af37]/65 bg-gradient-to-br from-[#fffdf8] via-[#fdf5df] to-[#fffdf8] px-4 py-3.5 shadow-inner">
                  <div className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-extrabold uppercase tracking-[0.2em] text-[#9e7b1e]">
                    <Crown className="h-3.5 w-3.5 text-[#d4af37]" />
                    <span>Chief Guest of Honor</span>
                  </div>
                  {config.chiefGuestName.trim() && (
                    <div className="mt-1 font-display text-base sm:text-xl font-extrabold text-[#141416]">
                      {config.chiefGuestName}
                    </div>
                  )}
                  {config.chiefGuestTitle.trim() && (
                    <div className="text-[11px] sm:text-xs font-bold text-[#9e7b1e]">
                      {config.chiefGuestTitle}
                    </div>
                  )}
                  {config.chiefGuestDescription.trim() && (
                    <p className="mt-1.5 text-[11.5px] sm:text-xs leading-relaxed text-[#4f5157]">
                      {config.chiefGuestDescription}
                    </p>
                  )}
                </div>
              )}

              {/* Live New Year 2027 Countdown Clock */}
              {countdown.arrived ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#d4af37] bg-gradient-to-r from-[#141416] via-[#2a2212] to-[#141416] px-4 py-2 text-[11px] sm:text-xs font-mono font-extrabold uppercase tracking-[0.16em] text-[#f8e59d] shadow-md">
                  <Sparkles className="h-3.5 w-3.5 text-[#f5df98]" />
                  <span>Grand Launch Day Has Arrived • Happy New Year 2027</span>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-md">
                  {countdownBlocks.map((b) => (
                    <div
                      key={b.label}
                      className="relative overflow-hidden rounded-xl border border-[#d4af37]/55 bg-white px-2 py-2 sm:py-2.5 shadow-xs"
                    >
                      <div className="font-mono text-lg sm:text-2xl font-extrabold tracking-tight text-[#141416]">
                        {b.value}
                      </div>
                      <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-[#9e7b1e]">
                        {b.label}
                      </div>
                      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#d4af37]/20 via-[#d4af37] to-[#d4af37]/20" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FULL-WIDTH REALISTIC 3D SATIN RIBBON & GOLDEN SCISSORS STAGE */}
        {!isRevealing && (
          <div className="relative mt-6 sm:mt-8 w-screen -mx-3 sm:-mx-6 flex flex-col items-center">
            <div className="relative flex w-full items-center justify-center py-4 sm:py-5">
              {/* Left Satin Ribbon Strip */}
              <div
                className={`relative h-10 sm:h-12 w-1/2 overflow-hidden ${
                  isCutting ? "hh-ribbon-sever-left" : "hh-ribbon-breathe"
                }`}
                style={{
                  background: palette.stripBg,
                  boxShadow: "0 12px 28px -8px rgba(92, 68, 12, 0.45)",
                }}
              >
                {/* Stitched Golden Selvedge Trim Top & Bottom */}
                <div
                  className="absolute inset-x-0 top-1.5 h-[1.5px] opacity-80"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                <div
                  className="absolute inset-x-0 bottom-1.5 h-[1.5px] opacity-80"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                {/* Moving satin light shimmer */}
                <div className="hh-gold-foil-sheen absolute inset-0 opacity-65" />
              </div>

              {/* Right Satin Ribbon Strip */}
              <div
                className={`relative h-10 sm:h-12 w-1/2 overflow-hidden ${
                  isCutting ? "hh-ribbon-sever-right" : "hh-ribbon-breathe"
                }`}
                style={{
                  background: palette.stripBg,
                  boxShadow: "0 12px 28px -8px rgba(92, 68, 12, 0.45)",
                }}
              >
                <div
                  className="absolute inset-x-0 top-1.5 h-[1.5px] opacity-80"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                <div
                  className="absolute inset-x-0 bottom-1.5 h-[1.5px] opacity-80"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                <div className="hh-gold-foil-sheen absolute inset-0 opacity-65" />
              </div>

              {/* Center 3D Satin Bow Knot + Interactive Golden Scissors */}
              <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                <button
                  type="button"
                  disabled={!effectiveCanCut || isCutting}
                  onClick={handleStartLaunchClick}
                  aria-label={
                    effectiveCanCut
                      ? "Cut ceremonial ribbon to launch Hands Holding"
                      : "Ceremonial ribbon sealed awaiting launch"
                  }
                  className={`relative flex items-center justify-center focus:outline-none ${
                    effectiveCanCut && !isCutting
                      ? "cursor-pointer group"
                      : "cursor-default"
                  }`}
                >
                  {/* Warm Gold Halo Pulse when Cutting is Enabled */}
                  {effectiveCanCut && !isCutting && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute h-24 w-24 rounded-full bg-[#f5df98]/60 blur-xl animate-pulse"
                    />
                  )}

                  <div className={isCutting ? "hh-knot-release" : "transition-transform duration-300 group-hover:scale-105"}>
                    <SatinBowKnot
                      main={palette.knotMain}
                      light={palette.knotLight}
                      dark={palette.knotDark}
                      seal={palette.accentSeal}
                      locked={!effectiveCanCut}
                    />
                  </div>

                  {/* Gleaming Metallic Gold Scissors (Visible when Cutting is Enabled!) */}
                  {effectiveCanCut && (
                    <div
                      className={`pointer-events-none absolute -right-14 sm:-right-20 top-1/2 -translate-y-1/2 ${
                        isCutting ? "hh-scissor-snip-move" : "hh-scissor-float"
                      }`}
                    >
                      <GoldenCeremonialScissors
                        snapping={snapping}
                        className="h-14 w-20 sm:h-16 sm:w-24 drop-shadow-[0_10px_18px_rgba(120,86,12,0.45)]"
                      />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Action CTA / Status Area Below the Ribbon */}
            <div className="mt-4 sm:mt-5 px-4 flex flex-col items-center gap-2 text-center">
              {cutError && (
                <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                  {cutError}
                </div>
              )}

              {effectiveCanCut ? (
                <button
                  type="button"
                  disabled={isCutting}
                  onClick={handleStartLaunchClick}
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl border-2 border-[#d4af37] bg-gradient-to-r from-[#141416] via-[#2b2110] to-[#141416] px-7 sm:px-9 py-3.5 sm:py-4 text-sm sm:text-base font-display font-extrabold tracking-wide text-[#faebb3] shadow-[0_16px_40px_-10px_rgba(158,123,30,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_50px_-10px_rgba(212,175,55,0.8)] disabled:opacity-70 cursor-pointer"
                >
                  <span className="hh-gold-foil-sheen pointer-events-none absolute inset-0" />
                  <Scissors className="relative h-5 w-5 text-[#f5df98] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                  <span className="relative">
                    {isCutting ? "Inaugurating Website..." : "Start Grand Launch"}
                  </span>
                  <Sparkles className="relative h-4 w-4 text-[#f5df98]" />
                </button>
              ) : effectiveStatus === "ceremony_ready" ? (
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d4af37] bg-white/95 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#141416] shadow-md">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d4af37] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#d4af37]" />
                  </span>
                  <span>Grand Launch Ceremony in Progress — Preparing to Unveil</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d4af37]/75 bg-white/95 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#141416] shadow-md">
                  <Lock className="h-4 w-4 text-[#b3871e]" />
                  <span>Launching Soon — Awaiting Official Inauguration</span>
                </div>
              )}

              <p className="text-[11px] font-medium text-[#52545a]">
                {effectiveCanCut
                  ? "Tap “Start Grand Launch” or the golden bow to cut the ceremonial ribbon"
                  : "The website will unlock automatically as soon as the ceremonial ribbon is cut."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* LAYER 5: Subtle Royal Footer Watermark */}
      <div
        className={`relative z-20 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 pb-4 text-[10.5px] font-semibold text-[#6b6d72] transition-opacity duration-500 ${
          isRevealing ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="inline-flex items-center gap-1.5 text-[#141416] font-bold">
          <ShieldCheck className="h-3.5 w-3.5 text-[#b3871e]" />
          <span>Hands Holding — Negombo, Sri Lanka</span>
        </span>
        <span className="hidden sm:inline text-[#d4af37]">•</span>
        <span>Official Digital Launch 2027</span>
      </div>
    </div>
  );
}
