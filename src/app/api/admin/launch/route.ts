import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { getServerLaunchConfig, parseLaunchConfig } from "@/lib/launch";
import { LaunchConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

async function requireSuperAdmin() {
  const session = await getLiveAdminSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      session: null,
    };
  }
  if (session.role !== "SUPER_ADMIN") {
    return {
      error: NextResponse.json(
        { error: "Forbidden — Only Super Admin can manage the Grand Launch Ceremony." },
        { status: 403 }
      ),
      session: null,
    };
  }
  return { error: null, session };
}

export async function GET() {
  try {
    const auth = await requireSuperAdmin();
    if (auth.error) return auth.error;

    const config = await getServerLaunchConfig();
    return NextResponse.json(
      { launch: config },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/admin/launch error:", err);
    return NextResponse.json({ error: "Failed to load launch configuration." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireSuperAdmin();
    if (auth.error) return auth.error;

    const body = (await request.json()) as Partial<LaunchConfig>;
    const current = await getServerLaunchConfig();

    const mergedRaw: Partial<LaunchConfig> = {
      ...current,
      ...body,
    };

    // If switching from live/locked into a fresh ceremony, bump ceremonyEpoch so all visitors
    // get the first-time ceremonial ribbon cut cleanly once more.
    if (body.status === "locked") {
      mergedRaw.launchedAt = undefined;
      mergedRaw.launchedBy = undefined;
      mergedRaw.ceremonyEpoch = `epoch-${Date.now()}`;
    } else if (body.status === "ceremony_ready" && current.status !== "ceremony_ready") {
      mergedRaw.launchedAt = undefined;
      mergedRaw.launchedBy = undefined;
      mergedRaw.ceremonyEpoch = `epoch-${Date.now()}`;
      mergedRaw.ceremonyCutCount = 0;
    } else if (body.status === "live" && !current.launchedAt) {
      mergedRaw.launchedAt = new Date().toISOString();
      mergedRaw.launchedBy =
        (typeof body.chiefGuestName === "string" && body.chiefGuestName.trim()) ||
        current.chiefGuestName ||
        auth.session?.username ||
        "SuperAdmin";
    }

    const sanitized = parseLaunchConfig(JSON.stringify(mergedRaw));

    await prisma.siteSettings.update({
      where: { id: "default" },
      data: {
        launchConfigJson: JSON.stringify(sanitized),
      },
    });

    return NextResponse.json(
      { ok: true, launch: sanitized },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("PATCH /api/admin/launch error:", err);
    return NextResponse.json({ error: "Failed to update launch configuration." }, { status: 500 });
  }
}
