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
 * Each saved department theme renders its own colour.
 */
export const DEPARTMENT_THEMES: Record<DepartmentColorTheme, DepartmentThemeSpec> = {
  "crimson-ember": {
    key: "crimson-ember",
    label: "Crimson",
    swatch: "linear-gradient(135deg, #c01826, #3d0a10)",
    cardBg: "bg-gradient-to-br from-[#c01826] via-[#86101c] to-[#3d0a10]",
    borderClass: "border-white/15 hover:border-[#ff5c68] shadow-[0_18px_40px_-18px_#c01826] hover:shadow-[0_28px_56px_-18px_#c01826]",
    topAccentBar: "from-[#ff5c68] via-white/90 to-[#c01826]",
    orbColor: "#ff5c6845",
    badgeClass: "bg-white text-[#86101c] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#ffd5d8]",
    arrowClass: "text-[#ffd5d8] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#ffd5d8]",
    drawerTagClass: "text-[#ff5c68]",
    ctaClass: "bg-white text-[#3d0a10] hover:bg-[#ffd5d8]",
    miniHoverBorder: "hover:border-[#ff5c68]",
    dotColor: "#ff5c68",
    isDarkCard: true,
  },
  "cyber-cyan": {
    key: "cyber-cyan",
    label: "Azure Blue",
    swatch: "linear-gradient(135deg, #0a6cc4, #081f3d)",
    cardBg: "bg-gradient-to-br from-[#0a6cc4] via-[#0a4580] to-[#081f3d]",
    borderClass: "border-white/15 hover:border-[#4cc2ff] shadow-[0_18px_40px_-18px_#0a6cc4] hover:shadow-[0_28px_56px_-18px_#0a6cc4]",
    topAccentBar: "from-[#4cc2ff] via-white/90 to-[#0a6cc4]",
    orbColor: "#4cc2ff45",
    badgeClass: "bg-white text-[#0a4580] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#d3efff]",
    arrowClass: "text-[#d3efff] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#d3efff]",
    drawerTagClass: "text-[#4cc2ff]",
    ctaClass: "bg-white text-[#081f3d] hover:bg-[#d3efff]",
    miniHoverBorder: "hover:border-[#4cc2ff]",
    dotColor: "#4cc2ff",
    isDarkCard: true,
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Violet",
    swatch: "linear-gradient(135deg, #6b39c6, #1e1040)",
    cardBg: "bg-gradient-to-br from-[#6b39c6] via-[#45248a] to-[#1e1040]",
    borderClass: "border-white/15 hover:border-[#b996ff] shadow-[0_18px_40px_-18px_#6b39c6] hover:shadow-[0_28px_56px_-18px_#6b39c6]",
    topAccentBar: "from-[#b996ff] via-white/90 to-[#6b39c6]",
    orbColor: "#b996ff45",
    badgeClass: "bg-white text-[#45248a] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#e9ddff]",
    arrowClass: "text-[#e9ddff] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#e9ddff]",
    drawerTagClass: "text-[#b996ff]",
    ctaClass: "bg-white text-[#1e1040] hover:bg-[#e9ddff]",
    miniHoverBorder: "hover:border-[#b996ff]",
    dotColor: "#b996ff",
    isDarkCard: true,
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Solar Amber",
    swatch: "linear-gradient(135deg, #b86a08, #361c06)",
    cardBg: "bg-gradient-to-br from-[#b86a08] via-[#7d4207] to-[#361c06]",
    borderClass: "border-white/15 hover:border-[#ffc24b] shadow-[0_18px_40px_-18px_#b86a08] hover:shadow-[0_28px_56px_-18px_#b86a08]",
    topAccentBar: "from-[#ffc24b] via-white/90 to-[#b86a08]",
    orbColor: "#ffc24b45",
    badgeClass: "bg-white text-[#7d4207] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#ffeac2]",
    arrowClass: "text-[#ffeac2] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#ffeac2]",
    drawerTagClass: "text-[#ffc24b]",
    ctaClass: "bg-white text-[#361c06] hover:bg-[#ffeac2]",
    miniHoverBorder: "hover:border-[#ffc24b]",
    dotColor: "#ffc24b",
    isDarkCard: true,
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Emerald",
    swatch: "linear-gradient(135deg, #0d8a55, #062a1c)",
    cardBg: "bg-gradient-to-br from-[#0d8a55] via-[#0a5a3a] to-[#062a1c]",
    borderClass: "border-white/15 hover:border-[#4be3a0] shadow-[0_18px_40px_-18px_#0d8a55] hover:shadow-[0_28px_56px_-18px_#0d8a55]",
    topAccentBar: "from-[#4be3a0] via-white/90 to-[#0d8a55]",
    orbColor: "#4be3a045",
    badgeClass: "bg-white text-[#0a5a3a] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#d0f8e5]",
    arrowClass: "text-[#d0f8e5] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#d0f8e5]",
    drawerTagClass: "text-[#4be3a0]",
    ctaClass: "bg-white text-[#062a1c] hover:bg-[#d0f8e5]",
    miniHoverBorder: "hover:border-[#4be3a0]",
    dotColor: "#4be3a0",
    isDarkCard: true,
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Cobalt",
    swatch: "linear-gradient(135deg, #3347d6, #101544)",
    cardBg: "bg-gradient-to-br from-[#3347d6] via-[#222f94] to-[#101544]",
    borderClass: "border-white/15 hover:border-[#8c9cff] shadow-[0_18px_40px_-18px_#3347d6] hover:shadow-[0_28px_56px_-18px_#3347d6]",
    topAccentBar: "from-[#8c9cff] via-white/90 to-[#3347d6]",
    orbColor: "#8c9cff45",
    badgeClass: "bg-white text-[#222f94] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#dde2ff]",
    arrowClass: "text-[#dde2ff] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#dde2ff]",
    drawerTagClass: "text-[#8c9cff]",
    ctaClass: "bg-white text-[#101544] hover:bg-[#dde2ff]",
    miniHoverBorder: "hover:border-[#8c9cff]",
    dotColor: "#8c9cff",
    isDarkCard: true,
  },
  "rose-plasma": {
    key: "rose-plasma",
    label: "Rose",
    swatch: "linear-gradient(135deg, #c31d6b, #3c0821)",
    cardBg: "bg-gradient-to-br from-[#c31d6b] via-[#861249] to-[#3c0821]",
    borderClass: "border-white/15 hover:border-[#ff74b0] shadow-[0_18px_40px_-18px_#c31d6b] hover:shadow-[0_28px_56px_-18px_#c31d6b]",
    topAccentBar: "from-[#ff74b0] via-white/90 to-[#c31d6b]",
    orbColor: "#ff74b045",
    badgeClass: "bg-white text-[#861249] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#ffd9ea]",
    arrowClass: "text-[#ffd9ea] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#ffd9ea]",
    drawerTagClass: "text-[#ff74b0]",
    ctaClass: "bg-white text-[#3c0821] hover:bg-[#ffd9ea]",
    miniHoverBorder: "hover:border-[#ff74b0]",
    dotColor: "#ff74b0",
    isDarkCard: true,
  },
  "teal-matrix": {
    key: "teal-matrix",
    label: "Teal",
    swatch: "linear-gradient(135deg, #0a7f8a, #05262c)",
    cardBg: "bg-gradient-to-br from-[#0a7f8a] via-[#08525c] to-[#05262c]",
    borderClass: "border-white/15 hover:border-[#45dbe6] shadow-[0_18px_40px_-18px_#0a7f8a] hover:shadow-[0_28px_56px_-18px_#0a7f8a]",
    topAccentBar: "from-[#45dbe6] via-white/90 to-[#0a7f8a]",
    orbColor: "#45dbe645",
    badgeClass: "bg-white text-[#08525c] shadow-sm",
    skuBadgeClass: "bg-black/25 border-white/25 text-white",
    titleClass: "text-white",
    descClass: "text-[#d2f8fb]",
    arrowClass: "text-[#d2f8fb] group-hover:text-white",
    miniCardClass: "bg-black/25 backdrop-blur-md border-white/18 text-white hover:bg-black/40",
    miniPriceClass: "text-[#d2f8fb]",
    drawerTagClass: "text-[#45dbe6]",
    ctaClass: "bg-white text-[#05262c] hover:bg-[#d2f8fb]",
    miniHoverBorder: "hover:border-[#45dbe6]",
    dotColor: "#45dbe6",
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
