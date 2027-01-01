import { NextResponse } from "next/server";
import { getLiveAdminSession } from "@/lib/auth";
import { getUnifiedMediaLibrary } from "@/lib/media-library";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const assets = await getUnifiedMediaLibrary();
    return NextResponse.json(
      { assets, total: assets.length },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/admin/media error:", err);
    return NextResponse.json({ error: "Failed to load media library." }, { status: 500 });
  }
}
