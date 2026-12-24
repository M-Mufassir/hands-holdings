"use client";

import React from "react";

interface HandsHoldingLogoProps {
  variant?: "light" | "dark" | "compact";
  className?: string;
  showTagline?: boolean;
}

export function HandsHoldingLogo({
  variant = "light",
  className = "",
  showTagline = true,
}: HandsHoldingLogoProps) {
  const isDark = variant === "dark";
  const rightFill = isDark ? "#FFFFFF" : "#111318";
  const textPrimary = isDark ? "text-white" : "text-[#0d1117]";
  const taglineColor = isDark ? "text-red-400" : "text-[#d4181f]";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Authentic Geometric Hexagonal HH Monogram */}
      <svg
        viewBox="0 0 64 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={variant === "compact" ? "h-8 w-8 shrink-0" : "h-10 w-10 shrink-0"}
        aria-label="Hands Holding Logo Mark"
      >
        {/* Left Crimson Geometric H Shield Wing */}
        <path
          d="M30 4L7 17.2V50.8L15 55.4V22.4L30 13.7V4Z"
          fill="#D4181F"
        />
        <path
          d="M19.5 24.5V57.9L28 62.8V42.5H19.5V34.2H28V19.6L19.5 24.5Z"
          fill="#D4181F"
        />
        <rect x="14" y="33.5" width="15" height="7" fill="#D4181F" />

        {/* Right Obsidian/White Geometric H Shield Wing */}
        <path
          d="M34 4L57 17.2V50.8L49 55.4V22.4L34 13.7V4Z"
          fill={rightFill}
        />
        <path
          d="M44.5 24.5V57.9L36 62.8V42.5H44.5V34.2H36V19.6L44.5 24.5Z"
          fill={rightFill}
        />
        <rect x="35" y="33.5" width="15" height="7" fill={rightFill} />

        {/* Center Crisp Precision Accent */}
        <path d="M30.5 31H33.5V43H30.5V31Z" fill="#D4181F" opacity="0.25" />
      </svg>

      {variant !== "compact" && (
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1 font-display text-[17px] sm:text-[19px] font-extrabold tracking-tight">
            <span className={textPrimary}>HANDS</span>
            <span className="text-[#d4181f]">HOLDING</span>
          </div>
          {showTagline && (
            <span
              className={`mt-1 text-[10px] font-semibold tracking-[0.14em] uppercase ${taglineColor}`}
            >
              Your Safety Our Priority
            </span>
          )}
        </div>
      )}
    </div>
  );
}
