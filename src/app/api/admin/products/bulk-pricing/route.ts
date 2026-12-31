import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeProduct } from "@/lib/serializers";

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const priceOnRequest = Boolean(body.priceOnRequest);
    const productIds: string[] | undefined = Array.isArray(body.productIds)
      ? body.productIds.filter((id: unknown): id is string => typeof id === "string" && Boolean(id))
      : undefined;

    await prisma.product.updateMany({
      where: productIds && productIds.length > 0 ? { id: { in: productIds } } : {},
      data: { priceOnRequest },
    });

    const rows = await prisma.product.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      updatedMode: priceOnRequest ? "price_on_request" : "fixed_price",
      products: rows.map(serializeProduct),
    });
  } catch (err) {
    console.error("POST /api/admin/products/bulk-pricing error:", err);
    return NextResponse.json({ error: "Failed to update bulk product pricing mode." }, { status: 500 });
  }
}
