import type { DepartmentColorTheme } from "./types";

export interface DepartmentThemeSpec {
  key: DepartmentColorTheme;
  label: string;
  swatch: string;
  cardBg: string;
  borderClass: string;
  topAccentBar: string;
  orbColor: string;
  badgeClass: string;
  skuBadgeClass: string;
  drawerTagClass: string;
  ctaClass: string;
  miniHoverBorder: string;
  dotColor: string;
}

export const DEPARTMENT_THEMES: Record<DepartmentColorTheme, DepartmentThemeSpec> = {
  "crimson-ember": {
    key: "crimson-ember",
    label: "Crimson Ember",
    swatch: "linear-gradient(135deg, #d4181f, #22090e)",
    cardBg: "bg-gradient-to-br from-[#160b10] via-[#240d14] to-[#3f0e18]",
    borderClass: "border-[#ff4d57]/30 hover:border-[#ff6b72]/75 shadow-[0_14px_34px_-16px_rgba(212,24,31,0.55)]",
    topAccentBar: "from-[#ff6b72] via-[#d4181f] to-transparent",
    orbColor: "rgba(212, 24, 31, 0.42)",
    badgeClass: "bg-gradient-to-r from-[#d4181f] to-[#ff4d57] text-white shadow-sm shadow-red-950/50",
    skuBadgeClass: "bg-white/10 border-white/15 text-[#ffd1d4]",
    drawerTagClass: "text-[#ff7a82]",
    ctaClass: "bg-gradient-to-r from-[#d4181f] to-[#e62e36] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#ff4d57]",
    dotColor: "#ff4d57",
  },
  "cyber-cyan": {
    key: "cyber-cyan",
    label: "Cyber Cyan",
    swatch: "linear-gradient(135deg, #06b6d4, #071929)",
    cardBg: "bg-gradient-to-br from-[#07131f] via-[#0b2236] to-[#08394f]",
    borderClass: "border-cyan-400/30 hover:border-cyan-300/80 shadow-[0_14px_34px_-16px_rgba(6,182,212,0.45)]",
    topAccentBar: "from-cyan-300 via-sky-500 to-transparent",
    orbColor: "rgba(6, 182, 212, 0.36)",
    badgeClass: "bg-gradient-to-r from-cyan-500 to-sky-600 text-white shadow-sm shadow-cyan-950/50",
    skuBadgeClass: "bg-cyan-400/12 border-cyan-300/25 text-cyan-200",
    drawerTagClass: "text-cyan-300",
    ctaClass: "bg-gradient-to-r from-cyan-500 to-sky-600 hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-400",
    dotColor: "#22d3ee",
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Royal Violet",
    swatch: "linear-gradient(135deg, #8b5cf6, #160c2e)",
    cardBg: "bg-gradient-to-br from-[#120c24] via-[#201342] to-[#34146b]",
    borderClass: "border-violet-400/30 hover:border-violet-300/80 shadow-[0_14px_34px_-16px_rgba(139,92,246,0.45)]",
    topAccentBar: "from-fuchsia-400 via-violet-500 to-transparent",
    orbColor: "rgba(139, 92, 246, 0.38)",
    badgeClass: "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-sm shadow-violet-950/50",
    skuBadgeClass: "bg-violet-400/12 border-violet-300/25 text-violet-200",
    drawerTagClass: "text-violet-300",
    ctaClass: "bg-gradient-to-r from-violet-500 to-purple-600 hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-violet-400",
    dotColor: "#a78bfa",
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Amber Solar",
    swatch: "linear-gradient(135deg, #f59e0b, #231405)",
    cardBg: "bg-gradient-to-br from-[#181107] via-[#291b08] to-[#472506]",
    borderClass: "border-amber-400/35 hover:border-amber-300/80 shadow-[0_14px_34px_-16px_rgba(245,158,11,0.45)]",
    topAccentBar: "from-amber-300 via-orange-500 to-transparent",
    orbColor: "rgba(245, 158, 11, 0.36)",
    badgeClass: "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm shadow-amber-950/50",
    skuBadgeClass: "bg-amber-400/12 border-amber-300/25 text-amber-200",
    drawerTagClass: "text-amber-300",
    ctaClass: "bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-amber-400",
    dotColor: "#fbbf24",
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Emerald Volt",
    swatch: "linear-gradient(135deg, #10b981, #061c15)",
    cardBg: "bg-gradient-to-br from-[#061812] via-[#0a2b20] to-[#064e3b]",
    borderClass: "border-emerald-400/30 hover:border-emerald-300/80 shadow-[0_14px_34px_-16px_rgba(16,185,129,0.45)]",
    topAccentBar: "from-emerald-300 via-teal-500 to-transparent",
    orbColor: "rgba(16, 185, 129, 0.36)",
    badgeClass: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-950/50",
    skuBadgeClass: "bg-emerald-400/12 border-emerald-300/25 text-emerald-200",
    drawerTagClass: "text-emerald-300",
    ctaClass: "bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-emerald-400",
    dotColor: "#34d399",
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Cobalt Tech",
    swatch: "linear-gradient(135deg, #3b82f6, #0a1530)",
    cardBg: "bg-gradient-to-br from-[#081226] via-[#10224a] to-[#1e3a8a]",
    borderClass: "border-blue-400/35 hover:border-blue-300/80 shadow-[0_14px_34px_-16px_rgba(59,130,246,0.45)]",
    topAccentBar: "from-sky-300 via-blue-500 to-transparent",
    orbColor: "rgba(59, 130, 246, 0.38)",
    badgeClass: "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-sm shadow-blue-950/50",
    skuBadgeClass: "bg-blue-400/12 border-blue-300/25 text-blue-200",
    drawerTagClass: "text-sky-300",
    ctaClass: "bg-gradient-to-r from-blue-500 to-indigo-600 hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-blue-400",
    dotColor: "#60a5fa",
  },
  "rose-plasma": {
    key: "rose-plasma",
    label: "Rose Plasma",
    swatch: "linear-gradient(135deg, #f43f5e, #240917)",
    cardBg: "bg-gradient-to-br from-[#1d0914] via-[#310e22] to-[#560d2c]",
    borderClass: "border-rose-400/35 hover:border-rose-300/80 shadow-[0_14px_34px_-16px_rgba(244,63,94,0.45)]",
    topAccentBar: "from-pink-300 via-rose-500 to-transparent",
    orbColor: "rgba(244, 63, 94, 0.38)",
    badgeClass: "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-sm shadow-rose-950/50",
    skuBadgeClass: "bg-rose-400/12 border-rose-300/25 text-rose-200",
    drawerTagClass: "text-rose-300",
    ctaClass: "bg-gradient-to-r from-rose-500 to-pink-600 hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-rose-400",
    dotColor: "#fb7185",
  },
  "teal-matrix": {
    key: "teal-matrix",
    label: "Teal Matrix",
    swatch: "linear-gradient(135deg, #14b8a6, #06181a)",
    cardBg: "bg-gradient-to-br from-[#061619] via-[#0b2a2f] to-[#115e59]",
    borderClass: "border-teal-400/35 hover:border-teal-300/80 shadow-[0_14px_34px_-16px_rgba(20,184,166,0.45)]",
    topAccentBar: "from-teal-300 via-emerald-500 to-transparent",
    orbColor: "rgba(20, 184, 166, 0.36)",
    badgeClass: "bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-sm shadow-teal-950/50",
    skuBadgeClass: "bg-teal-400/12 border-teal-300/25 text-teal-200",
    drawerTagClass: "text-teal-300",
    ctaClass: "bg-gradient-to-r from-teal-500 to-cyan-600 hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-teal-400",
    dotColor: "#2dd4bf",
  },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    return DEPARTMENT_THEMES[theme as DepartmentColorTheme];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
