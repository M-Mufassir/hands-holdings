import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function POST() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.order.updateMany({
    where: { isReadByAdmin: false },
    data: { isReadByAdmin: true },
  });
  return NextResponse.json({ ok: true });
}
