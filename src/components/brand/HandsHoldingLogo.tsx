"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React from "react";
import { useStore } from "@/context/StoreContext";

interface HandsHoldingLogoProps {
  variant?: "light" | "dark" | "compact" | "compact-dark";
  className?: string;
  showTagline?: boolean;
}

export function HandsHoldingLogo({
  variant = "light",
  className = "",
  showTagline = true,
}: HandsHoldingLogoProps) {
  const { siteContent } = useStore();
  const isDark = variant === "dark";

  // If Super Admin uploaded a custom brand logo, render it cleanly
  if (siteContent?.logoUrl) {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <OptimizedImage
          src={siteContent.logoUrl}
          alt={siteContent.storeName || "Hands Holding"}
          className={
            variant === "compact" || variant === "compact-dark"
              ? "h-8 w-8 object-contain rounded"
              : "h-10 sm:h-11 w-auto max-w-[190px] object-contain"
          }
        />
      </div>
    );
  }

  // Official extracted Hands Holding brand artwork (from Hands-Holding-Logo-All-Versions-PDF.pdf)
  if (variant === "compact" || variant === "compact-dark") {
    return (
      <div className={`inline-flex items-center select-none ${className}`}>
        <OptimizedImage
          src={
            variant === "compact-dark"
              ? "/images/brand/hands-holding-icon-dark.webp"
              : "/images/brand/hands-holding-icon.webp"
          }
          alt="Hands Holding"
          className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0"
        />
      </div>
    );
  }

  const logoSrc = isDark
    ? "/images/brand/hands-holding-logo-dark.webp"
    : "/images/brand/hands-holding-logo-light.webp";

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <OptimizedImage
        src={logoSrc}
        alt={`${siteContent?.storeName || "Hands Holding"} — ${
          siteContent?.tagline || "Your Safety Our Priority"
        }`}
        className={
          showTagline
            ? "h-9 sm:h-11 w-auto max-w-[195px] sm:max-w-[220px] object-contain"
            : "h-8 sm:h-9 w-auto max-w-[175px] object-contain"
        }
      />
    </div>
  );
}
