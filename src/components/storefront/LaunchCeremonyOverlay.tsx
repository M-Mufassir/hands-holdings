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
  tint: "gold" | "crimson";
}

const RIBBON_PALETTES = {
  "champagne-gold": {
    stripBg:
      "linear-gradient(180deg, #6b1f20 0%, #b41c1c 8%, #d4af37 16%, #fae8a5 38%, #d4af37 62%, #b41c1c 88%, #462022 100%)",
    edgeColor: "#fff8dc",
    pinStripe: "rgba(180, 28, 28, 0.72)",
    knotMain: "#d4af37",
    knotLight: "#fff1be",
    knotDark: "#7f5b10",
    accentSeal: "#b41c1c",
  },
  "royal-crimson-gold": {
    stripBg:
      "linear-gradient(180deg, #9f791d 0%, #f5df98 9%, #b41c1c 18%, #d91a1a 42%, #8f1d1e 72%, #f5df98 90%, #8c6814 100%)",
    edgeColor: "#fae8a5",
    pinStripe: "rgba(212, 175, 55, 0.9)",
    knotMain: "#b41c1c",
    knotLight: "#ef383e",
    knotDark: "#462022",
    accentSeal: "#d4af37",
  },
  "pearl-gold": {
    stripBg:
      "linear-gradient(180deg, #8f1d1e 0%, #d4af37 9%, #ffffff 22%, #fdf9f0 50%, #f7eed6 78%, #d4af37 91%, #462022 100%)",
    edgeColor: "#d4af37",
    pinStripe: "rgba(180, 28, 28, 0.55)",
    knotMain: "#f7ecd0",
    knotLight: "#ffffff",
    knotDark: "#b3871e",
    accentSeal: "#b41c1c",
  },
} as const;

const CUTOUT_LOGO_SRC = "/images/brand/hands-holding-icon.webp";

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
 * True 2.5D Extruded Transparent Cutout Emblem of the Hands Holding Hexagonal "HH" Mark.
 * Uses multi-layer Z-axis metallic gold + crimson bevel slices, masked specular glass sweep,
 * floating frosted glass aura ring, and subtle pointer parallax — zero flat square boxes.
 */
