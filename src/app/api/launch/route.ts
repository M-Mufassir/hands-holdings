import { NextRequest, NextResponse } from "next/server";
import { getLiveAdminSession } from "@/lib/auth";
import { getServerLaunchConfig, toPublicLaunchConfig } from "@/lib/launch";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const [config, session] = await Promise.all([
      getServerLaunchConfig(),
      getLiveAdminSession().catch(() => null),
    ]);

    const isSuperAdmin = session?.role === "SUPER_ADMIN";
    const stageParam = request.nextUrl.searchParams.get("stage")?.trim() || "";
    const stageAuthorized =
      isSuperAdmin || (stageParam.length > 0 && stageParam === config.stageKey);

    return NextResponse.json(
      {
        launch: toPublicLaunchConfig(config, stageAuthorized),
        isSuperAdmin,
        serverTime: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/launch error:", err);
    return NextResponse.json(
      { error: "Failed to read launch status." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
