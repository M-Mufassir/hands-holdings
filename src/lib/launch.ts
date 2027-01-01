import { prisma } from "@/lib/db";
import { INITIAL_LAUNCH_CONFIG } from "@/lib/seed-data";
import {
  LaunchConfig,
  LaunchRibbonTheme,
  LaunchStatus,
  PublicLaunchConfig,
} from "@/lib/types";

const VALID_STATUSES: LaunchStatus[] = ["locked", "ceremony_ready", "live"];
const VALID_THEMES: LaunchRibbonTheme[] = [
  "champagne-gold",
  "royal-crimson-gold",
  "pearl-gold",
];

export function parseLaunchConfig(rawJson?: string | null): LaunchConfig {
  if (!rawJson || rawJson.trim() === "" || rawJson.trim() === "{}") {
    return { ...INITIAL_LAUNCH_CONFIG };
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<LaunchConfig>;
    const status: LaunchStatus =
      parsed.status && VALID_STATUSES.includes(parsed.status)
        ? parsed.status
        : INITIAL_LAUNCH_CONFIG.status;

    const ribbonTheme: LaunchRibbonTheme =
      parsed.ribbonTheme && VALID_THEMES.includes(parsed.ribbonTheme)
        ? parsed.ribbonTheme
        : INITIAL_LAUNCH_CONFIG.ribbonTheme;

    return {
      status,
      eventBadge:
        typeof parsed.eventBadge === "string" && parsed.eventBadge.trim()
          ? parsed.eventBadge.trim()
          : INITIAL_LAUNCH_CONFIG.eventBadge,
      invitationHeading:
        typeof parsed.invitationHeading === "string" && parsed.invitationHeading.trim()
          ? parsed.invitationHeading.trim()
          : INITIAL_LAUNCH_CONFIG.invitationHeading,
      invitationSubheading:
        typeof parsed.invitationSubheading === "string" && parsed.invitationSubheading.trim()
          ? parsed.invitationSubheading.trim()
          : INITIAL_LAUNCH_CONFIG.invitationSubheading,
      launchDateISO:
        typeof parsed.launchDateISO === "string" && parsed.launchDateISO.trim()
          ? parsed.launchDateISO.trim()
          : INITIAL_LAUNCH_CONFIG.launchDateISO,
      launchDateLabel:
        typeof parsed.launchDateLabel === "string" && parsed.launchDateLabel.trim()
          ? parsed.launchDateLabel.trim()
          : INITIAL_LAUNCH_CONFIG.launchDateLabel,
      venueLabel:
        typeof parsed.venueLabel === "string" && parsed.venueLabel.trim()
          ? parsed.venueLabel.trim()
          : INITIAL_LAUNCH_CONFIG.venueLabel,
      chiefGuestName:
        typeof parsed.chiefGuestName === "string" ? parsed.chiefGuestName.trim() : "",
      chiefGuestTitle:
        typeof parsed.chiefGuestTitle === "string" ? parsed.chiefGuestTitle.trim() : "",
      chiefGuestDescription:
        typeof parsed.chiefGuestDescription === "string"
          ? parsed.chiefGuestDescription.trim()
          : "",
      welcomeMessage:
        typeof parsed.welcomeMessage === "string" && parsed.welcomeMessage.trim()
          ? parsed.welcomeMessage.trim()
          : INITIAL_LAUNCH_CONFIG.welcomeMessage,
      ribbonTheme,
      soundEnabled:
        typeof parsed.soundEnabled === "boolean"
          ? parsed.soundEnabled
          : INITIAL_LAUNCH_CONFIG.soundEnabled,
      stageOnlyMode:
        typeof parsed.stageOnlyMode === "boolean"
          ? parsed.stageOnlyMode
          : INITIAL_LAUNCH_CONFIG.stageOnlyMode,
      stageKey:
        typeof parsed.stageKey === "string" && parsed.stageKey.trim()
          ? parsed.stageKey.trim()
          : INITIAL_LAUNCH_CONFIG.stageKey,
      ceremonyEpoch:
        typeof parsed.ceremonyEpoch === "string" && parsed.ceremonyEpoch.trim()
          ? parsed.ceremonyEpoch.trim()
          : "launch-2027-v1",
      ceremonyCutCount:
        typeof parsed.ceremonyCutCount === "number" && Number.isFinite(parsed.ceremonyCutCount)
          ? Math.max(0, Math.floor(parsed.ceremonyCutCount))
          : 0,
      launchedAt:
        typeof parsed.launchedAt === "string" && parsed.launchedAt.trim()
          ? parsed.launchedAt
          : undefined,
      launchedBy:
        typeof parsed.launchedBy === "string" && parsed.launchedBy.trim()
          ? parsed.launchedBy
          : undefined,
      engagementRailEnabled:
        typeof parsed.engagementRailEnabled === "boolean"
          ? parsed.engagementRailEnabled
          : INITIAL_LAUNCH_CONFIG.engagementRailEnabled,
      launchWeekBannerEnabled:
        typeof parsed.launchWeekBannerEnabled === "boolean"
          ? parsed.launchWeekBannerEnabled
          : INITIAL_LAUNCH_CONFIG.launchWeekBannerEnabled,
      launchWeekBadge:
        typeof parsed.launchWeekBadge === "string" && parsed.launchWeekBadge.trim()
          ? parsed.launchWeekBadge.trim()
          : INITIAL_LAUNCH_CONFIG.launchWeekBadge,
      launchWeekTitle:
        typeof parsed.launchWeekTitle === "string" && parsed.launchWeekTitle.trim()
          ? parsed.launchWeekTitle.trim()
          : INITIAL_LAUNCH_CONFIG.launchWeekTitle,
      launchWeekMessage:
        typeof parsed.launchWeekMessage === "string" && parsed.launchWeekMessage.trim()
          ? parsed.launchWeekMessage.trim()
          : INITIAL_LAUNCH_CONFIG.launchWeekMessage,
    };
  } catch {
    return { ...INITIAL_LAUNCH_CONFIG };
  }
}

export function toPublicLaunchConfig(
  cfg: LaunchConfig,
  stageAuthorized: boolean
): PublicLaunchConfig {
  const { stageKey: _omit, ...rest } = cfg;
  void _omit;
  const canCutRibbon =
    cfg.status === "ceremony_ready" && (!cfg.stageOnlyMode || stageAuthorized);
  return {
    ...rest,
    canCutRibbon,
  };
}

export async function getServerLaunchConfig(): Promise<LaunchConfig> {
  try {
    const row = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { launchConfigJson: true },
    });
    return parseLaunchConfig(row?.launchConfigJson);
  } catch {
    // Graceful fallback (e.g., offline build or column pending migration)
    return { ...INITIAL_LAUNCH_CONFIG };
  }
}
