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
 * Modern Multi-Color Editorial Bento Department Themes
 * Balanced mix of crisp architectural pastel-tinted light surfaces and
 * rich signature accent cards (Crimson Studio & Electric Cobalt) built to pop
 * cleanly off Ash Gray (#eef0f5) / Studio White backgrounds.
 */
export const DEPARTMENT_THEMES: Record<DepartmentColorTheme, DepartmentThemeSpec> = {
  "crimson-ember": {
    key: "crimson-ember",
    label: "Crimson Studio",
    swatch: "linear-gradient(135deg, #D91A1A, #7F1219)",
    cardBg: "bg-gradient-to-br from-[#c8181f] via-[#9e1219] to-[#5e0b11]",
    borderClass:
      "border-[#e0242c]/60 hover:border-[#ff6b72] shadow-[0_18px_38px_-14px_rgba(217,26,26,0.45)] hover:shadow-[0_26px_48px_-14px_rgba(217,26,26,0.58)]",
    topAccentBar: "from-white/90 via-[#ff9ca2] to-[#D91A1A]",
    orbColor: "rgba(255, 255, 255, 0.16)",
    badgeClass: "bg-white text-[#9e1219] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-rose-100/90",
    arrowClass: "text-white/80 group-hover:text-white",
    miniCardClass: "bg-white/95 border-white/60 text-[#0b0d12]",
    miniPriceClass: "text-[#B41C1C]",
    drawerTagClass: "text-[#ff8b92]",
    ctaClass: "bg-white hover:bg-rose-50 text-[#9e1219]",
    miniHoverBorder: "hover:border-white",
    dotColor: "#ff6b72",
    isDarkCard: true,
  },
  "cyber-cyan": {
    key: "cyber-cyan",
    label: "Arctic Sky Blue",
    swatch: "linear-gradient(135deg, #0284C7, #BAE6FD)",
    cardBg: "bg-gradient-to-br from-[#f0f9ff] via-[#e0f2fe] to-[#cceafd]",
    borderClass:
      "border-sky-200/90 hover:border-sky-500 shadow-[0_12px_28px_-12px_rgba(2,132,199,0.2)] hover:shadow-[0_22px_40px_-14px_rgba(2,132,199,0.34)]",
    topAccentBar: "from-[#0284c7] via-[#38bdf8] to-sky-200",
    orbColor: "rgba(14, 165, 233, 0.2)",
    badgeClass: "bg-[#0284c7] text-white shadow-xs",
    skuBadgeClass: "bg-white/85 border-sky-200 text-sky-900",
    titleClass: "text-[#082f49]",
    descClass: "text-sky-900/75",
    arrowClass: "text-sky-700 group-hover:text-[#0284c7]",
    miniCardClass: "bg-white border-sky-200/80 text-[#082f49]",
    miniPriceClass: "text-[#0284c7]",
    drawerTagClass: "text-sky-300",
    ctaClass: "bg-sky-500 hover:bg-sky-400 text-[#04121f]",
    miniHoverBorder: "hover:border-sky-500",
    dotColor: "#0EA5E9",
    isDarkCard: false,
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Indigo Studio",
    swatch: "linear-gradient(135deg, #4F46E5, #C7D2FE)",
    cardBg: "bg-gradient-to-br from-[#eef2ff] via-[#e0e7ff] to-[#d2dafe]",
    borderClass:
      "border-indigo-200/90 hover:border-indigo-500 shadow-[0_12px_28px_-12px_rgba(79,70,229,0.18)] hover:shadow-[0_22px_40px_-14px_rgba(79,70,229,0.32)]",
    topAccentBar: "from-[#4f46e5] via-[#818cf8] to-indigo-200",
    orbColor: "rgba(99, 102, 241, 0.2)",
    badgeClass: "bg-[#4338ca] text-white shadow-xs",
    skuBadgeClass: "bg-white/85 border-indigo-200 text-indigo-950",
    titleClass: "text-[#1e1b4b]",
    descClass: "text-indigo-950/75",
    arrowClass: "text-indigo-700 group-hover:text-[#4338ca]",
    miniCardClass: "bg-white border-indigo-200/80 text-[#1e1b4b]",
    miniPriceClass: "text-[#4338ca]",
    drawerTagClass: "text-indigo-300",
    ctaClass: "bg-indigo-500 hover:bg-indigo-400 text-white",
    miniHoverBorder: "hover:border-indigo-500",
    dotColor: "#6366F1",
    isDarkCard: false,
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Warm Solar Gold",
    swatch: "linear-gradient(135deg, #D97706, #FDE68A)",
    cardBg: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fde68a]/80",
    borderClass:
      "border-amber-300/80 hover:border-amber-500 shadow-[0_12px_28px_-12px_rgba(217,119,6,0.2)] hover:shadow-[0_22px_40px_-14px_rgba(217,119,6,0.34)]",
    topAccentBar: "from-[#d97706] via-[#f59e0b] to-amber-200",
    orbColor: "rgba(245, 158, 11, 0.22)",
    badgeClass: "bg-[#b45309] text-white shadow-xs",
    skuBadgeClass: "bg-white/85 border-amber-300 text-amber-950",
    titleClass: "text-[#451a03]",
    descClass: "text-amber-950/75",
    arrowClass: "text-amber-800 group-hover:text-[#b45309]",
    miniCardClass: "bg-white border-amber-200/90 text-[#451a03]",
    miniPriceClass: "text-[#b45309]",
    drawerTagClass: "text-amber-300",
    ctaClass: "bg-amber-400 hover:bg-amber-300 text-[#120d06]",
    miniHoverBorder: "hover:border-amber-500",
    dotColor: "#F59E0B",
    isDarkCard: false,
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Emerald Mint",
    swatch: "linear-gradient(135deg, #059669, #A7F3D0)",
    cardBg: "bg-gradient-to-br from-[#ecfdf5] via-[#d1fae5] to-[#b5f2d8]",
    borderClass:
      "border-emerald-200/90 hover:border-emerald-500 shadow-[0_12px_28px_-12px_rgba(5,150,105,0.18)] hover:shadow-[0_22px_40px_-14px_rgba(5,150,105,0.32)]",
    topAccentBar: "from-[#059669] via-[#34d399] to-emerald-200",
    orbColor: "rgba(16, 185, 129, 0.2)",
    badgeClass: "bg-[#047857] text-white shadow-xs",
    skuBadgeClass: "bg-white/85 border-emerald-200 text-emerald-950",
    titleClass: "text-[#064e3b]",
    descClass: "text-emerald-950/75",
    arrowClass: "text-emerald-700 group-hover:text-[#047857]",
    miniCardClass: "bg-white border-emerald-200/80 text-[#064e3b]",
    miniPriceClass: "text-[#047857]",
    drawerTagClass: "text-emerald-300",
    ctaClass: "bg-emerald-500 hover:bg-emerald-400 text-[#04140c]",
    miniHoverBorder: "hover:border-emerald-500",
    dotColor: "#10B981",
    isDarkCard: false,
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Electric Cobalt",
    swatch: "linear-gradient(135deg, #0369A1, #0A1E36)",
    cardBg: "bg-gradient-to-br from-[#0e345a] via-[#0a2342] to-[#061529]",
    borderClass:
      "border-sky-400/45 hover:border-sky-300 shadow-[0_18px_38px_-14px_rgba(10,35,66,0.5)] hover:shadow-[0_26px_48px_-14px_rgba(14,165,233,0.45)]",
    topAccentBar: "from-[#38bdf8] via-[#0ea5e9] to-white/70",
    orbColor: "rgba(56, 189, 248, 0.22)",
    badgeClass: "bg-[#38bdf8] text-[#041424] shadow-sm",
    skuBadgeClass: "bg-white/12 border-sky-300/30 text-sky-100",
    titleClass: "text-white",
    descClass: "text-sky-100/85",
    arrowClass: "text-sky-300 group-hover:text-white",
    miniCardClass: "bg-white/95 border-sky-200/50 text-[#061529]",
    miniPriceClass: "text-[#0369a1]",
    drawerTagClass: "text-sky-300",
    ctaClass: "bg-[#38bdf8] hover:bg-sky-300 text-[#041424]",
    miniHoverBorder: "hover:border-sky-300",
    dotColor: "#38BDF8",
    isDarkCard: true,
  },
  "rose-plasma": {
    key: "rose-plasma",
    label: "Coral Rose",
    swatch: "linear-gradient(135deg, #E11D48, #FECDD3)",
    cardBg: "bg-gradient-to-br from-[#fff1f2] via-[#ffe4e6] to-[#ffd2d7]",
    borderClass:
      "border-rose-200/90 hover:border-[#D91A1A] shadow-[0_12px_28px_-12px_rgba(225,29,72,0.18)] hover:shadow-[0_22px_40px_-14px_rgba(217,26,26,0.3)]",
    topAccentBar: "from-[#D91A1A] via-[#fb7185] to-rose-200",
    orbColor: "rgba(225, 29, 72, 0.18)",
    badgeClass: "bg-[#D91A1A] text-white shadow-xs",
    skuBadgeClass: "bg-white/85 border-rose-200 text-rose-950",
    titleClass: "text-[#4c0519]",
    descClass: "text-rose-950/75",
    arrowClass: "text-rose-700 group-hover:text-[#D91A1A]",
    miniCardClass: "bg-white border-rose-200/80 text-[#4c0519]",
    miniPriceClass: "text-[#D91A1A]",
    drawerTagClass: "text-rose-300",
    ctaClass: "bg-[#D91A1A] hover:bg-[#ff2636] text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#E11D48",
    isDarkCard: false,
  },
  "teal-matrix": {
    key: "teal-matrix",
    label: "Titanium Ash",
    swatch: "linear-gradient(135deg, #334155, #E2E8F0)",
    cardBg: "bg-gradient-to-br from-[#ffffff] via-[#f1f5f9] to-[#e2e8f0]",
    borderClass:
      "border-slate-300/90 hover:border-[#0b0d12] shadow-[0_12px_28px_-12px_rgba(15,23,42,0.12)] hover:shadow-[0_22px_40px_-14px_rgba(15,23,42,0.24)]",
    topAccentBar: "from-[#0b0d12] via-[#D91A1A] to-slate-300",
    orbColor: "rgba(15, 23, 42, 0.08)",
    badgeClass: "bg-[#0b0d12] text-white shadow-xs",
    skuBadgeClass: "bg-white border-slate-300 text-slate-800",
    titleClass: "text-[#0b0d12]",
    descClass: "text-slate-600",
    arrowClass: "text-slate-600 group-hover:text-[#D91A1A]",
    miniCardClass: "bg-white border-slate-200 text-[#0b0d12]",
    miniPriceClass: "text-[#D91A1A]",
    drawerTagClass: "text-slate-200",
    ctaClass: "bg-[#D91A1A] hover:bg-[#ff2636] text-white",
    miniHoverBorder: "hover:border-[#0b0d12]",
    dotColor: "#0F172A",
    isDarkCard: false,
  },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    return DEPARTMENT_THEMES[theme as DepartmentColorTheme];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