function HandsHoldingEmblem25D({
  size = "md",
  tilt = { rx: 0, ry: 0 },
}: {
  size?: "md" | "lg";
  tilt?: { rx: number; ry: number };
}) {
  const dimClass =
    size === "lg"
      ? "h-20 w-[72px] sm:h-24 sm:w-[86px]"
      : "h-16 w-[58px] sm:h-20 sm:w-[72px]";

  const maskStyles: React.CSSProperties = {
    WebkitMaskImage: `url(${CUTOUT_LOGO_SRC})`,
    maskImage: `url(${CUTOUT_LOGO_SRC})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Ambient Brand Crimson + Brushed Gold Aura Behind Floating Cutout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 h-28 w-28 sm:h-32 sm:w-32 rounded-full opacity-80 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, rgba(212,175,55,0.45) 0%, rgba(217,26,26,0.22) 52%, transparent 75%)",
        }}
      />

      {/* Frosted Circular Liquid-Glass Halo Ring (Frameless floating depth stage) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[54%] h-24 w-24 sm:h-28 sm:w-28 rounded-full border border-white/85 bg-white/35 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_12px_30px_-10px_rgba(180,28,28,0.24),0_0_0_1px_rgba(212,175,55,0.38)]"
      />

      {/* 2.5D Perspective Stage */}
      <div
        className="hh-emblem-25d-stage relative z-10 flex items-center justify-center pt-1 pb-2"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 220ms ease-out",
        }}
      >
        <div className={`hh-emblem-25d-body ${dimClass}`}>
          {/* Extrusion Layer 5 (Deep Carbon-Garnet Back Depth Slab) */}
          <img
            src={CUTOUT_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            style={{
              transform: "translateZ(-10px) translateY(3px)",
              filter:
                "brightness(0.14) sepia(1) saturate(4.5) hue-rotate(-18deg) drop-shadow(0 12px 16px rgba(13,13,14,0.35))",
              opacity: 0.78,
            }}
          />

          {/* Extrusion Layer 4 (Antique Brushed Gold Thickness Slice) */}
          <img
            src={CUTOUT_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            style={{
              transform: "translateZ(-7.5px) translateY(2px)",
              filter: "brightness(0.72) sepia(1) saturate(5.2) hue-rotate(8deg)",
              opacity: 0.9,
            }}
          />

          {/* Extrusion Layer 3 (Bright Champagne Gold Metallic Edge) */}
          <img
            src={CUTOUT_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            style={{
              transform: "translateZ(-4.5px) translateY(1px)",
              filter: "brightness(1.05) sepia(0.95) saturate(4.2) hue-rotate(12deg)",
              opacity: 0.95,
            }}
          />

          {/* Extrusion Layer 2 (Subtle Brand Crimson Rim Bevel) */}
          <img
            src={CUTOUT_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            style={{
              transform: "translateZ(-2px) translateY(0.5px)",
              filter: "brightness(0.65) sepia(0.6) saturate(5) hue-rotate(-20deg)",
              opacity: 0.85,
            }}
          />

          {/* Front True Cutout Brand Emblem (Original Crisp Crimson + Obsidian HH) */}
          <img
            src={CUTOUT_LOGO_SRC}
            alt="Hands Holding"
            className="relative h-full w-full object-contain"
            style={{
              transform: "translateZ(3px)",
              filter:
                "drop-shadow(0 1px 0.8px rgba(255,248,220,0.9)) drop-shadow(0 8px 16px rgba(13,13,14,0.22))",
            }}
          />

          {/* Specular Crystal Glass Sheen Masked Strictly to the Cutout HH Shape */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              ...maskStyles,
              transform: "translateZ(5px)",
            }}
          >
            <div className="hh-glass-specular-sweep absolute inset-y-0 -left-1/2 w-[55%]" />
          </div>
        </div>
      </div>

      {/* Breathing Floating Contact Shadow Under 2.5D Cutout */}
      <div
        aria-hidden="true"
        className="hh-emblem-25d-shadow mt-0.5 h-2.5 w-16 sm:w-20 rounded-full blur-[2px]"
      />

      {/* Crisp Brand Wordmark Lockup */}
      <div className="mt-2 flex flex-col items-center">
        <div className="font-display text-xs sm:text-[13px] font-extrabold tracking-[0.26em] text-[#0D0D0E] uppercase">
          Hands Holding
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="h-[1px] w-5 bg-gradient-to-r from-transparent to-[#B41C1C]" />
          <span className="text-[9px] sm:text-[9.5px] font-bold tracking-[0.18em] uppercase text-[#8F1D1E]">
            Your Safety Our Priority
          </span>
          <span className="h-[1px] w-5 bg-gradient-to-l from-transparent to-[#D4AF37]" />
        </div>
      </div>
    </div>
  );
}

/**
 * Custom 3D-shaded SVG Golden Ceremonial Scissors with independent animated blades
 * and crimson-ruby pivot jewel matching Hands Holding's brand theme.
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

      {/* Top Blade + Lower Ring */}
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

      {/* Bottom Blade + Upper Ring */}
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

      {/* Center Crimson-Gold Jewel Pivot */}
      <circle cx="56" cy="42" r="5" fill="#fff7d6" stroke="#8a6511" strokeWidth="1.6" />
      <circle cx="56" cy="42" r="2.2" fill="#d91a1a" />
    </svg>
  );
}

/**
 * Sculpted 2.5D Satin Bow Knot with frosted crimson-gold glass medallion center.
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
        className="h-24 w-36 sm:h-28 sm:w-44 drop-shadow-[0_14px_24px_rgba(33,34,36,0.34)]"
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

        {/* Center 2.5D Gold + Crimson Medallion */}
        <circle cx="90" cy="54" r="21" fill="#0d0d0e" fillOpacity="0.35" />
        <circle cx="90" cy="53" r="19" fill="url(#goldBorder)" />
        <circle cx="90" cy="53" r="15" fill={seal} stroke="#fff7d6" strokeWidth="1.4" />
        {/* Top glass specular crescent */}
        <path d="M79 47 C84 41, 96 41, 101 47" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>

      {/* Center Medallion Icon */}
      <div className="pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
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
  const [logoTilt, setLogoTilt] = useState({ rx: 0, ry: 0 });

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

  // Subtle 2.5D pointer parallax for the floating cutout HH emblem on desktop/tablet
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setLogoTilt({
      rx: Math.max(-10, Math.min(10, -ny * 8)),
      ry: Math.max(-12, Math.min(12, nx * 10)),
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setLogoTilt({ rx: 0, ry: 0 });
  }, []);

  useEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  useEffect(() => {
    setSoundOn(config.soundEnabled);
  }, [config.soundEnabled]);

  useEffect(() => {
    setCountdown(computeTimeLeft(config.launchDateISO));
    const id = window.setInterval(() => {
      setCountdown(computeTimeLeft(config.launchDateISO));
    }, 1000);
    return () => window.clearInterval(id);
  }, [config.launchDateISO]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Focused gold & crimson spark burst at the exact scissors cut point
  const spawnSnipSparks = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.62;
    const sparkColors = ["#fff8dc", "#f7df8b", "#d4af37", "#ffffff", "#d91a1a"];

    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 10;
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

  // Dual-side luxury foil confetti cannons (Gold + Pearl White + Hands Holding Crimson + Carbon)
  const spawnConfettiCannons = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const foilColors = [
      "#d4af37",
      "#f5df98",
      "#ffffff",
      "#d91a1a",
      "#b41c1c",
      "#fae8a8",
      "#212224",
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

  // 60fps HTML5 Canvas loop (ambient gold + subtle crimson motes & foil confetti)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (motesRef.current.length === 0) {
        motesRef.current = Array.from({ length: 34 }, (_, idx) => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 1.2 + Math.random() * 2.5,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          alpha: 0.22 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          tint: idx % 4 === 0 ? "crimson" : "gold",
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

          const twinkle = 0.6 + 0.4 * Math.sin(tickCount * 0.04 + m.phase);
          ctx.save();
          ctx.globalAlpha = m.alpha * twinkle;
          ctx.fillStyle = m.tint === "crimson" ? "#d91a1a" : "#d4af37";
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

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

  const runCeremonySequence = useCallback(
    (playAudio: boolean, persistUnlock: boolean) => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      setCutError("");

      if (playAudio && soundOn) {
        playGrandLaunchCeremonyAudio();
      }

      setSnapping(true);
      setPhase("cutting");

      if (persistUnlock && !rehearsalMode) {
        fetch("/api/launch/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stageKey }),
        }).catch(() => {});
      }

      timersRef.current.push(
        window.setTimeout(() => {
          spawnSnipSparks();
        }, 120)
      );

      timersRef.current.push(
        window.setTimeout(() => {
          spawnConfettiCannons();
        }, 420)
      );

      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("revealing");
        }, 1150)
      );

      timersRef.current.push(
        window.setTimeout(() => {
          spawnConfettiCannons();
        }, 1650)
      );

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

  // Live 3.5s sync poll for instant Chief Guest updates, cutting activation & global unlock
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
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`fixed inset-0 z-[9999] flex flex-col justify-between overflow-y-auto overflow-x-hidden transition-opacity duration-700 ${
        phase === "done" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* LAYER 1: Frosted Liquid-Glass Pearl-White, Champagne-Gold & Brand Crimson Curtains */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Left Frosted Glass Curtain */}
        <div
          className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#d4af37]/75 backdrop-blur-[10px] transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isRevealing ? "translateX(-106%)" : "translateX(0%)",
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.74) 0%, rgba(253,248,242,0.64) 48%, rgba(248,236,214,0.62) 82%, rgba(242,222,220,0.64) 100%)",
            boxShadow: "inset -20px 0 46px rgba(180, 28, 28, 0.08)",
          }}
        >
          {/* Vertical liquid-glass silk pleats */}
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.58) 0px, rgba(255,255,255,0.58) 26px, rgba(212,175,55,0.08) 52px, rgba(180,28,28,0.04) 76px, rgba(255,255,255,0.45) 96px)",
            }}
          />
          {/* Dual Crimson + Gold inner seam embroidery */}
          <div className="absolute inset-y-0 right-2 w-[1.5px] bg-gradient-to-b from-transparent via-[#b41c1c]/55 to-transparent" />
          <div className="absolute inset-y-0 right-3.5 w-[1px] bg-gradient-to-b from-transparent via-[#d4af37]/70 to-transparent" />
        </div>

        {/* Right Frosted Glass Curtain */}
        <div
          className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#d4af37]/75 backdrop-blur-[10px] transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isRevealing ? "translateX(106%)" : "translateX(0%)",
            background:
              "linear-gradient(225deg, rgba(255,255,255,0.74) 0%, rgba(253,248,242,0.64) 48%, rgba(248,236,214,0.62) 82%, rgba(242,222,220,0.64) 100%)",
            boxShadow: "inset 20px 0 46px rgba(180, 28, 28, 0.08)",
          }}
        >
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.58) 0px, rgba(255,255,255,0.58) 26px, rgba(212,175,55,0.08) 52px, rgba(180,28,28,0.04) 76px, rgba(255,255,255,0.45) 96px)",
            }}
          />
          <div className="absolute inset-y-0 left-2 w-[1.5px] bg-gradient-to-b from-transparent via-[#b41c1c]/55 to-transparent" />
          <div className="absolute inset-y-0 left-3.5 w-[1px] bg-gradient-to-b from-transparent via-[#d4af37]/70 to-transparent" />
        </div>

        {/* Brand-Matched Ambient Light Orbs (Hands Holding Crimson + Champagne Gold) */}
        <div
          className={`absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#d91a1a]/14 blur-[120px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
        />
        <div
          className={`absolute -right-24 -bottom-24 h-[440px] w-[440px] rounded-full bg-[#6b1f20]/16 blur-[130px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
        />
        <div
          className={`absolute left-1/2 top-1/3 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5df98]/32 blur-[125px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
        />
      </div>

      {/* LAYER 2: 60fps Gold & Brand Crimson Foil Confetti + Ambient Motes Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
        aria-hidden="true"
      />

      {/* LAYER 3: Frosted Glass Top Utility Controls */}
      <div className="relative z-30 flex items-center justify-between gap-2 px-4 sm:px-7 pt-4 sm:pt-5">
        <div className="flex items-center gap-2">
          {rehearsalMode && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37] bg-gradient-to-r from-[#0d0d0e]/90 via-[#462022]/90 to-[#0d0d0e]/90 px-3.5 py-1.5 text-[11px] font-bold text-[#faebb3] shadow-lg backdrop-blur-xl">
              <Crown className="h-3.5 w-3.5 text-[#f5df98]" />
              <span>Rehearsal Mode — Public Site Unchanged</span>
            </div>
          )}
          {isSuperAdmin && !rehearsalMode && (
            <Link
              href="/admin/launch"
              className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/70 hover:border-[#b41c1c] px-3 py-1.5 text-[11px] font-extrabold text-[#0d0d0e] hover:text-[#b41c1c] transition"
            >
              <Crown className="h-3.5 w-3.5 text-[#b41c1c]" />
              <span>Launch Control</span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {rehearsalMode && phase !== "idle" && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-[#d4af37] hover:border-[#b41c1c] px-3 py-1.5 text-[11px] font-extrabold text-[#0d0d0e] transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#b41c1c]" />
              <span>Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-white/80 hover:border-[#d4af37] px-3 py-1.5 text-[11px] font-extrabold text-[#0d0d0e] transition cursor-pointer"
            aria-label={soundOn ? "Mute ceremony sound effects" : "Enable ceremony sound effects"}
          >
            {soundOn ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#b41c1c]" />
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

      {/* LAYER 4: Liquid-Glass Centerpiece Invitation + 2.5D Cutout Emblem + Satin Ribbon Stage */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-3 sm:px-6 py-4">
        {isRevealing ? (
          /* POST-CUT LIQUID-GLASS CELEBRATION PLAQUE */
          <div className="hh-plaque-bloom hh-launch-glass-card relative w-full max-w-2xl overflow-hidden rounded-3xl px-6 py-8 sm:px-10 sm:py-10 text-center">
            {/* Top Crimson-Gold-Crimson Precision Glass Trim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#b41c1c] via-[#d4af37] to-[#b41c1c]"
            />
            <div className="hh-gold-foil-sheen pointer-events-none absolute inset-0 opacity-60" />

            <div className="relative z-10 flex flex-col items-center">
              <HandsHoldingEmblem25D size="lg" tilt={logoTilt} />

              <div className="hh-glass-pill mt-5 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/75 px-4 py-1 text-[10.5px] sm:text-xs font-mono font-extrabold uppercase tracking-[0.22em] text-[#8f1d1e]">
                <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>Officially Inaugurated</span>
                <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
              </div>

              <h2 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D0D0E]">
                Welcome to <span className="hh-brand-gold-text">Hands Holding</span>
              </h2>

              {config.chiefGuestName.trim() && (
                <div className="hh-glass-tile-25d mt-4 rounded-2xl px-5 py-3">
                  <div className="text-[10px] font-mono font-extrabold uppercase tracking-[0.2em] text-[#8f1d1e]">
                    Officially Launched By
                  </div>
                  <div className="mt-0.5 font-display text-base sm:text-lg font-extrabold text-[#0D0D0E]">
                    {config.chiefGuestName}
                  </div>
                  {config.chiefGuestTitle.trim() && (
                    <div className="text-xs font-bold text-[#9e7b1e]">
                      {config.chiefGuestTitle}
                    </div>
                  )}
                </div>
              )}

              <p className="mt-4 max-w-lg text-xs sm:text-sm leading-relaxed text-[#3a3c42]">
                {config.welcomeMessage}
              </p>

              <div className="mt-5 inline-flex items-center gap-2 text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#8f1d1e]">
                <span className="h-2 w-2 rounded-full bg-[#d91a1a] animate-ping" />
                <span>Unveiling Live Website...</span>
              </div>
            </div>
          </div>
        ) : (
          /* ROYAL FROSTED LIQUID-GLASS INVITATION CARD */
          <div
            className={`hh-launch-glass-card relative w-full max-w-2xl overflow-hidden rounded-3xl px-5 py-6 sm:px-9 sm:py-8 text-center transition-all duration-700 ${
              isCutting ? "scale-[0.97] opacity-85" : "scale-100 opacity-100"
            }`}
          >
            {/* Top Signature Obsidian -> Crimson -> Gold -> Crimson -> Obsidian Glass Accent Edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
              style={{
                background:
                  "linear-gradient(90deg, #0d0d0e 0%, #d91a1a 28%, #d4af37 52%, #b41c1c 76%, #0d0d0e 100%)",
              }}
            />

            {/* Inner Frosted Glass Hairline Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-white/75 shadow-[inset_0_0_0_1px_rgba(212,175,55,0.28)]"
            />

            {/* Architectural Crimson + Gold Corner Brackets */}
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-4 w-4 border-l-2 border-t-2 border-[#b41c1c]" />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-4 w-4 border-r-2 border-t-2 border-[#d4af37]" />
            <span aria-hidden="true" className="pointer-events-none absolute left-4 bottom-4 h-4 w-4 border-l-2 border-b-2 border-[#d4af37]" />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r-2 border-b-2 border-[#b41c1c]" />

            <div className="relative z-10 flex flex-col items-center">
              {/* True 2.5D Extruded Cutout Hands Holding Emblem */}
              <HandsHoldingEmblem25D size="md" tilt={logoTilt} />

              {/* Frosted Glass Event Badge Pill */}
              <div className="hh-glass-pill mt-4 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/70 px-3.5 py-1 text-[9.5px] sm:text-[10.5px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#0D0D0E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d91a1a] animate-pulse shrink-0" />
                <span>{config.eventBadge}</span>
                <Sparkles className="h-3 w-3 text-[#d4af37] shrink-0" />
              </div>

              {/* Sculpted Main Theme + Gold Heading */}
              <h1 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D0D0E] leading-tight">
                {config.invitationHeading.includes("Hands Holding") ? (
                  <>
                    <span className="hh-brand-gold-text">Hands Holding</span>
                    {config.invitationHeading.replace("Hands Holding", "")}
                  </>
                ) : (
                  config.invitationHeading
                )}
              </h1>

              {/* Subtitle */}
              <p className="mt-2 max-w-xl text-xs sm:text-[13.5px] leading-relaxed text-[#45474d]">
                {config.invitationSubheading}
              </p>

              {/* Liquid-Glass Date & Venue Chips */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-[#212224]">
                <span className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-white/85 px-3 py-1">
                  <Calendar className="h-3.5 w-3.5 text-[#b3871e]" />
                  <span>{config.launchDateLabel}</span>
                </span>
                <span className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-white/85 px-3 py-1">
                  <MapPin className="h-3.5 w-3.5 text-[#d91a1a]" />
                  <span>{config.venueLabel}</span>
                </span>
              </div>

              {/* DYNAMIC CHIEF GUEST GLASS HONOR PLAQUE (Hidden while blank; appears once entered by Super Admin!) */}
              {hasChiefGuest && (
                <div className="hh-glass-tile-25d relative mt-4 w-full max-w-lg overflow-hidden rounded-2xl px-4 py-3.5">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#b41c1c] via-[#d4af37] to-[#b41c1c]"
                  />
                  <div className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-extrabold uppercase tracking-[0.2em] text-[#8f1d1e]">
                    <Crown className="h-3.5 w-3.5 text-[#d4af37]" />
                    <span>Chief Guest of Honor</span>
                  </div>
                  {config.chiefGuestName.trim() && (
                    <div className="mt-1 font-display text-base sm:text-xl font-extrabold text-[#0D0D0E]">
                      {config.chiefGuestName}
                    </div>
                  )}
                  {config.chiefGuestTitle.trim() && (
                    <div className="text-[11px] sm:text-xs font-bold text-[#9e7b1e]">
                      {config.chiefGuestTitle}
                    </div>
                  )}
                  {config.chiefGuestDescription.trim() && (
                    <p className="mt-1.5 text-[11.5px] sm:text-xs leading-relaxed text-[#45474d]">
                      {config.chiefGuestDescription}
                    </p>
                  )}
                </div>
              )}

              {/* 2.5D Frosted Glass New Year 2027 Countdown Clock */}
              {countdown.arrived ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#d4af37] bg-gradient-to-r from-[#0d0d0e] via-[#462022] to-[#0d0d0e] px-4 py-2 text-[11px] sm:text-xs font-mono font-extrabold uppercase tracking-[0.16em] text-[#faebb3] shadow-lg">
                  <Sparkles className="h-3.5 w-3.5 text-[#f5df98]" />
                  <span>Grand Launch Day Has Arrived • Happy New Year 2027</span>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-md">
                  {countdownBlocks.map((b) => (
                    <div
                      key={b.label}
                      className="hh-glass-tile-25d relative overflow-hidden rounded-xl px-2 py-2 sm:py-2.5"
                    >
                      <div className="font-mono text-lg sm:text-2xl font-extrabold tracking-tight text-[#0D0D0E]">
                        {b.value}
                      </div>
                      <div className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#8f1d1e]">
                        {b.label}
                      </div>
                      <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#d91a1a] via-[#d4af37] to-[#0d0d0e]" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FULL-WIDTH REALISTIC 2.5D SATIN RIBBON (MIXED WITH MAIN THEME & GOLD) */}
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
                  boxShadow:
                    "0 14px 30px -8px rgba(33, 34, 36, 0.42), inset 0 1px 0 rgba(255,255,255,0.45)",
                }}
              >
                <div
                  className="absolute inset-x-0 top-1.5 h-[1.5px] opacity-85"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                <div
                  className="absolute inset-x-0 bottom-1.5 h-[1.5px] opacity-85"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                <div className="hh-gold-foil-sheen absolute inset-0 opacity-60" />
              </div>

              {/* Right Satin Ribbon Strip */}
              <div
                className={`relative h-10 sm:h-12 w-1/2 overflow-hidden ${
                  isCutting ? "hh-ribbon-sever-right" : "hh-ribbon-breathe"
                }`}
                style={{
                  background: palette.stripBg,
                  boxShadow:
                    "0 14px 30px -8px rgba(33, 34, 36, 0.42), inset 0 1px 0 rgba(255,255,255,0.45)",
                }}
              >
                <div
                  className="absolute inset-x-0 top-1.5 h-[1.5px] opacity-85"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                <div
                  className="absolute inset-x-0 bottom-1.5 h-[1.5px] opacity-85"
                  style={{
                    backgroundImage: `repeating-linear-gradient(90deg, ${palette.edgeColor} 0px, ${palette.edgeColor} 8px, transparent 8px, transparent 13px)`,
                  }}
                />
                <div className="hh-gold-foil-sheen absolute inset-0 opacity-60" />
              </div>

              {/* Center 2.5D Satin Bow Knot + Golden Ceremonial Shears */}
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
                  {effectiveCanCut && !isCutting && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute h-24 w-24 rounded-full bg-gradient-to-tr from-[#d91a1a]/35 via-[#f5df98]/65 to-[#d4af37]/50 blur-xl animate-pulse"
                    />
                  )}

                  <div
                    className={
                      isCutting
                        ? "hh-knot-release"
                        : "transition-transform duration-300 group-hover:scale-105"
                    }
                  >
                    <SatinBowKnot
                      main={palette.knotMain}
                      light={palette.knotLight}
                      dark={palette.knotDark}
                      seal={palette.accentSeal}
                      locked={!effectiveCanCut}
                    />
                  </div>

                  {effectiveCanCut && (
                    <div
                      className={`pointer-events-none absolute -right-14 sm:-right-20 top-1/2 -translate-y-1/2 ${
                        isCutting ? "hh-scissor-snip-move" : "hh-scissor-float"
                      }`}
                    >
                      <GoldenCeremonialScissors
                        snapping={snapping}
                        className="h-14 w-20 sm:h-16 sm:w-24 drop-shadow-[0_12px_20px_rgba(33,34,36,0.4)]"
                      />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Frosted Glass Action CTA / Status Area Below Ribbon */}
            <div className="mt-4 sm:mt-5 px-4 flex flex-col items-center gap-2 text-center">
              {cutError && (
                <div className="rounded-xl border border-red-300 bg-red-50/90 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-red-700">
                  {cutError}
                </div>
              )}

              {effectiveCanCut ? (
                <button
                  type="button"
                  disabled={isCutting}
                  onClick={handleStartLaunchClick}
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl border-2 border-[#d4af37] bg-gradient-to-r from-[#0d0d0e] via-[#6b1f20] to-[#0d0d0e] px-7 sm:px-9 py-3.5 sm:py-4 text-sm sm:text-base font-display font-extrabold tracking-wide text-[#faebb3] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_18px_42px_-10px_rgba(180,28,28,0.55),0_8px_24px_-8px_rgba(212,175,55,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:from-[#141416] hover:via-[#b41c1c] hover:to-[#141416] hover:shadow-[0_22px_52px_-10px_rgba(217,26,26,0.7),0_10px_28px_-6px_rgba(212,175,55,0.85)] disabled:opacity-70 cursor-pointer"
                >
                  <span className="hh-gold-foil-sheen pointer-events-none absolute inset-0" />
                  <Scissors className="relative h-5 w-5 text-[#f5df98] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                  <span className="relative">
                    {isCutting ? "Inaugurating Website..." : "Start Grand Launch"}
                  </span>
                  <Sparkles className="relative h-4 w-4 text-[#f5df98]" />
                </button>
              ) : effectiveStatus === "ceremony_ready" ? (
                <div className="hh-glass-pill inline-flex items-center gap-2.5 rounded-full border border-[#d4af37] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#0d0d0e]">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d91a1a] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#d91a1a]" />
                  </span>
                  <span>Grand Launch Ceremony in Progress — Preparing to Unveil</span>
                </div>
              ) : (
                <div className="hh-glass-pill inline-flex items-center gap-2.5 rounded-full border border-[#d4af37]/80 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#0d0d0e]">
                  <Lock className="h-4 w-4 text-[#b41c1c]" />
                  <span>Launching Soon — Awaiting Official Inauguration</span>
                </div>
              )}

              <p className="hh-glass-pill rounded-full border border-white/70 px-3.5 py-1 text-[11px] font-semibold text-[#3f4147]">
                {effectiveCanCut
                  ? "Tap “Start Grand Launch” or the golden bow to cut the ceremonial ribbon"
                  : "The website will unlock automatically as soon as the ceremonial ribbon is cut."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* LAYER 5: Subtle Frosted Glass Footer Watermark */}
      <div
        className={`relative z-20 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 pb-4 text-[10.5px] font-semibold text-[#3f4147] transition-opacity duration-500 ${
          isRevealing ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="hh-glass-pill inline-flex items-center gap-2 rounded-full border border-white/80 px-3.5 py-1 text-[#0d0d0e] font-bold">
          <ShieldCheck className="h-3.5 w-3.5 text-[#b41c1c]" />
          <span>Hands Holding — Negombo, Sri Lanka</span>
          <span className="text-[#d4af37]">•</span>
          <span className="text-[#8f1d1e]">Official Digital Launch 2027</span>
        </span>
      </div>
    </div>
  );
}
