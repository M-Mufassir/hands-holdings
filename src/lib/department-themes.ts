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
 * Department treatments resolve to three coordinated storefront accents:
 * crimson, cyan, and graphite. Legacy theme keys remain valid for saved content.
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
    swatch: "linear-gradient(135deg, #d71920, #1c1113)",
    cardBg: "bg-gradient-to-br from-[#27181b] via-[#1c1113] to-[#120c0d]",
    borderClass:
      "border-sky-400/45 hover:border-cyan-300 shadow-[0_18px_40px_-14px_rgba(215,25,32,0.42)] hover:shadow-[0_26px_52px_-12px_rgba(255,107,112,0.55)]",
    topAccentBar: "from-[#ff6b70] via-cyan-200 to-[#d71920]",
    orbColor: "rgba(255, 107, 112, 0.26)",
    badgeClass: "bg-gradient-to-r from-[#ff6b70] to-[#d71920] text-[#120c0d] shadow-sm",
    skuBadgeClass: "bg-sky-400/15 border-sky-300/35 text-sky-100",
    titleClass: "text-white",
    descClass: "text-sky-100/85",
    arrowClass: "text-sky-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-sky-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-sky-200",
    drawerTagClass: "text-sky-300",
    ctaClass: "bg-gradient-to-r from-[#d71920] to-[#d71920] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-300",
    dotColor: "#ff6b70",
    isDarkCard: true,
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Graphite Steel",
    swatch: "linear-gradient(135deg, #38272a, #120c0d)",
    cardBg: "bg-gradient-to-br from-[#27181b] via-[#1c1113] to-[#120c0d]",
    borderClass:
      "border-slate-400/40 hover:border-slate-200 shadow-[0_18px_40px_-14px_rgba(18,12,13,0.55)] hover:shadow-[0_26px_52px_-12px_rgba(176,167,168,0.4)]",
    topAccentBar: "from-[#b0a7a8] via-white/80 to-[#5c4f51]",
    orbColor: "rgba(214, 208, 208, 0.22)",
    badgeClass: "bg-gradient-to-r from-[#b0a7a8] to-[#877c7d] text-[#120c0d] shadow-sm",
    skuBadgeClass: "bg-slate-300/15 border-slate-200/30 text-slate-100",
    titleClass: "text-white",
    descClass: "text-slate-300",
    arrowClass: "text-slate-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-slate-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-slate-200",
    drawerTagClass: "text-slate-300",
    ctaClass: "bg-gradient-to-r from-[#877c7d] to-[#38272a] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-slate-200",
    dotColor: "#d6d0d0",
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
    swatch: "linear-gradient(135deg, #d71920, #120c0d)",
    cardBg: "bg-gradient-to-br from-[#27181b] via-[#1c1113] to-[#120c0d]",
    borderClass:
      "border-cyan-400/40 hover:border-cyan-300 shadow-[0_18px_40px_-14px_rgba(215,25,32,0.45)] hover:shadow-[0_26px_52px_-12px_rgba(215,25,32,0.5)]",
    topAccentBar: "from-[#d71920] via-[#d6d0d0] to-[#d71920]",
    orbColor: "rgba(215, 25, 32, 0.24)",
    badgeClass: "bg-gradient-to-r from-[#d71920] to-[#d71920] text-[#120c0d] shadow-sm",
    skuBadgeClass: "bg-cyan-300/15 border-cyan-200/30 text-cyan-100",
    titleClass: "text-white",
    descClass: "text-cyan-100/85",
    arrowClass: "text-cyan-200 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-cyan-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-cyan-200",
    drawerTagClass: "text-cyan-300",
    ctaClass: "bg-gradient-to-r from-[#d71920] to-[#d71920] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-200",
    dotColor: "#ff6b70",
    isDarkCard: true,
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Steel Cyan Metallic",
    swatch: "linear-gradient(135deg, #d71920, #27181b)",
    cardBg: "bg-gradient-to-br from-[#27181b] via-[#1c1113] to-[#120c0d]",
    borderClass:
      "border-cyan-400/45 hover:border-cyan-300 shadow-[0_18px_40px_-14px_rgba(215,25,32,0.42)] hover:shadow-[0_26px_52px_-12px_rgba(215,25,32,0.52)]",
    topAccentBar: "from-[#d71920] via-white/80 to-[#d71920]",
    orbColor: "rgba(215, 25, 32, 0.24)",
    badgeClass: "bg-gradient-to-r from-[#d71920] to-[#d71920] text-[#120c0d] shadow-sm",
    skuBadgeClass: "bg-cyan-400/18 border-cyan-300/35 text-cyan-100",
    titleClass: "text-white",
    descClass: "text-cyan-100/85",
    arrowClass: "text-cyan-300 group-hover:text-white",
    miniCardClass:
      "bg-black/28 backdrop-blur-md border-cyan-200/22 text-white hover:bg-black/42",
    miniPriceClass: "text-cyan-200",
    drawerTagClass: "text-cyan-300",
    ctaClass: "bg-gradient-to-r from-[#d71920] to-[#d71920] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-cyan-300",
    dotColor: "#d71920",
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
    swatch: "linear-gradient(135deg, #38272a, #120c0d)",
    cardBg: "bg-gradient-to-br from-[#27181b] via-[#1c1113] to-[#120c0d]",
    borderClass:
      "border-slate-400/40 hover:border-[#ff3b4c] shadow-[0_18px_40px_-14px_rgba(18,12,13,0.55)] hover:shadow-[0_26px_52px_-12px_rgba(225,29,46,0.42)]",
    topAccentBar: "from-[#ff3b4c] via-sky-400 to-slate-300",
    orbColor: "rgba(176, 167, 168, 0.2)",
    badgeClass: "bg-gradient-to-r from-[#E11D2E] to-[#B41422] text-white shadow-sm",
    skuBadgeClass: "bg-white/12 border-slate-300/30 text-slate-100",
    titleClass: "text-white",
    descClass: "text-slate-300",
    arrowClass: "text-slate-300 group-hover:text-[#ff6b78]",
    miniCardClass:
      "bg-black/32 backdrop-blur-md border-slate-300/22 text-white hover:bg-black/48",
    miniPriceClass: "text-rose-300",
    drawerTagClass: "text-[#ff7a86]",
    ctaClass: "bg-gradient-to-r from-[#E11D2E] to-[#d71920] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#ff3b4c]",
    dotColor: "#ff6b70",
    isDarkCard: true,
  },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

const DEPARTMENT_ACCENT_FAMILY: Partial<Record<DepartmentColorTheme, DepartmentColorTheme>> = {
  "amber-solar": "crimson-ember",
  "rose-plasma": "crimson-ember",
  "emerald-volt": "cyber-cyan",
  "cobalt-tech": "cyber-cyan",
  "teal-matrix": "royal-violet",
};

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    const selected = theme as DepartmentColorTheme;
    return DEPARTMENT_THEMES[DEPARTMENT_ACCENT_FAMILY[selected] || selected];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
