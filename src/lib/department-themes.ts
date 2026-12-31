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
  "crimson-ember": { key: "crimson-ember", label: "Red", swatch: "#d61f2c", cardBg: "bg-[#d61f2c] text-white", borderClass: "border-transparent", topAccentBar: "", orbColor: "#d61f2c", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-white", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#d61f2c" },
  "cyber-cyan": { key: "cyber-cyan", label: "Cobalt", swatch: "#2346c9", cardBg: "bg-[#2346c9] text-white", borderClass: "border-transparent", topAccentBar: "", orbColor: "#2346c9", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-white", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#2346c9" },
  "royal-violet": { key: "royal-violet", label: "Violet", swatch: "#6d3fd1", cardBg: "bg-[#6d3fd1] text-white", borderClass: "border-transparent", topAccentBar: "", orbColor: "#6d3fd1", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-white", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#6d3fd1" },
  "amber-solar": { key: "amber-solar", label: "Yellow", swatch: "#ffc61a", cardBg: "bg-[#ffc61a] text-ink", borderClass: "border-transparent", topAccentBar: "", orbColor: "#ffc61a", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-ink", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#ffc61a" },
  "emerald-volt": { key: "emerald-volt", label: "Green", swatch: "#07806f", cardBg: "bg-[#07806f] text-white", borderClass: "border-transparent", topAccentBar: "", orbColor: "#07806f", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-white", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#07806f" },
  "cobalt-tech": { key: "cobalt-tech", label: "Navy", swatch: "#14213d", cardBg: "bg-[#14213d] text-white", borderClass: "border-transparent", topAccentBar: "", orbColor: "#14213d", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-white", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#14213d" },
  "rose-plasma": { key: "rose-plasma", label: "Pink", swatch: "#c42a6b", cardBg: "bg-[#c42a6b] text-white", borderClass: "border-transparent", topAccentBar: "", orbColor: "#c42a6b", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-white", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#c42a6b" },
  "teal-matrix": { key: "teal-matrix", label: "Orange", swatch: "#ff8a3d", cardBg: "bg-[#ff8a3d] text-ink", borderClass: "border-transparent", topAccentBar: "", orbColor: "#ff8a3d", badgeClass: "bg-white text-ink", skuBadgeClass: "bg-white text-ink", drawerTagClass: "text-ink", ctaClass: "bg-white text-ink", miniHoverBorder: "hover:border-ink", dotColor: "#ff8a3d" },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    return DEPARTMENT_THEMES[theme as DepartmentColorTheme];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
