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
 * All 8 Department Bento Card presets strictly adhere to the official Hands Holding Brand Gradient Palette:
 * Crimson scale: #D91A1A -> #B41C1C -> #8F1D1E -> #6B1F20 -> #462022 -> #212224
 * Monochrome neutral scale: #FFFFFF -> #BFBFBF -> #7F7F7F -> #262626 -> #000000
 */
export const DEPARTMENT_THEMES: Record<DepartmentColorTheme, DepartmentThemeSpec> = {
  "crimson-ember": {
    key: "crimson-ember",
    label: "Crimson Flame",
    swatch: "linear-gradient(135deg, #D91A1A, #6B1F20)",
    cardBg: "bg-gradient-to-br from-[#8F1D1E] via-[#6B1F20] to-[#212224]",
    borderClass:
      "border-[#D91A1A]/55 hover:border-[#D91A1A] shadow-[0_14px_34px_-16px_rgba(217,26,26,0.5)]",
    topAccentBar: "from-[#D91A1A] via-[#B41C1C] to-transparent",
    orbColor: "rgba(217, 26, 26, 0.38)",
    badgeClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] text-white shadow-sm shadow-black/40",
    skuBadgeClass: "bg-white/12 border-white/20 text-[#FFFFFF]",
    drawerTagClass: "text-[#ff8f8f]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#D91A1A",
  },
  "cyber-cyan": {
    key: "cyber-cyan",
    label: "Carbon Crimson",
    swatch: "linear-gradient(135deg, #212224, #462022)",
    cardBg: "bg-gradient-to-br from-[#212224] via-[#2B1B1D] to-[#462022]",
    borderClass:
      "border-[#BFBFBF]/25 hover:border-[#D91A1A]/80 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.6)]",
    topAccentBar: "from-[#D91A1A] via-[#8F1D1E] to-transparent",
    orbColor: "rgba(143, 29, 30, 0.38)",
    badgeClass:
      "bg-gradient-to-r from-[#B41C1C] to-[#8F1D1E] text-white shadow-sm shadow-black/40",
    skuBadgeClass: "bg-white/10 border-[#BFBFBF]/25 text-[#E5E5E6]",
    drawerTagClass: "text-[#ff9c9c]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#8F1D1E] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#B41C1C]",
    dotColor: "#B41C1C",
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Deep Oxblood",
    swatch: "linear-gradient(135deg, #6B1F20, #212224)",
    cardBg: "bg-gradient-to-br from-[#6B1F20] via-[#462022] to-[#212224]",
    borderClass:
      "border-[#B41C1C]/45 hover:border-[#D91A1A] shadow-[0_14px_34px_-16px_rgba(107,31,32,0.55)]",
    topAccentBar: "from-[#FFFFFF]/80 via-[#D91A1A] to-transparent",
    orbColor: "rgba(180, 28, 28, 0.34)",
    badgeClass:
      "bg-gradient-to-r from-[#212224] to-[#0D0D0E] border border-white/15 text-white shadow-sm",
    skuBadgeClass: "bg-black/30 border-white/18 text-[#FFFFFF]",
    drawerTagClass: "text-[#ffd2d2]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#8F1D1E]",
    dotColor: "#D91A1A",
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Matte Charcoal",
    swatch: "linear-gradient(135deg, #262626, #000000)",
    cardBg: "bg-gradient-to-br from-[#262626] via-[#212224] to-[#0B0B0C]",
    borderClass:
      "border-[#7F7F7F]/40 hover:border-[#D91A1A]/85 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.65)]",
    topAccentBar: "from-[#BFBFBF] via-[#7F7F7F] to-transparent",
    orbColor: "rgba(127, 127, 127, 0.25)",
    badgeClass:
      "bg-gradient-to-r from-[#462022] to-[#6B1F20] border border-[#D91A1A]/40 text-white shadow-sm",
    skuBadgeClass: "bg-white/10 border-white/20 text-[#BFBFBF]",
    drawerTagClass: "text-[#BFBFBF]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#7F7F7F]",
    dotColor: "#BFBFBF",
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Garnet Shadow",
    swatch: "linear-gradient(135deg, #462022, #000000)",
    cardBg: "bg-gradient-to-br from-[#462022] via-[#212224] to-[#0D0D0E]",
    borderClass:
      "border-[#8F1D1E]/50 hover:border-[#D91A1A] shadow-[0_14px_34px_-16px_rgba(70,32,34,0.6)]",
    topAccentBar: "from-[#D91A1A] via-[#6B1F20] to-transparent",
    orbColor: "rgba(217, 26, 26, 0.3)",
    badgeClass:
      "bg-gradient-to-r from-[#8F1D1E] to-[#6B1F20] text-white shadow-sm shadow-black/40",
    skuBadgeClass: "bg-white/10 border-white/18 text-[#E5E5E6]",
    drawerTagClass: "text-[#ff9c9c]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#8F1D1E] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#D91A1A",
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Jet Black Stealth",
    swatch: "linear-gradient(135deg, #0D0D0E, #212224)",
    cardBg: "bg-gradient-to-br from-[#121214] via-[#212224] to-[#2F1A1B]",
    borderClass:
      "border-[#7F7F7F]/35 hover:border-[#D91A1A]/85 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.7)]",
    topAccentBar: "from-[#D91A1A] via-[#462022] to-transparent",
    orbColor: "rgba(107, 31, 32, 0.35)",
    badgeClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#8F1D1E] text-white shadow-sm shadow-black/50",
    skuBadgeClass: "bg-white/10 border-[#7F7F7F]/35 text-[#FFFFFF]",
    drawerTagClass: "text-[#ff8f8f]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#D91A1A",
  },
  "rose-plasma": {
    key: "rose-plasma",
    label: "Ruby Crimson",
    swatch: "linear-gradient(135deg, #B41C1C, #462022)",
    cardBg: "bg-gradient-to-br from-[#B41C1C] via-[#8F1D1E] to-[#462022]",
    borderClass:
      "border-[#D91A1A]/65 hover:border-white/75 shadow-[0_14px_34px_-16px_rgba(180,28,28,0.55)]",
    topAccentBar: "from-white/85 via-[#D91A1A] to-transparent",
    orbColor: "rgba(217, 26, 26, 0.42)",
    badgeClass:
      "bg-[#212224]/90 border border-white/20 text-white shadow-sm",
    skuBadgeClass: "bg-black/28 border-white/22 text-white",
    drawerTagClass: "text-[#ffd6d6]",
    ctaClass:
      "bg-gradient-to-r from-[#212224] to-[#000000] hover:from-[#D91A1A] hover:to-[#B41C1C] border border-white/20 text-white",
    miniHoverBorder: "hover:border-[#B41C1C]",
    dotColor: "#FFFFFF",
  },
  "teal-matrix": {
    key: "teal-matrix",
    label: "Graphite Garnet",
    swatch: "linear-gradient(135deg, #462022, #212224)",
    cardBg: "bg-gradient-to-br from-[#212224] via-[#3A1E20] to-[#6B1F20]",
    borderClass:
      "border-[#BFBFBF]/25 hover:border-[#D91A1A]/85 shadow-[0_14px_34px_-16px_rgba(33,34,36,0.65)]",
    topAccentBar: "from-[#B41C1C] via-[#BFBFBF]/50 to-transparent",
    orbColor: "rgba(180, 28, 28, 0.34)",
    badgeClass:
      "bg-gradient-to-r from-[#6B1F20] to-[#462022] border border-white/15 text-white shadow-sm",
    skuBadgeClass: "bg-white/10 border-white/18 text-[#E5E5E6]",
    drawerTagClass: "text-[#ff9c9c]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#B41C1C",
  },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    return DEPARTMENT_THEMES[theme as DepartmentColorTheme];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
