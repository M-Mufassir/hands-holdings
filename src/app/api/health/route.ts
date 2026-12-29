import { NextResponse } from "next/server";
import { isTursoConfigured, prisma } from "@/lib/db";
import { isCloudinaryConfigured } from "@/lib/media-storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  try {
    const productCount = await prisma.product.count();
    const latencyMs = Date.now() - startedAt;

    return NextResponse.json(
      {
        status: "ok",
        database: isTursoConfigured() ? "turso-libsql" : "local-sqlite",
        storage: isCloudinaryConfigured() ? "cloudinary" : "local-disk",
        region: process.env.VERCEL_REGION || "local",
        productCount,
        latencyMs,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    console.error("GET /api/health error:", err);
    return NextResponse.json(
      {
        status: "degraded",
        database: isTursoConfigured() ? "turso-libsql" : "local-sqlite",
        storage: isCloudinaryConfigured() ? "cloudinary" : "local-disk",
        error: "Database check failed",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
