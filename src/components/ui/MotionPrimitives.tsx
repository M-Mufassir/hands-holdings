"use client";

import React, { useEffect, useRef, useState } from "react";

type RevealVariant = "zoom" | "up" | "left" | "right" | "fade";

/**
 * Lightweight IntersectionObserver scroll reveal wrapper.
 * Runs once per section with GPU transform/opacity only (zero scroll listeners).
 */
export function ScrollReveal({
  children,
  variant = "up",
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
        rootMargin: "0px 0px -30px 0px",
        threshold: 0.05,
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
 * Clean translucent editorial display watermark text (pure static CSS, zero GPU animations).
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
          ? "storefront-watermark-dark bg-gradient-to-b from-white/[0.055] via-white/[0.02] to-transparent bg-clip-text text-transparent"
          : "bg-gradient-to-b from-slate-900/[0.04] via-slate-900/[0.015] to-transparent bg-clip-text text-transparent"
      } ${className}`}
      style={{ fontSize: "clamp(1rem, 4vw, 3.5rem)" }}
    >
      {text}
    </div>
  );
}

/**
 * Intentionally no-op: all particle canvases removed for crisp UI & locked 60fps performance.
 */
export function NeonParticleField(_props: {
  palette?: "cyber" | "ocean" | "crimson" | "sunset";
  density?: number;
  className?: string;
}) {
  return null;
}

/**
 * Intentionally no-op: all wavy SVG ribbons and heavy animated blur blobs removed cleanly.
 */
export function NeonRibbonBackdrop(_props: {
  variant?: "cyber" | "ocean" | "crimson" | "light";
  particles?: boolean;
  className?: string;
}) {
  return null;
}

/**
 * Zero-re-render GPU scroll progress hairline across the top of the viewport.
 * Updates DOM transform directly via rAF so scrolling triggers ZERO React renders.
 */
export function NeonScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      const bar = barRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / scrollable));
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2.5px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left will-change-transform"
        style={{
          transform: "scaleX(0)",
          background: "linear-gradient(90deg, #8f1d1e 0%, #D91A1A 65%, #ff4d58 100%)",
        }}
      />
    </div>
  );
}
