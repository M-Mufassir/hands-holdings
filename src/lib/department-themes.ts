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

/**
 * Vibrant Full-Spectrum Neon Department Bento Card Presets
 * Blending Hands Holding Crimson with Electric Cyan, Hyper Violet, Solar Amber,
 * Volt Emerald, Cobalt Blue, Magenta Plasma, and Aurora Teal.
 */
export const DEPARTMENT_THEMES: Record<DepartmentColorTheme, DepartmentThemeSpec> = {
  "crimson-ember": {
    key: "crimson-ember",
    label: "Neon Crimson",
    swatch: "linear-gradient(135deg, #FF2E54, #8F1D1E)",
    cardBg: "bg-gradient-to-br from-[#9F1239] via-[#7F1D1D] to-[#1A0B14]",
    borderClass:
      "border-[#FF2E54]/60 hover:border-[#FF4D6D] shadow-[0_16px_38px_-14px_rgba(255,46,84,0.55)] hover:shadow-[0_22px_48px_-12px_rgba(255,46,84,0.75)]",
    topAccentBar: "from-[#FF2E54] via-[#FB7185] to-[#F59E0B]",
    orbColor: "rgba(255, 46, 84, 0.52)",
    badgeClass:
      "bg-gradient-to-r from-[#FF2E54] to-[#E11D48] text-white shadow-md shadow-rose-950/50",
    skuBadgeClass: "bg-white/15 border-rose-200/35 text-white",
    drawerTagClass: "text-rose-300",
    ctaClass:
      "bg-gradient-to-r from-[#FF2E54] to-[#E11D48] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#FF2E54]",
    dotColor: "#FF2E54",
  },
  "cyber-cyan": {
    key: "cyber-cyan",
    label: "Cyber Cyan",
    swatch: "linear-gradient(135deg, #06B6D4, #0369A1)",
    cardBg: "bg-gradient-to-br from-[#0E7490] via-[#0C4A6E] to-[#081526]",
    borderClass:
      "border-cyan-400/55 hover:border-cyan-300 shadow-[0_16px_38px_-14px_rgba(6,182,212,0.5)] hover:shadow-[0_22px_48px_-12px_rgba(34,211,238,0.7)]",
    topAccentBar: "from-[#22D3EE] via-[#38BDF8] to-[#818CF8]",
    orbColor: "rgba(34, 211, 238, 0.48)",
    badgeClass:
      "bg-gradient-to-r from-[#06B6D4] to-[#0284C7] text-white shadow-md shadow-cyan-950/50",
    skuBadgeClass: "bg-cyan-400/18 border-cyan-200/35 text-cyan-50",
    drawerTagClass: "text-cyan-300",
    ctaClass:
      "bg-gradient-to-r from-[#06B6D4] to-[#0284C7] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-400",
    dotColor: "#22D3EE",
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Hyper Violet",
    swatch: "linear-gradient(135deg, #A855F7, #5B21B6)",
    cardBg: "bg-gradient-to-br from-[#6D28D9] via-[#4C1D95] to-[#160B2E]",
    borderClass:
      "border-violet-400/55 hover:border-fuchsia-300 shadow-[0_16px_38px_-14px_rgba(168,85,247,0.55)] hover:shadow-[0_22px_48px_-12px_rgba(192,132,252,0.75)]",
    topAccentBar: "from-[#C084FC] via-[#A855F7] to-[#22D3EE]",
    orbColor: "rgba(168, 85, 247, 0.54)",
    badgeClass:
      "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white shadow-md shadow-purple-950/50",
    skuBadgeClass: "bg-violet-300/18 border-violet-200/35 text-violet-50",
    drawerTagClass: "text-violet-300",
    ctaClass:
      "bg-gradient-to-r from-[#9333EA] to-[#EC4899] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-violet-400",
    dotColor: "#C084FC",
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Solar Neon Amber",
    swatch: "linear-gradient(135deg, #F97316, #EA580C)",
    cardBg: "bg-gradient-to-br from-[#C2410C] via-[#9A3412] to-[#1F120A]",
    borderClass:
      "border-amber-400/60 hover:border-amber-300 shadow-[0_16px_38px_-14px_rgba(249,115,22,0.5)] hover:shadow-[0_22px_48px_-12px_rgba(251,191,36,0.7)]",
    topAccentBar: "from-[#FACC15] via-[#F97316] to-[#FF2E54]",
    orbColor: "rgba(251, 146, 60, 0.5)",
    badgeClass:
      "bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white shadow-md shadow-orange-950/50",
    skuBadgeClass: "bg-amber-300/18 border-amber-200/35 text-amber-50",
    drawerTagClass: "text-amber-300",
    ctaClass:
      "bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-amber-400",
    dotColor: "#FBBF24",
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Volt Emerald",
    swatch: "linear-gradient(135deg, #10B981, #047857)",
    cardBg: "bg-gradient-to-br from-[#047857] via-[#065F46] to-[#071F18]",
    borderClass:
      "border-emerald-400/55 hover:border-emerald-300 shadow-[0_16px_38px_-14px_rgba(16,185,129,0.5)] hover:shadow-[0_22px_48px_-12px_rgba(52,211,153,0.7)]",
    topAccentBar: "from-[#34D399] via-[#10B981] to-[#22D3EE]",
    orbColor: "rgba(52, 211, 153, 0.48)",
    badgeClass:
      "bg-gradient-to-r from-[#10B981] to-[#0D9488] text-white shadow-md shadow-emerald-950/50",
    skuBadgeClass: "bg-emerald-300/18 border-emerald-200/35 text-emerald-50",
    drawerTagClass: "text-emerald-300",
    ctaClass:
      "bg-gradient-to-r from-[#10B981] to-[#0D9488] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-emerald-400",
    dotColor: "#34D399",
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Electric Cobalt",
    swatch: "linear-gradient(135deg, #3B82F6, #1D4ED8)",
    cardBg: "bg-gradient-to-br from-[#1D4ED8] via-[#1E3A8A] to-[#0A1433]",
    borderClass:
      "border-blue-400/55 hover:border-sky-300 shadow-[0_16px_38px_-14px_rgba(59,130,246,0.55)] hover:shadow-[0_22px_48px_-12px_rgba(96,165,250,0.75)]",
    topAccentBar: "from-[#60A5FA] via-[#3B82F6] to-[#A855F7]",
    orbColor: "rgba(96, 165, 250, 0.48)",
    badgeClass:
      "bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-md shadow-blue-950/50",
    skuBadgeClass: "bg-blue-300/18 border-blue-200/35 text-blue-50",
    drawerTagClass: "text-sky-300",
    ctaClass:
      "bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-blue-400",
    dotColor: "#60A5FA",
  },
  "rose-plasma": {
    key: "rose-plasma",
    label: "Magenta Plasma",
    swatch: "linear-gradient(135deg, #EC4899, #BE185D)",
    cardBg: "bg-gradient-to-br from-[#BE185D] via-[#831843] to-[#22091A]",
    borderClass:
      "border-pink-400/60 hover:border-pink-300 shadow-[0_16px_38px_-14px_rgba(236,72,153,0.55)] hover:shadow-[0_22px_48px_-12px_rgba(244,114,182,0.75)]",
    topAccentBar: "from-[#F472B6] via-[#EC4899] to-[#F59E0B]",
    orbColor: "rgba(244, 114, 182, 0.52)",
    badgeClass:
      "bg-gradient-to-r from-[#EC4899] to-[#F43F5E] text-white shadow-md shadow-pink-950/50",
    skuBadgeClass: "bg-pink-300/18 border-pink-200/35 text-pink-50",
    drawerTagClass: "text-pink-300",
    ctaClass:
      "bg-gradient-to-r from-[#EC4899] to-[#F43F5E] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-pink-400",
    dotColor: "#F472B6",
  },
  "teal-matrix": {
    key: "teal-matrix",
    label: "Aurora Teal",
    swatch: "linear-gradient(135deg, #14B8A6, #0F766E)",
    cardBg: "bg-gradient-to-br from-[#0F766E] via-[#115E59] to-[#081F22]",
    borderClass:
      "border-teal-400/55 hover:border-teal-300 shadow-[0_16px_38px_-14px_rgba(20,184,166,0.5)] hover:shadow-[0_22px_48px_-12px_rgba(45,212,191,0.72)]",
    topAccentBar: "from-[#2DD4BF] via-[#06B6D4] to-[#A855F7]",
    orbColor: "rgba(45, 212, 191, 0.48)",
    badgeClass:
      "bg-gradient-to-r from-[#14B8A6] to-[#06B6D4] text-white shadow-md shadow-teal-950/50",
    skuBadgeClass: "bg-teal-300/18 border-teal-200/35 text-teal-50",
    drawerTagClass: "text-teal-300",
    ctaClass:
      "bg-gradient-to-r from-[#14B8A6] to-[#06B6D4] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-teal-400",
    dotColor: "#2DD4BF",
  },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    return DEPARTMENT_THEMES[theme as DepartmentColorTheme];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
