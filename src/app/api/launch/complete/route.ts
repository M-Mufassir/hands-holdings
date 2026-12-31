import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { getServerLaunchConfig, toPublicLaunchConfig } from "@/lib/launch";
import { LaunchConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as { stageKey?: string };
    const [config, session] = await Promise.all([
      getServerLaunchConfig(),
      getLiveAdminSession().catch(() => null),
    ]);

    const isSuperAdmin = session?.role === "SUPER_ADMIN";

    // Already live — idempotent success
    if (config.status === "live") {
      return NextResponse.json(
        { ok: true, launch: toPublicLaunchConfig(config, true) },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Must have cutting explicitly enabled by Super Admin
    if (config.status !== "ceremony_ready") {
      return NextResponse.json(
        { error: "Ribbon cutting is not enabled yet. Please wait for Super Admin authorization." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    // If Stage-Only Mode is active, verify stage key or Super Admin cookie
    const suppliedKey = typeof body.stageKey === "string" ? body.stageKey.trim() : "";
    const stageAuthorized =
      isSuperAdmin || (suppliedKey.length > 0 && suppliedKey === config.stageKey);

    if (config.stageOnlyMode && !stageAuthorized) {
      return NextResponse.json(
        { error: "Ribbon cutting is restricted to the authorized Ceremony Stage screen." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const updated: LaunchConfig = {
      ...config,
      status: "live",
      launchedAt: new Date().toISOString(),
      launchedBy: config.chiefGuestName.trim() || "Grand Launch Ceremony",
    };

    await prisma.siteSettings.update({
      where: { id: "default" },
      data: {
        launchConfigJson: JSON.stringify(updated),
      },
    });

    return NextResponse.json(
      { ok: true, launch: toPublicLaunchConfig(updated, true) },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/launch/complete error:", err);
    return NextResponse.json(
      { error: "Could not finalize grand launch unlock." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
