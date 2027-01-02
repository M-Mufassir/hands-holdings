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
    label: "Graphite Steel",
    swatch: "linear-gradient(135deg, #334155, #0F172A)",
    cardBg: "bg-gradient-to-br from-[#263247] via-[#19223a] to-[#0f1526]",
    borderClass:
      "border-slate-400/40 hover:border-slate-200 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.55)] hover:shadow-[0_26px_52px_-12px_rgba(148,163,184,0.4)]",
    topAccentBar: "from-[#94a3b8] via-white/80 to-[#475569]",
    orbColor: "rgba(203, 213, 225, 0.22)",
    badgeClass: "bg-gradient-to-r from-[#94a3b8] to-[#64748b] text-[#0b1220] shadow-sm",
    skuBadgeClass: "bg-slate-300/15 border-slate-200/30 text-slate-100",
    titleClass: "text-white",
    descClass: "text-slate-300",
    arrowClass: "text-slate-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-slate-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-slate-200",
    drawerTagClass: "text-slate-300",
    ctaClass: "bg-gradient-to-r from-[#64748b] to-[#334155] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-slate-200",
    dotColor: "#CBD5E1",
    isDarkCard: true,
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Garnet Ember",
    swatch: "linear-gradient(135deg, #9F1239, #2a0a14)",
    cardBg: "bg-gradient-to-br from-[#5a1426] via-[#3a101f] to-[#1e0b14]",
    borderClass:
      "border-rose-400/40 hover:border-rose-300 shadow-[0_18px_40px_-14px_rgba(159,18,57,0.45)] hover:shadow-[0_26px_52px_-12px_rgba(251,113,133,0.5)]",
    topAccentBar: "from-[#fb7185] via-[#fda4af] to-[#be123c]",
    orbColor: "rgba(251, 113, 133, 0.25)",
    badgeClass: "bg-gradient-to-r from-[#fb7185] to-[#e11d48] text-white shadow-sm",
    skuBadgeClass: "bg-rose-300/15 border-rose-200/30 text-rose-100",
    titleClass: "text-white",
    descClass: "text-rose-100/85",
    arrowClass: "text-rose-200 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-rose-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-rose-200",
    drawerTagClass: "text-rose-300",
    ctaClass: "bg-gradient-to-r from-[#e11d48] to-[#9f1239] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-rose-200",
    dotColor: "#FDA4AF",
    isDarkCard: true,
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Deep Teal",
    swatch: "linear-gradient(135deg, #0E7490, #082f3a)",
    cardBg: "bg-gradient-to-br from-[#0c4a5a] via-[#0a3442] to-[#07202c]",
    borderClass:
      "border-cyan-400/40 hover:border-cyan-300 shadow-[0_18px_40px_-14px_rgba(14,116,144,0.45)] hover:shadow-[0_26px_52px_-12px_rgba(34,211,238,0.5)]",
    topAccentBar: "from-[#22d3ee] via-[#a5f3fc] to-[#0891b2]",
    orbColor: "rgba(34, 211, 238, 0.24)",
    badgeClass: "bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] text-[#04202a] shadow-sm",
    skuBadgeClass: "bg-cyan-300/15 border-cyan-200/30 text-cyan-100",
    titleClass: "text-white",
    descClass: "text-cyan-100/85",
    arrowClass: "text-cyan-200 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-cyan-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-cyan-200",
    drawerTagClass: "text-cyan-300",
    ctaClass: "bg-gradient-to-r from-[#06b6d4] to-[#0e7490] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-200",
    dotColor: "#67E8F9",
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
    const selected = theme as DepartmentColorTheme;
    const accentFamily: Partial<Record<DepartmentColorTheme, DepartmentColorTheme>> = {
      "amber-solar": "crimson-ember",
      "rose-plasma": "crimson-ember",
      "emerald-volt": "cyber-cyan",
      "cobalt-tech": "cyber-cyan",
      "teal-matrix": "royal-violet",
    };
    return DEPARTMENT_THEMES[accentFamily[selected] || selected];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
