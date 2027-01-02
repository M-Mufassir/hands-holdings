"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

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
  tint: "gold" | "crimson" | "pearl";
}

const RIBBON_PALETTES = {
  "champagne-gold": {
    stripBg:
      "linear-gradient(180deg, #5c1418 0%, #b41c1c 8%, #d4af37 16%, #fae8a5 38%, #d4af37 62%, #b41c1c 88%, #3c0e12 100%)",
    edgeColor: "#fff8dc",
    knotMain: "#d4af37",
    knotLight: "#fff1be",
    knotDark: "#7f5b10",
    accentSeal: "#b41c1c",
  },
  "royal-crimson-gold": {
    stripBg:
      "linear-gradient(180deg, #9f791d 0%, #f5df98 9%, #b41c1c 18%, #d91a1a 42%, #8f1d1e 72%, #f5df98 90%, #8c6814 100%)",
    edgeColor: "#fae8a5",
    knotMain: "#b41c1c",
    knotLight: "#ef383e",
    knotDark: "#462022",
    accentSeal: "#d4af37",
  },
  "pearl-gold": {
    stripBg:
      "linear-gradient(180deg, #8f1d1e 0%, #d4af37 9%, #ffffff 22%, #fdf9f0 50%, #f7eed6 78%, #d4af37 91%, #462022 100%)",
    edgeColor: "#d4af37",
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
 * Perfectly Centered 2.5D Extruded Transparent Cutout Emblem of the Hands Holding "HH" Mark.
 * Sits dead-center inside a dedicated circular dual-orbit crimson-gold crystal medallion
 * with zero text overlap, true Z-depth extrusion slices, and masked specular glass sweep.
 */
function HandsHoldingEmblem25D({
  size = "md",
  tilt = { rx: 0, ry: 0 },
  darkBackdrop = true,
}: {
  size?: "md" | "lg";
  tilt?: { rx: number; ry: number };
  darkBackdrop?: boolean;
}) {
  const ringDim =
    size === "lg"
      ? "h-28 w-28 sm:h-32 sm:w-32"
      : "h-[96px] w-[96px] sm:h-[112px] sm:w-[112px]";
  const logoDim =
    size === "lg"
      ? "h-[66px] w-[58px] sm:h-[76px] sm:w-[68px]"
      : "h-[56px] w-[50px] sm:h-[66px] sm:w-[58px]";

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
    <div className="flex flex-col items-center select-none">
      {/* Dedicated Strictly Centered Emblem Medallion Container (No text inside!) */}
      <div className={`relative flex items-center justify-center ${ringDim}`}>
        {/* Ambient Radiant Crimson + Gold Aura Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-full opacity-90 blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(245,223,152,0.55) 0%, rgba(217,26,26,0.38) 48%, transparent 74%)",
          }}
        />

        {/* Outer Rotating Metallic Gold & Crimson Conic Orbit Ring */}
        <div
          aria-hidden="true"
          className="hh-orbit-ring-slow pointer-events-none absolute inset-0 rounded-full p-[2px]"
          style={{
            background:
              "conic-gradient(from 0deg, #d4af37, #fff4c4, #d91a1a, #6b1f20, #d4af37, #ffffff, #d91a1a, #d4af37)",
          }}
        >
          <div className="h-full w-full rounded-full bg-[#140c0d]/85" />
        </div>

        {/* Inner Counter-Rotating Precision Dashed Gold Filigree Ring */}
        <div
          aria-hidden="true"
          className="hh-orbit-ring-reverse pointer-events-none absolute inset-[5px] rounded-full border border-dashed border-[#f5df98]/60"
        />

        {/* Pure Luminous Frosted Crystal Pedestal Disc (High Contrast for Crimson + Black HH!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8px] rounded-full border border-white/90"
          style={{
            background:
              "radial-gradient(circle at 32% 24%, #ffffff 0%, #fffdf8 58%, #f8ebd2 100%)",
            boxShadow:
              "inset 0 2px 6px rgba(255,255,255,1), inset 0 -8px 16px rgba(180,28,28,0.14), 0 10px 26px rgba(0,0,0,0.35)",
          }}
        />

        {/* 2.5D Perspective Stage Dead-Centered Inside the Crystal Disc */}
        <div
          className="hh-emblem-25d-stage relative z-10 flex items-center justify-center"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: "transform 220ms ease-out",
          }}
        >
          <div className={`hh-emblem-25d-body ${logoDim}`}>
            {/* Extrusion Slice 5 (Deep Carbon-Garnet Back Depth Slab) */}
            <OptimizedImage
              src={CUTOUT_LOGO_SRC}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              style={{
                transform: "translateZ(-9px) translateY(2.5px)",
                filter:
                  "brightness(0.14) sepia(1) saturate(4.5) hue-rotate(-18deg) drop-shadow(0 8px 12px rgba(13,13,14,0.35))",
                opacity: 0.78,
              }}
            />

            {/* Extrusion Slice 4 (Antique Brushed Gold Thickness) */}
            <OptimizedImage
              src={CUTOUT_LOGO_SRC}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              style={{
                transform: "translateZ(-6.5px) translateY(1.8px)",
                filter: "brightness(0.74) sepia(1) saturate(5.2) hue-rotate(8deg)",
                opacity: 0.92,
              }}
            />

            {/* Extrusion Slice 3 (Champagne Gold Rim) */}
            <OptimizedImage
              src={CUTOUT_LOGO_SRC}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              style={{
                transform: "translateZ(-4px) translateY(1px)",
                filter: "brightness(1.06) sepia(0.95) saturate(4.2) hue-rotate(12deg)",
                opacity: 0.95,
              }}
            />

            {/* Extrusion Slice 2 (Crimson Inner Bevel) */}
            <OptimizedImage
              src={CUTOUT_LOGO_SRC}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              style={{
                transform: "translateZ(-2px) translateY(0.5px)",
                filter: "brightness(0.62) sepia(0.65) saturate(5.5) hue-rotate(-22deg)",
                opacity: 0.85,
              }}
            />

            {/* Front Crisp Cutout Brand Mark */}
            <OptimizedImage
              src={CUTOUT_LOGO_SRC}
              alt="Hands Holding"
              className="relative h-full w-full object-contain"
              style={{
                transform: "translateZ(3px)",
                filter:
                  "drop-shadow(0 1px 0.8px rgba(255,248,220,0.9)) drop-shadow(0 6px 12px rgba(13,13,14,0.22))",
              }}
            />

            {/* Masked Crystal Specular Glint Strictly Inside Cutout HH */}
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
      </div>

      {/* Cleanly Separated Brand Wordmark Lockup Below the Ring (Zero Overlap!) */}
      <div className="mt-3 flex flex-col items-center">
        <div
          className={`font-display text-xs sm:text-sm font-extrabold tracking-[0.28em] uppercase ${
            darkBackdrop ? "text-white" : "text-[#0D0D0E]"
          }`}
        >
          Hands Holding
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="h-[1px] w-7 bg-gradient-to-r from-transparent via-[#d91a1a] to-[#f5df98]" />
          <span
            className={`text-[9px] sm:text-[10px] font-bold tracking-[0.2em] uppercase ${
              darkBackdrop ? "text-[#f8e59d]" : "text-[#8F1D1E]"
            }`}
          >
            Your Safety Our Priority
          </span>
          <span className="h-[1px] w-7 bg-gradient-to-l from-transparent via-[#d91a1a] to-[#f5df98]" />
        </div>
      </div>
    </div>
  );
}

