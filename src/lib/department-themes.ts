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
 * Disciplined Dark Obsidian × Hands Crimson × Metallic Hardware Bento Themes
 * Zero rainbow clashes — rich dark architectural surfaces accented cleanly with
 * Neon Crimson, Brushed Silver, Warm Amber, Steel Blue (Cooling), and Deep Garnet.
 */
export const DEPARTMENT_THEMES: Record<DepartmentColorTheme, DepartmentThemeSpec> = {
  "crimson-ember": {
    key: "crimson-ember",
    label: "Hands Crimson",
    swatch: "linear-gradient(135deg, #D91A1A, #461215)",
    cardBg: "bg-gradient-to-br from-[#2a0c10] via-[#150b0e] to-[#0b0c10]",
    borderClass:
      "border-[#D91A1A]/50 hover:border-[#FF2E38] shadow-[0_18px_40px_-14px_rgba(217,26,26,0.42)] hover:shadow-[0_24px_50px_-12px_rgba(255,46,56,0.58)]",
    topAccentBar: "from-[#FF2636] via-[#D91A1A] to-white/70",
    orbColor: "rgba(217, 26, 26, 0.44)",
    badgeClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] text-white shadow-md shadow-red-950/60",
    skuBadgeClass: "bg-white/10 border-white/20 text-white",
    drawerTagClass: "text-[#ff7a82]",
    ctaClass:
      "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#FF2636",
  },
  "cyber-cyan": {
    key: "cyber-cyan",
    label: "Arctic Steel (Cooling)",
    swatch: "linear-gradient(135deg, #0EA5E9, #0F172A)",
    cardBg: "bg-gradient-to-br from-[#0c1d2e] via-[#0e131c] to-[#090a0e]",
    borderClass:
      "border-sky-400/35 hover:border-sky-300/80 shadow-[0_18px_40px_-14px_rgba(14,165,233,0.28)] hover:shadow-[0_24px_50px_-12px_rgba(56,189,248,0.45)]",
    topAccentBar: "from-sky-400 via-white/80 to-sky-500/40",
    orbColor: "rgba(14, 165, 233, 0.32)",
    badgeClass: "bg-sky-500/90 text-[#04121f] font-extrabold shadow-md",
    skuBadgeClass: "bg-sky-400/15 border-sky-300/30 text-sky-100",
    drawerTagClass: "text-sky-300",
    ctaClass: "bg-sky-500 hover:bg-sky-400 text-[#04121f]",
    miniHoverBorder: "hover:border-sky-400",
    dotColor: "#38BDF8",
  },
  "royal-violet": {
    key: "royal-violet",
    label: "Carbon Onyx",
    swatch: "linear-gradient(135deg, #333742, #0D0E12)",
    cardBg: "bg-gradient-to-br from-[#1c1f28] via-[#12141a] to-[#090a0d]",
    borderClass:
      "border-white/15 hover:border-[#D91A1A]/75 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.72)] hover:shadow-[0_24px_50px_-12px_rgba(217,26,26,0.38)]",
    topAccentBar: "from-white/80 via-[#D91A1A] to-zinc-600",
    orbColor: "rgba(255, 255, 255, 0.14)",
    badgeClass: "bg-white text-[#08090c] shadow-md",
    skuBadgeClass: "bg-white/10 border-white/20 text-zinc-100",
    drawerTagClass: "text-zinc-200",
    ctaClass: "bg-white hover:bg-[#D91A1A] text-[#08090c] hover:text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#FFFFFF",
  },
  "amber-solar": {
    key: "amber-solar",
    label: "Ember Gold",
    swatch: "linear-gradient(135deg, #F59E0B, #291808)",
    cardBg: "bg-gradient-to-br from-[#24180c] via-[#15110d] to-[#0b0b0e]",
    borderClass:
      "border-amber-500/40 hover:border-amber-400/80 shadow-[0_18px_40px_-14px_rgba(245,158,11,0.28)] hover:shadow-[0_24px_50px_-12px_rgba(245,158,11,0.44)]",
    topAccentBar: "from-amber-400 via-[#D91A1A] to-amber-200/70",
    orbColor: "rgba(245, 158, 11, 0.3)",
    badgeClass: "bg-amber-400 text-[#120d06] shadow-md",
    skuBadgeClass: "bg-amber-400/15 border-amber-300/30 text-amber-100",
    drawerTagClass: "text-amber-300",
    ctaClass: "bg-amber-400 hover:bg-amber-300 text-[#120d06]",
    miniHoverBorder: "hover:border-amber-400",
    dotColor: "#FBBF24",
  },
  "emerald-volt": {
    key: "emerald-volt",
    label: "Circuit Slate",
    swatch: "linear-gradient(135deg, #16A34A, #0D1914)",
    cardBg: "bg-gradient-to-br from-[#0e1f18] via-[#0e1316] to-[#090a0d]",
    borderClass:
      "border-emerald-500/35 hover:border-emerald-400/75 shadow-[0_18px_40px_-14px_rgba(16,185,129,0.24)] hover:shadow-[0_24px_50px_-12px_rgba(52,211,153,0.4)]",
    topAccentBar: "from-emerald-400 via-white/70 to-emerald-500/30",
    orbColor: "rgba(16, 185, 129, 0.28)",
    badgeClass: "bg-emerald-500 text-[#04140c] shadow-md",
    skuBadgeClass: "bg-emerald-400/15 border-emerald-300/30 text-emerald-100",
    drawerTagClass: "text-emerald-300",
    ctaClass: "bg-emerald-500 hover:bg-emerald-400 text-[#04140c]",
    miniHoverBorder: "hover:border-emerald-400",
    dotColor: "#34D399",
  },
  "cobalt-tech": {
    key: "cobalt-tech",
    label: "Brushed Titanium",
    swatch: "linear-gradient(135deg, #64748B, #0F1218)",
    cardBg: "bg-gradient-to-br from-[#191f2b] via-[#11141c] to-[#090a0e]",
    borderClass:
      "border-slate-400/30 hover:border-[#FF2E38]/70 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.68)] hover:shadow-[0_24px_50px_-12px_rgba(217,26,26,0.36)]",
    topAccentBar: "from-slate-300 via-[#D91A1A] to-slate-500",
    orbColor: "rgba(148, 163, 184, 0.22)",
    badgeClass: "bg-slate-200 text-[#0b0e14] shadow-md",
    skuBadgeClass: "bg-white/10 border-white/20 text-slate-100",
    drawerTagClass: "text-slate-200",
    ctaClass: "bg-[#D91A1A] hover:bg-[#ff2636] text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#CBD5E1",
  },
  "rose-plasma": {
    key: "rose-plasma",
    label: "Oxblood Velvet",
    swatch: "linear-gradient(135deg, #8F1D1E, #160A0D)",
    cardBg: "bg-gradient-to-br from-[#2b0f14] via-[#160c0f] to-[#0a0b0e]",
    borderClass:
      "border-[#B41C1C]/50 hover:border-[#FF3B47] shadow-[0_18px_40px_-14px_rgba(180,28,28,0.4)] hover:shadow-[0_24px_50px_-12px_rgba(255,59,71,0.52)]",
    topAccentBar: "from-[#ff6b72] via-[#D91A1A] to-[#6b1f20]",
    orbColor: "rgba(180, 28, 28, 0.4)",
    badgeClass: "bg-[#B41C1C] text-white shadow-md",
    skuBadgeClass: "bg-red-500/15 border-red-300/30 text-red-100",
    drawerTagClass: "text-red-300",
    ctaClass: "bg-[#D91A1A] hover:bg-[#ff2636] text-white",
    miniHoverBorder: "hover:border-[#FF3B47]",
    dotColor: "#FF5A63",
  },
  "teal-matrix": {
    key: "teal-matrix",
    label: "Graphite Crimson",
    swatch: "linear-gradient(135deg, #27272A, #D91A1A)",
    cardBg: "bg-gradient-to-br from-[#1b1c22] via-[#141115] to-[#0a0a0d]",
    borderClass:
      "border-zinc-500/30 hover:border-[#D91A1A]/75 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.72)] hover:shadow-[0_24px_50px_-12px_rgba(217,26,26,0.42)]",
    topAccentBar: "from-[#D91A1A] via-zinc-300 to-zinc-700",
    orbColor: "rgba(217, 26, 26, 0.28)",
    badgeClass: "bg-zinc-800 border border-[#D91A1A]/60 text-white shadow-md",
    skuBadgeClass: "bg-white/10 border-white/20 text-zinc-100",
    drawerTagClass: "text-[#ff7a82]",
    ctaClass: "bg-[#D91A1A] hover:bg-[#ff2636] text-white",
    miniHoverBorder: "hover:border-[#D91A1A]",
    dotColor: "#D91A1A",
  },
};

export const DEPARTMENT_THEME_LIST: DepartmentThemeSpec[] = Object.values(DEPARTMENT_THEMES);

export function resolveDepartmentTheme(theme?: string): DepartmentThemeSpec {
  if (theme && theme in DEPARTMENT_THEMES) {
    return DEPARTMENT_THEMES[theme as DepartmentColorTheme];
  }
  return DEPARTMENT_THEMES["crimson-ember"];
}
