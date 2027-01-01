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
  titleClass: string;
  descClass: string;
  arrowClass: string;
  miniCardClass: string;
  miniPriceClass: string;
  drawerTagClass: string;
  ctaClass: string;
  miniHoverBorder: string;
  dotColor: string;
  isDarkCard: boolean;
}

/**
 * Modern Rich Saturated Jewel-Metallic Bento Department Themes
 * Neither flat pitch-black nor washed-out baby pastel — rich anodized
 * Ruby Crimson, Electric Cobalt, Royal Indigo, Deep Emerald-Teal, Warm Amber-Bronze,
 * Steel Cyan, Deep Garnet, and Brushed Gunmetal-Crimson.
 */
export const DEPARTMENT_THEMES: Record<DepartmentColorTheme, DepartmentThemeSpec> = {
  "crimson-ember": {
    key: "crimson-ember",
    label: "Ruby Crimson Metallic",
    swatch: "linear-gradient(135deg, #E11D2E, #6B0E18)",
    cardBg: "bg-gradient-to-br from-[#b81624] via-[#88101c] to-[#470a13]",
    borderClass:
      "border-rose-400/45 hover:border-rose-300 shadow-[0_18px_40px_-14px_rgba(225,29,46,0.48)] hover:shadow-[0_26px_52px_-12px_rgba(255,58,76,0.62)]",
    topAccentBar: "from-[#ff6b78] via-white/90 to-[#E11D2E]",
    orbColor: "rgba(255, 86, 102, 0.25)",
    badgeClass: "bg-white text-[#9e121f] shadow-sm",
    skuBadgeClass: "bg-black/30 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-rose-100/90",
    arrowClass: "text-rose-200 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-rose-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-rose-200",
    drawerTagClass: "text-[#ff8b94]",
    ctaClass: "bg-gradient-to-r from-[#FF2A3C] to-[#C81424] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-white",
    dotColor: "#ff5a68",
    isDarkCard: true,
  },
  "cyber-cyan": {
    key: "cyber-cyan",
    label: "Electric Cobalt Sky",
    swatch: "linear-gradient(135deg, #0284C7, #0C2A4A)",
    cardBg: "bg-gradient-to-br from-[#0e4472] via-[#0c2d52] to-[#081c36]",
    borderClass:
      "border-sky-400/45 hover:border-cyan-300 shadow-[0_18px_40px_-14px_rgba(2,132,199,0.42)] hover:shadow-[0_26px_52px_-12px_rgba(56,189,248,0.55)]",
    topAccentBar: "from-[#38bdf8] via-cyan-200 to-[#0284c7]",
    orbColor: "rgba(56, 189, 248, 0.26)",
    badgeClass: "bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] text-[#041426] shadow-sm",
    skuBadgeClass: "bg-sky-400/15 border-sky-300/35 text-sky-100",
    titleClass: "text-white",
    descClass: "text-sky-100/85",
    arrowClass: "text-sky-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-sky-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-sky-200",
    drawerTagClass: "text-sky-300",
    ctaClass: "bg-gradient-to-r from-[#0ea5e9] to-[#0284c7] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-300",
    dotColor: "#38BDF8",
    isDarkCard: true,
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Royal Indigo Slate",
    swatch: "linear-gradient(135deg, #4338CA, #1E1B4B)",
    cardBg: "bg-gradient-to-br from-[#2d3278] via-[#1f2358] to-[#13163a]",
    borderClass:
      "border-indigo-400/45 hover:border-indigo-300 shadow-[0_18px_40px_-14px_rgba(67,56,202,0.42)] hover:shadow-[0_26px_52px_-12px_rgba(129,140,248,0.52)]",
    topAccentBar: "from-[#818cf8] via-sky-300 to-[#4f46e5]",
    orbColor: "rgba(129, 140, 248, 0.25)",
    badgeClass: "bg-gradient-to-r from-[#6366f1] to-[#4f46e5] text-white shadow-sm",
    skuBadgeClass: "bg-indigo-400/18 border-indigo-300/35 text-indigo-100",
    titleClass: "text-white",
    descClass: "text-indigo-100/85",
    arrowClass: "text-indigo-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-indigo-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-indigo-200",
    drawerTagClass: "text-indigo-300",
    ctaClass: "bg-gradient-to-r from-[#6366f1] to-[#4338ca] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-indigo-300",
    dotColor: "#818CF8",
    isDarkCard: true,
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Solar Amber Bronze",
    swatch: "linear-gradient(135deg, #D97706, #451A03)",
    cardBg: "bg-gradient-to-br from-[#7c3f08] via-[#562a08] to-[#2c1507]",
    borderClass:
      "border-amber-400/45 hover:border-amber-300 shadow-[0_18px_40px_-14px_rgba(217,119,6,0.4)] hover:shadow-[0_26px_52px_-12px_rgba(251,191,36,0.52)]",
    topAccentBar: "from-[#fbbf24] via-amber-200 to-[#d97706]",
    orbColor: "rgba(251, 191, 36, 0.25)",
    badgeClass: "bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[#1c0f04] shadow-sm",
    skuBadgeClass: "bg-amber-400/18 border-amber-300/35 text-amber-100",
    titleClass: "text-white",
    descClass: "text-amber-100/85",
    arrowClass: "text-amber-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-amber-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-amber-200",
    drawerTagClass: "text-amber-300",
    ctaClass: "bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:brightness-110 text-[#120b02]",
    miniHoverBorder: "hover:border-amber-300",
    dotColor: "#FBBF24",
    isDarkCard: true,
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Deep Emerald Teal",
    swatch: "linear-gradient(135deg, #059669, #064E3B)",
    cardBg: "bg-gradient-to-br from-[#0a5c46] via-[#094035] to-[#062420]",
    borderClass:
      "border-emerald-400/45 hover:border-emerald-300 shadow-[0_18px_40px_-14px_rgba(5,150,105,0.4)] hover:shadow-[0_26px_52px_-12px_rgba(52,211,153,0.52)]",
    topAccentBar: "from-[#34d399] via-teal-200 to-[#059669]",
    orbColor: "rgba(52, 211, 153, 0.24)",
    badgeClass: "bg-gradient-to-r from-[#34d399] to-[#10b981] text-[#031d14] shadow-sm",
    skuBadgeClass: "bg-emerald-400/18 border-emerald-300/35 text-emerald-100",
    titleClass: "text-white",
    descClass: "text-emerald-100/85",
    arrowClass: "text-emerald-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-emerald-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-emerald-200",
    drawerTagClass: "text-emerald-300",
    ctaClass: "bg-gradient-to-r from-[#10b981] to-[#059669] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-emerald-300",
    dotColor: "#34D399",
    isDarkCard: true,
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Steel Cyan Metallic",
    swatch: "linear-gradient(135deg, #0891B2, #164E63)",
    cardBg: "bg-gradient-to-br from-[#0e566d] via-[#0e394c] to-[#09212f]",
    borderClass:
      "border-cyan-400/45 hover:border-cyan-300 shadow-[0_18px_40px_-14px_rgba(8,145,178,0.42)] hover:shadow-[0_26px_52px_-12px_rgba(34,211,238,0.52)]",
    topAccentBar: "from-[#22d3ee] via-white/80 to-[#0284c7]",
    orbColor: "rgba(34, 211, 238, 0.24)",
    badgeClass: "bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] text-[#051d26] shadow-sm",
    skuBadgeClass: "bg-cyan-400/18 border-cyan-300/35 text-cyan-100",
    titleClass: "text-white",
    descClass: "text-cyan-100/85",
    arrowClass: "text-cyan-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-cyan-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-cyan-200",
    drawerTagClass: "text-cyan-300",
    ctaClass: "bg-gradient-to-r from-[#06b6d4] to-[#0284c7] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-300",
    dotColor: "#22D3EE",
    isDarkCard: true,
  },
  "rose-plasma": {
    key: "rose-plasma",
    label: "Garnet Rose Velvet",
    swatch: "linear-gradient(135deg, #BE123C, #4C0519)",
    cardBg: "bg-gradient-to-br from-[#881337] via-[#5e0d28] to-[#340717]",
    borderClass:
      "border-pink-400/45 hover:border-rose-300 shadow-[0_18px_40px_-14px_rgba(190,18,60,0.44)] hover:shadow-[0_26px_52px_-12px_rgba(251,113,133,0.55)]",
    topAccentBar: "from-[#fb7185] via-[#E11D2E] to-amber-300",
    orbColor: "rgba(251, 113, 133, 0.25)",
    badgeClass: "bg-gradient-to-r from-[#f43f5e] to-[#e11d48] text-white shadow-sm",
    skuBadgeClass: "bg-rose-400/18 border-rose-300/35 text-rose-100",
    titleClass: "text-white",
    descClass: "text-rose-100/85",
    arrowClass: "text-rose-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-rose-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-rose-200",
    drawerTagClass: "text-rose-300",
    ctaClass: "bg-gradient-to-r from-[#f43f5e] to-[#be123c] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-rose-300",
    dotColor: "#FB7185",
    isDarkCard: true,
  },
  "teal-matrix": {
    key: "teal-matrix",
    label: "Anodized Gunmetal",
    swatch: "linear-gradient(135deg, #334155, #0F172A)",
    cardBg: "bg-gradient-to-br from-[#2b364a] via-[#1e2738] to-[#121826]",
    borderClass:
      "border-slate-400/40 hover:border-[#ff3b4c] shadow-[0_18px_40px_-14px_rgba(15,23,42,0.55)] hover:shadow-[0_26px_52px_-12px_rgba(225,29,46,0.42)]",
    topAccentBar: "from-[#ff3b4c] via-sky-400 to-slate-300",
    orbColor: "rgba(148, 163, 184, 0.2)",
    badgeClass: "bg-gradient-to-r from-[#E11D2E] to-[#B41422] text-white shadow-sm",
    skuBadgeClass: "bg-white/12 border-slate-300/30 text-slate-100",
    titleClass: "text-white",
    descClass: "text-slate-300",
    arrowClass: "text-slate-300 group-hover:text-[#ff6b78]",
    miniCardClass:
      "bg-black/32 backdrop-blur-md border-slate-300/22 text-white hover:bg-black/48",
    miniPriceClass: "text-rose-300",
    drawerTagClass: "text-[#ff7a86]",
    ctaClass: "bg-gradient-to-r from-[#E11D2E] to-[#0284c7] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#ff3b4c]",
    dotColor: "#38BDF8",
    isDarkCard: true,
  },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    return DEPARTMENT_THEMES[theme as DepartmentColorTheme];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