/**
 * Custom 3D-shaded SVG Golden Ceremonial Scissors with crimson-ruby pivot jewel.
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

      <circle cx="56" cy="42" r="5" fill="#fff7d6" stroke="#8a6511" strokeWidth="1.6" />
      <circle cx="56" cy="42" r="2.2" fill="#d91a1a" />
    </svg>
  );
}

/**
 * Sculpted 2.5D Satin Bow Knot with crimson-gold glass medallion center.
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
        className="h-24 w-36 sm:h-28 sm:w-44 drop-shadow-[0_14px_26px_rgba(33,34,36,0.42)]"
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

        <path d="M84 54 C56 36, 36 44, 28 52" stroke={dark} strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M96 54 C124 36, 144 44, 152 52" stroke={dark} strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        <circle cx="90" cy="54" r="21" fill="#0d0d0e" fillOpacity="0.38" />
        <circle cx="90" cy="53" r="19" fill="url(#goldBorder)" />
        <circle cx="90" cy="53" r="15" fill={seal} stroke="#fff7d6" strokeWidth="1.4" />
        <path d="M79 47 C84 41, 96 41, 101 47" stroke="rgba(255,255,255,0.68)" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>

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

  const spawnSnipSparks = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.65;
    const sparkColors = ["#fff8dc", "#f7df8b", "#d4af37", "#ffffff", "#d91a1a", "#f59e0b"];

    for (let i = 0; i < 65; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 10.5;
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
      "#f59e0b",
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (motesRef.current.length === 0) {
        motesRef.current = Array.from({ length: 40 }, (_, idx) => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 1.4 + Math.random() * 2.8,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.18 - Math.random() * 0.36,
          alpha: 0.28 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          tint: idx % 3 === 0 ? "crimson" : idx % 5 === 0 ? "pearl" : "gold",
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
          m.x += m.vx + Math.sin(tickCount * 0.015 + m.phase) * 0.18;
          m.y += m.vy;
          if (m.y < -10) {
            m.y = canvas.height + 10;
            m.x = Math.random() * canvas.width;
          }
          if (m.x < -10) m.x = canvas.width + 10;
          if (m.x > canvas.width + 10) m.x = -10;

          const twinkle = 0.55 + 0.45 * Math.sin(tickCount * 0.045 + m.phase);
          ctx.save();
          ctx.globalAlpha = m.alpha * twinkle;
          ctx.fillStyle =
            m.tint === "crimson"
              ? "#d91a1a"
              : m.tint === "pearl"
                ? "#ffffff"
                : "#d4af37";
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
      {
        label: "Days",
        value: String(countdown.days).padStart(2, "0"),
        bar: "from-[#d91a1a] via-[#b41c1c] to-[#d4af37]",
        labelCls: "text-[#b41c1c]",
        dark: false,
      },
      {
        label: "Hours",
        value: String(countdown.hours).padStart(2, "0"),
        bar: "from-[#b41c1c] via-[#d4af37] to-[#f59e0b]",
        labelCls: "text-[#8f1d1e]",
        dark: false,
      },
      {
        label: "Minutes",
        value: String(countdown.minutes).padStart(2, "0"),
        bar: "from-[#d4af37] via-[#f5df98] to-[#b41c1c]",
        labelCls: "text-[#9e7b1e]",
        dark: false,
      },
      {
        label: "Seconds",
        value: String(countdown.seconds).padStart(2, "0"),
        bar: "from-[#d91a1a] via-[#f5df98] to-[#d91a1a]",
        labelCls: "text-[#f8e59d]",
        dark: true,
      },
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
      {/* LAYER 1: Vibrant Multi-Tone Frosted Glass Curtains + Animated Theme Aurora (Over Blurred Real Website!) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Left Colour-Infused Frosted Glass Curtain */}
        <div
          className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#d4af37]/85 backdrop-blur-[10px] transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isRevealing ? "translateX(-106%)" : "translateX(0%)",
            background:
              "linear-gradient(135deg, rgba(143,29,30,0.38) 0%, rgba(217,26,26,0.18) 22%, rgba(255,250,240,0.72) 52%, rgba(248,228,176,0.62) 78%, rgba(33,34,36,0.32) 100%)",
            boxShadow: "inset -24px 0 60px rgba(180, 28, 28, 0.14)",
          }}
        >
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.52) 0px, rgba(255,255,255,0.52) 24px, rgba(212,175,55,0.12) 48px, rgba(217,26,26,0.06) 72px, rgba(255,255,255,0.38) 96px)",
            }}
          />
          <div className="absolute inset-y-0 right-2 w-[2px] bg-gradient-to-b from-[#d91a1a]/60 via-[#f5df98] to-[#d91a1a]/60" />
          <div className="absolute inset-y-0 right-4 w-[1px] bg-gradient-to-b from-transparent via-[#b41c1c]/65 to-transparent" />
        </div>

        {/* Right Colour-Infused Frosted Glass Curtain */}
        <div
          className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#d4af37]/85 backdrop-blur-[10px] transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isRevealing ? "translateX(106%)" : "translateX(0%)",
            background:
              "linear-gradient(225deg, rgba(212,175,55,0.34) 0%, rgba(245,158,11,0.16) 24%, rgba(255,250,240,0.72) 52%, rgba(244,212,212,0.58) 78%, rgba(70,32,34,0.36) 100%)",
            boxShadow: "inset 24px 0 60px rgba(212, 175, 55, 0.16)",
          }}
        >
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.52) 0px, rgba(255,255,255,0.52) 24px, rgba(212,175,55,0.12) 48px, rgba(217,26,26,0.06) 72px, rgba(255,255,255,0.38) 96px)",
            }}
          />
          <div className="absolute inset-y-0 left-2 w-[2px] bg-gradient-to-b from-[#d91a1a]/60 via-[#f5df98] to-[#d91a1a]/60" />
          <div className="absolute inset-y-0 left-4 w-[1px] bg-gradient-to-b from-transparent via-[#b41c1c]/65 to-transparent" />
        </div>

        {/* Vibrant Drifting Brand-Theme Aurora Orbs (Crimson + Amber Gold + Deep Garnet) */}
        <div
          className={`hh-aurora-drift absolute -left-24 -top-24 h-[480px] w-[480px] rounded-full bg-[#d91a1a]/28 blur-[120px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
        />
        <div
          className={`hh-aurora-drift absolute -right-24 -top-16 h-[460px] w-[460px] rounded-full bg-[#f59e0b]/28 blur-[120px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
          style={{ animationDelay: "2.2s" }}
        />
        <div
          className={`hh-aurora-drift absolute -left-16 -bottom-24 h-[440px] w-[440px] rounded-full bg-[#d4af37]/30 blur-[125px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
          style={{ animationDelay: "4.1s" }}
        />
        <div
          className={`hh-aurora-drift absolute -right-20 -bottom-24 h-[480px] w-[480px] rounded-full bg-[#6b1f20]/34 blur-[130px] transition-opacity duration-1000 ${
            isRevealing ? "opacity-0" : "opacity-100"
          }`}
          style={{ animationDelay: "1.4s" }}
        />
      </div>

      {/* LAYER 2: 60fps Gold, Pearl & Crimson Foil Confetti Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
        aria-hidden="true"
      />

      {/* LAYER 3: Sleek Frosted Glass Top Controls */}
      <div className="relative z-30 flex items-center justify-between gap-2 px-4 sm:px-7 pt-3.5 sm:pt-5">
        <div className="flex items-center gap-2">
          {rehearsalMode && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37] bg-gradient-to-r from-[#0d0d0e]/92 via-[#6b1f20]/92 to-[#0d0d0e]/92 px-3.5 py-1.5 text-[11px] font-bold text-[#faebb3] shadow-lg backdrop-blur-xl">
              <Crown className="h-3.5 w-3.5 text-[#f5df98]" />
              <span>Rehearsal Mode — Public Site Unchanged</span>
            </div>
          )}
          {isSuperAdmin && !rehearsalMode && (
            <Link
              href="/admin/launch"
              className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/80 hover:bg-[#0d0d0e] hover:text-[#faebb3] px-3.5 py-1.5 text-[11px] font-extrabold text-[#0d0d0e] transition"
            >
              <Crown className="h-3.5 w-3.5 text-[#d91a1a]" />
              <span>Launch Control</span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {rehearsalMode && phase !== "idle" && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-[#d4af37] hover:border-[#d91a1a] px-3 py-1.5 text-[11px] font-extrabold text-[#0d0d0e] transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#d91a1a]" />
              <span>Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className="hh-glass-pill inline-flex items-center gap-1.5 rounded-full border border-white/85 hover:border-[#d4af37] px-3.5 py-1.5 text-[11px] font-extrabold text-[#0d0d0e] transition cursor-pointer"
            aria-label={soundOn ? "Mute ceremony sound effects" : "Enable ceremony sound effects"}
          >
            {soundOn ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#d91a1a]" />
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

      {/* LAYER 4: Innovative Dual-Zone Royal Glass Card + 2.5D Centered Cutout Logo + Full-Width Satin Ribbon */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-3 sm:px-6 py-3">
        {isRevealing ? (
          /* POST-CUT DUAL-ZONE CELEBRATION PLAQUE */
          <div className="hh-plaque-bloom hh-launch-glass-shell relative w-full max-w-2xl overflow-hidden rounded-3xl text-center">
            <div className="hh-royal-crest-dome relative px-6 pt-7 pb-6 text-white overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(245,223,152,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,223,152,0.28) 1px, transparent 1px)",
                  backgroundSize: "30px 30px",
                }}
              />
              <div className="relative z-10 flex flex-col items-center">
                <HandsHoldingEmblem25D size="lg" tilt={logoTilt} darkBackdrop={true} />
                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/80 bg-white/10 backdrop-blur-md px-4 py-1 text-[10.5px] sm:text-xs font-mono font-extrabold uppercase tracking-[0.22em] text-[#faebb3]">
                  <Sparkles className="h-3.5 w-3.5 text-[#f5df98]" />
                  <span>Officially Inaugurated</span>
                  <Sparkles className="h-3.5 w-3.5 text-[#f5df98]" />
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="h-[3px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, #0d0d0e 0%, #d91a1a 25%, #f5df98 50%, #d91a1a 75%, #0d0d0e 100%)",
              }}
            />

            <div className="px-6 py-6 sm:px-10 sm:py-7 flex flex-col items-center">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D0D0E]">
                Welcome to <span className="hh-brand-gold-text">Hands Holding</span>
              </h2>

              {config.chiefGuestName.trim() && (
                <div className="hh-glass-tile-25d mt-4 rounded-2xl px-5 py-3">
                  <div className="text-[10px] font-mono font-extrabold uppercase tracking-[0.2em] text-[#b41c1c]">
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

              <p className="mt-3.5 max-w-lg text-xs sm:text-sm leading-relaxed text-[#3a3c42]">
                {config.welcomeMessage}
              </p>

              <div className="mt-4 inline-flex items-center gap-2 text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#b41c1c]">
                <span className="h-2 w-2 rounded-full bg-[#d91a1a] animate-ping" />
                <span>Unveiling Live Website...</span>
              </div>
            </div>
          </div>
        ) : (
          /* VIBRANT DUAL-ZONE ROYAL LIQUID-GLASS INVITATION CARD */
          <div
            className={`hh-launch-glass-shell relative w-full max-w-[700px] overflow-hidden rounded-3xl text-center transition-all duration-700 ${
              isCutting ? "scale-[0.97] opacity-85" : "scale-100 opacity-100"
            }`}
          >
            {/* ZONE A: RICH DARK OBSIDIAN-CRIMSON-GOLD ROYAL CREST DOME */}
            <div className="hh-royal-crest-dome relative px-5 pt-5 pb-4 sm:px-8 sm:pt-6 sm:pb-5 text-white overflow-hidden">
              {/* Subtle Architectural Gold Micro-Grid Inside Crest Dome */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(245,223,152,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,223,152,0.35) 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />
              {/* Soft Corner Gold Brackets on Dark Crest */}
              <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l-2 border-t-2 border-[#f5df98]/80" />
              <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r-2 border-t-2 border-[#f5df98]/80" />

              <div className="relative z-10 flex flex-col items-center">
                {/* Perfectly Centered 2.5D Extruded Cutout HH Emblem (Zero Overlap!) */}
                <HandsHoldingEmblem25D size="md" tilt={logoTilt} darkBackdrop={true} />

                {/* Glowing Frosted Event Badge Pill */}
                <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/75 bg-gradient-to-r from-[#d91a1a]/30 via-[#212224]/70 to-[#d4af37]/30 backdrop-blur-md px-3.5 py-1 text-[9.5px] sm:text-[10.5px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#fff4cc] shadow-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a60] shadow-[0_0_8px_#ff5a60] animate-pulse shrink-0" />
                  <span>{config.eventBadge}</span>
                  <Sparkles className="h-3 w-3 text-[#f5df98] shrink-0" />
                </div>
              </div>
            </div>

            {/* Luminous Prism Divider Seam (Crimson -> Molten Gold -> White -> Gold -> Crimson) */}
            <div
              aria-hidden="true"
              className="h-[3px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, #6b1f20 0%, #d91a1a 22%, #f5df98 50%, #d91a1a 78%, #6b1f20 100%)",
              }}
            />

            {/* ZONE B: LUMINOUS FROSTED PEARL-GLASS INVITATION & COLOURFUL COUNTDOWN DECK */}
            <div className="relative px-5 py-5 sm:px-8 sm:py-6 flex flex-col items-center">
              {/* Bottom Corner Crimson + Gold Brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute left-3.5 bottom-3.5 h-3.5 w-3.5 border-l-2 border-b-2 border-[#b41c1c]/80" />
              <span aria-hidden="true" className="pointer-events-none absolute right-3.5 bottom-3.5 h-3.5 w-3.5 border-r-2 border-b-2 border-[#d4af37]" />

              {/* Sculpted Main Theme + Gold Heading */}
              <h1 className="font-display text-2xl sm:text-[34px] font-extrabold tracking-tight text-[#0D0D0E] leading-tight">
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
              <p className="mt-2 max-w-xl text-xs sm:text-[13.5px] leading-relaxed text-[#3a3c42]">
                {config.invitationSubheading}
              </p>

              {/* Colour-Themed Frosted Glass Date & Venue Chips */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/70 bg-gradient-to-r from-[#fffdf6] to-[#fdf1ce]/85 px-3.5 py-1 text-[#78590d] shadow-2xs backdrop-blur-md">
                  <Calendar className="h-3.5 w-3.5 text-[#b3871e]" />
                  <span>{config.launchDateLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d91a1a]/35 bg-gradient-to-r from-[#fff9f9] to-[#fde8e8]/85 px-3.5 py-1 text-[#8f1d1e] shadow-2xs backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5 text-[#d91a1a]" />
                  <span>{config.venueLabel}</span>
                </span>
              </div>

              {/* DYNAMIC CHIEF GUEST HONOR PLAQUE (Hidden while blank; appears once entered in Super Admin!) */}
              {hasChiefGuest && (
                <div className="relative mt-4 w-full max-w-lg overflow-hidden rounded-2xl border border-[#d4af37]/75 bg-gradient-to-br from-[#fffdf7]/95 via-[#fdf2d5]/85 to-[#fceae8]/85 px-4 py-3.5 shadow-md backdrop-blur-xl">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#d91a1a] via-[#d4af37] to-[#d91a1a]"
                  />
                  <div className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-extrabold uppercase tracking-[0.2em] text-[#b41c1c]">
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
                    <p className="mt-1.5 text-[11.5px] sm:text-xs leading-relaxed text-[#3a3c42]">
                      {config.chiefGuestDescription}
                    </p>
                  )}
                </div>
              )}

              {/* Colourful Theme-Variant 2.5D Frosted Glass Countdown Tiles */}
              {countdown.arrived ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#d4af37] bg-gradient-to-r from-[#0d0d0e] via-[#8f1d1e] to-[#0d0d0e] px-4 py-2 text-[11px] sm:text-xs font-mono font-extrabold uppercase tracking-[0.16em] text-[#fff4cc] shadow-lg">
                  <Sparkles className="h-3.5 w-3.5 text-[#f5df98]" />
                  <span>Grand Launch Day Has Arrived • Happy New Year 2027</span>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-md">
                  {countdownBlocks.map((b) => (
                    <div
                      key={b.label}
                      className={`relative overflow-hidden rounded-xl px-2 py-2 sm:py-2.5 transition-transform duration-300 hover:-translate-y-0.5 ${
                        b.dark
                          ? "border border-[#d4af37]/80 bg-gradient-to-br from-[#0d0d0e] via-[#462022] to-[#1d140a] shadow-[0_10px_22px_-8px_rgba(180,28,28,0.5)]"
                          : "hh-glass-tile-25d"
                      }`}
                    >
                      <div
                        className={`font-mono text-lg sm:text-2xl font-extrabold tracking-tight ${
                          b.dark ? "text-white" : "text-[#0D0D0E]"
                        }`}
                      >
                        {b.value}
                      </div>
                      <div
                        className={`text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.14em] ${b.labelCls}`}
                      >
                        {b.label}
                      </div>
                      <div
                        className={`absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r ${b.bar}`}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FULL-WIDTH REALISTIC 2.5D SATIN RIBBON (RICH CRIMSON + GOLD THEME BLEND) */}
        {!isRevealing && (
          <div className="relative mt-5 sm:mt-6 w-screen -mx-3 sm:-mx-6 flex flex-col items-center">
            <div className="relative flex w-full items-center justify-center py-3.5 sm:py-4">
              {/* Left Satin Ribbon Strip */}
              <div
                className={`relative h-10 sm:h-12 w-1/2 overflow-hidden ${
                  isCutting ? "hh-ribbon-sever-left" : "hh-ribbon-breathe"
                }`}
                style={{
                  background: palette.stripBg,
                  boxShadow:
                    "0 14px 32px -8px rgba(33, 34, 36, 0.45), inset 0 1px 0 rgba(255,255,255,0.48)",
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
                <div className="hh-gold-foil-sheen absolute inset-0 opacity-65" />
              </div>

              {/* Right Satin Ribbon Strip */}
              <div
                className={`relative h-10 sm:h-12 w-1/2 overflow-hidden ${
                  isCutting ? "hh-ribbon-sever-right" : "hh-ribbon-breathe"
                }`}
                style={{
                  background: palette.stripBg,
                  boxShadow:
                    "0 14px 32px -8px rgba(33, 34, 36, 0.45), inset 0 1px 0 rgba(255,255,255,0.48)",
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
                <div className="hh-gold-foil-sheen absolute inset-0 opacity-65" />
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
                      className="pointer-events-none absolute h-24 w-24 rounded-full bg-gradient-to-tr from-[#d91a1a]/45 via-[#f5df98]/70 to-[#d4af37]/55 blur-xl animate-pulse"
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
                        className="h-14 w-20 sm:h-16 sm:w-24 drop-shadow-[0_12px_20px_rgba(33,34,36,0.45)]"
                      />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Action CTA / Status Area Below Ribbon */}
            <div className="mt-3.5 sm:mt-4 px-4 flex flex-col items-center gap-2 text-center">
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
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl border-2 border-[#f5df98] bg-gradient-to-r from-[#0d0d0e] via-[#b41c1c] to-[#0d0d0e] px-7 sm:px-9 py-3.5 sm:py-4 text-sm sm:text-base font-display font-extrabold tracking-wide text-[#fff4cc] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_18px_45px_-10px_rgba(217,26,26,0.65),0_8px_24px_-8px_rgba(212,175,55,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-70 cursor-pointer"
                >
                  <span className="hh-gold-foil-sheen pointer-events-none absolute inset-0" />
                  <Scissors className="relative h-5 w-5 text-[#f5df98] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                  <span className="relative">
                    {isCutting ? "Inaugurating Website..." : "Start Grand Launch"}
                  </span>
                  <Sparkles className="relative h-4 w-4 text-[#f5df98]" />
                </button>
              ) : effectiveStatus === "ceremony_ready" ? (
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d4af37] bg-gradient-to-r from-[#0d0d0e]/90 via-[#462022]/90 to-[#0d0d0e]/90 backdrop-blur-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#fff4cc] shadow-lg">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff5a60] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#d91a1a]" />
                  </span>
                  <span>Grand Launch Ceremony in Progress — Preparing to Unveil</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d4af37] bg-gradient-to-r from-[#0d0d0e]/90 via-[#462022]/90 to-[#0d0d0e]/90 backdrop-blur-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#fff4cc] shadow-lg">
                  <Lock className="h-4 w-4 text-[#f5df98]" />
                  <span>Launching Soon — Awaiting Official Inauguration</span>
                </div>
              )}

              <p className="hh-glass-pill rounded-full border border-white/80 px-3.5 py-1 text-[11px] font-semibold text-[#212224]">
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
        className={`relative z-20 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 pb-3.5 text-[10.5px] font-semibold transition-opacity duration-500 ${
          isRevealing ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="hh-glass-pill inline-flex items-center gap-2 rounded-full border border-white/85 px-4 py-1 text-[#0d0d0e] font-bold">
          <ShieldCheck className="h-3.5 w-3.5 text-[#d91a1a]" />
          <span>Hands Holding — Negombo, Sri Lanka</span>
          <span className="text-[#d4af37]">•</span>
          <span className="text-[#8f1d1e]">Official Digital Launch 2027</span>
        </span>
      </div>
    </div>
  );
}
