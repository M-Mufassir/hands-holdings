"use client";

import React, { useEffect, useRef, useState } from "react";

type RevealVariant = "zoom" | "up" | "left" | "right" | "fade";

/**
 * High-FPS IntersectionObserver scroll-triggered reveal & zoom animation wrapper.
 * Smoothly animates sections, bento tiles, and imagery into view as the user scrolls.
 */
export function ScrollReveal({
  children,
  variant = "zoom",
  delay = 0,
  className = "",
  once = true,
}: {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      {
        rootMargin: "0px 0px -48px 0px",
        threshold: 0.08,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const variantClass =
    variant === "up"
      ? "hh-reveal-up"
      : variant === "left"
        ? "hh-reveal-left"
        : variant === "right"
          ? "hh-reveal-right"
          : variant === "fade"
            ? "hh-reveal-fade"
            : "hh-reveal-zoom";

  return (
    <div
      ref={ref}
      className={`${variantClass} ${visible ? "is-visible" : ""} ${className}`}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/**
 * Giant translucent VELTON / AURATECH-style editorial display watermark text
 * rendered cleanly behind hero & showcase sections.
 */
export function WatermarkDisplay({
  text,
  tone = "dark",
  className = "",
}: {
  text: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden font-display font-black uppercase tracking-[-0.04em] leading-none whitespace-nowrap ${
        tone === "dark"
          ? "bg-gradient-to-b from-white/[0.11] via-white/[0.045] to-transparent bg-clip-text text-transparent"
          : "bg-gradient-to-b from-slate-900/[0.075] via-slate-900/[0.03] to-transparent bg-clip-text text-transparent"
      } ${className}`}
    >
      {text}
    </div>
  );
}

/**
 * Lightweight 60fps floating neon bokeh & spark particle canvas for modern cyber/hero backdrops.
 */
export function NeonParticleField({
  palette = "cyber",
  density = 28,
  className = "",
}: {
  palette?: "cyber" | "ocean" | "crimson" | "sunset";
  density?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colorSets: Record<string, string[]> = {
      cyber: ["#ff2636", "#d91a1a", "#ff6b72", "#ffffff", "#94a3b8"],
      ocean: ["#0ea5e9", "#38bdf8", "#7dd3fc", "#ffffff", "#0284c7"],
      crimson: ["#ff2636", "#d91a1a", "#b41c1c", "#ff7a82", "#ffffff"],
      sunset: ["#ff2636", "#f59e0b", "#ffffff", "#d91a1a", "#fbbf24"],
    };
    const colors = colorSets[palette] || colorSets.cyber;

    let width = 0;
    let height = 0;

    interface Dot {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      color: string;
      alpha: number;
      phase: number;
    }

    let dots: Dot[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width;
      canvas.height = height;

      const count = Math.min(density, width < 640 ? Math.floor(density * 0.65) : density);
      dots = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.3 + Math.random() * 2.6,
        vx: (Math.random() - 0.5) * 0.32,
        vy: -0.14 - Math.random() * 0.3,
        color: colors[i % colors.length],
        alpha: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let tick = 0;
    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx + Math.sin(tick * 0.015 + d.phase) * 0.14;
        d.y += d.vy;

        if (d.y < -12) {
          d.y = height + 12;
          d.x = Math.random() * width;
        }
        if (d.x < -12) d.x = width + 12;
        if (d.x > width + 12) d.x = -12;

        const pulse = 0.6 + 0.4 * Math.sin(tick * 0.04 + d.phase);
        ctx.save();
        ctx.globalAlpha = d.alpha * pulse;
        ctx.shadowBlur = 10;
        ctx.shadowColor = d.color;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [palette, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

/**
 * Flowing animated translucent SVG Neon Layout Ribbons + glowing aurora mesh
 * for futuristic dark & light sections.
 */
export function NeonRibbonBackdrop({
  variant = "cyber",
  particles = true,
  className = "",
}: {
  variant?: "cyber" | "ocean" | "crimson" | "light";
  particles?: boolean;
  className?: string;
}) {
  const gradId1 = `hhRibbonA-${variant}`;
  const gradId2 = `hhRibbonB-${variant}`;

  const stops =
    variant === "ocean"
      ? { a: "#0ea5e9", b: "#38bdf8", c: "#bae6fd", d: "#0284c7" }
      : variant === "crimson"
        ? { a: "#ff2636", b: "#d91a1a", c: "#ffffff", d: "#8f1d1e" }
        : variant === "light"
          ? { a: "#d91a1a", b: "#ff4d58", c: "#94a3b8", d: "#8f1d1e" }
          : { a: "#ff2636", b: "#d91a1a", c: "#e2e8f0", d: "#6b1f20" };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Flowing Neon SVG Ribbons */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className={`hh-neon-ribbon-flow absolute inset-0 h-full w-full ${
          variant === "light" ? "opacity-[0.22]" : "opacity-[0.42]"
        }`}
      >
        <defs>
          <linearGradient id={gradId1} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={stops.a} stopOpacity="0" />
            <stop offset="28%" stopColor={stops.a} stopOpacity="0.9" />
            <stop offset="56%" stopColor={stops.b} stopOpacity="0.95" />
            <stop offset="82%" stopColor={stops.c} stopOpacity="0.85" />
            <stop offset="100%" stopColor={stops.c} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={gradId2} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={stops.d} stopOpacity="0" />
            <stop offset="32%" stopColor={stops.c} stopOpacity="0.8" />
            <stop offset="68%" stopColor={stops.a} stopOpacity="0.85" />
            <stop offset="100%" stopColor={stops.b} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Primary glowing sweeping wave ribbon */}
        <path
          d="M-60,310 C220,170 470,390 780,220 C1060,65 1240,260 1510,120"
          fill="none"
          stroke={`url(#${gradId1})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M-60,332 C240,190 480,410 790,242 C1080,85 1260,280 1510,145"
          fill="none"
          stroke={`url(#${gradId1})`}
          strokeWidth="18"
          strokeOpacity="0.16"
          strokeLinecap="round"
        />

        {/* Secondary intersecting cyber ribbon */}
        <path
          d="M-40,120 C260,250 560,40 880,190 C1140,315 1300,130 1500,240"
          fill="none"
          stroke={`url(#${gradId2})`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M-40,136 C260,266 560,56 880,206 C1140,331 1300,146 1500,256"
          fill="none"
          stroke={`url(#${gradId2})`}
          strokeWidth="14"
          strokeOpacity="0.12"
          strokeLinecap="round"
        />
      </svg>

      {/* Ambient Neon Aurora Blobs */}
      <div
        className={`hh-aurora-drift absolute -left-24 -top-24 h-72 w-72 rounded-full blur-[110px] ${
          variant === "light" ? "opacity-25" : "opacity-35"
        }`}
        style={{ background: stops.a }}
      />
      <div
        className={`hh-aurora-drift absolute -right-24 top-1/4 h-80 w-80 rounded-full blur-[120px] ${
          variant === "light" ? "opacity-22" : "opacity-32"
        }`}
        style={{ background: stops.b, animationDelay: "2.2s" }}
      />
      <div
        className={`hh-aurora-drift absolute left-1/3 -bottom-28 h-72 w-72 rounded-full blur-[115px] ${
          variant === "light" ? "opacity-20" : "opacity-28"
        }`}
        style={{ background: stops.c, animationDelay: "4.1s" }}
      />

      {particles && variant !== "light" && (
        <NeonParticleField
          palette={variant === "ocean" ? "ocean" : variant === "crimson" ? "crimson" : "cyber"}
          density={26}
        />
      )}
    </div>
  );
}

/**
 * Razor-thin live Neon Scroll Progress Ribbon fixed across the top edge of the viewport.
 */
export function NeonScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (scrollTop / scrollable) * 100)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px] bg-transparent"
    >
      <div
        className="h-full transition-[width] duration-150 ease-out"
        style={{
          width: `${progress}%`,
          background:
            "linear-gradient(90deg, #8f1d1e 0%, #d91a1a 48%, #ff3b47 82%, #ffffff 100%)",
          boxShadow: "0 0 14px rgba(217, 26, 26, 0.9), 0 0 6px rgba(255, 77, 88, 0.75)",
        }}
      />
    </div>
  );
}
