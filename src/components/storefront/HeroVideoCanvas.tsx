"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useEffect, useRef, useState } from "react";

interface HeroVideoCanvasProps {
  customVideoUrl?: string;
  posterUrl?: string;
  paused?: boolean;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function HeroVideoCanvas({
  customVideoUrl,
  posterUrl = "/videos/hero-poster.webp",
  paused = false,
}: HeroVideoCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [mode, setMode] = useState<"pending" | "desktop" | "mobile" | "poster_only">("pending");

  const isDefaultHero = !customVideoUrl || customVideoUrl === "https://res.cloudinary.com/nvdnbtud/video/upload/v1798530864/hands-holding/seed/videos/hero-bg-mp4.mp4";

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
    const saveData = Boolean(conn?.saveData);

    if (prefersReducedMotion || saveData) {
      setMode("poster_only");
      return;
    }

    const isSmallOrSlow =
      window.innerWidth < 768 ||
      conn?.effectiveType === "2g" ||
      conn?.effectiveType === "slow-2g" ||
      conn?.effectiveType === "3g";

    setMode(isSmallOrSlow ? "mobile" : "desktop");
  }, []);

  // Automatically pause hero video when scrolled out of viewport (saves mobile battery & CPU)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || mode === "pending" || mode === "poster_only") return;
    if (paused || !inView) {
      v.pause();
    } else {
      v.play().catch(() => {});
    }
  }, [paused, inView, mode]);

  return (
    <div ref={containerRef} className="absolute inset-0 h-full w-full overflow-hidden bg-[#0b0809]">
      {/* Layer 1: Exact Frame-1 WebP Poster (36 KB) — Paints Instantly at 0ms */}
      <OptimizedImage
        src={posterUrl}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="sync"
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
      />

      {/* Layer 2: Adaptive Progressive Video (VP9 WebM primary + Faststart H.264 MP4 fallback) */}
      {mode !== "pending" && mode !== "poster_only" && (
        <video
          key={`${mode}-${customVideoUrl || "default"}`}
          ref={videoRef}
          poster={posterUrl}
          autoPlay={!paused}
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedData={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          className={`absolute inset-0 h-full w-full object-cover object-center scale-[1.01] transition-opacity duration-500 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        >
          {isDefaultHero ? (
            mode === "mobile" ? (
              <>
                <source src="https://res.cloudinary.com/nvdnbtud/video/upload/v1798530862/hands-holding/seed/videos/hero-bg-mobile-webm.webm" type="video/webm" />
                <source src="https://res.cloudinary.com/nvdnbtud/video/upload/v1798530861/hands-holding/seed/videos/hero-bg-mobile-mp4.mp4" type="video/mp4" />
              </>
            ) : (
              <>
                <source src="https://res.cloudinary.com/nvdnbtud/video/upload/v1798530863/hands-holding/seed/videos/hero-bg-webm.webm" type="video/webm" />
                <source src="https://res.cloudinary.com/nvdnbtud/video/upload/v1798530864/hands-holding/seed/videos/hero-bg-mp4.mp4" type="video/mp4" />
              </>
            )
          ) : (
            <source src={customVideoUrl} type="video/mp4" />
          )}
        </video>
      )}
    </div>
  );
}
