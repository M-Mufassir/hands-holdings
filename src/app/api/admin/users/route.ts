import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, hashPassword, isSuperAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuperAdmin(session)) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }

  const users = await prisma.adminUser.findMany({
    select: { id: true, username: true, role: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN",
      createdAt: u.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuperAdmin(session)) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const role = body.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN";

    if (username.length < 3) {
      return NextResponse.json({ error: "Username must be at least 3 characters." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const exists = await prisma.adminUser.findUnique({ where: { username } });
    if (exists) {
      return NextResponse.json({ error: "Username already exists." }, { status: 409 });
    }

    const created = await prisma.adminUser.create({
      data: {
        username,
        passwordHash: hashPassword(password),
        role,
      },
      select: { id: true, username: true, role: true, createdAt: true },
    });

    return NextResponse.json(
      {
        user: {
          id: created.id,
          username: created.username,
          role: created.role,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/users error:", err);
    return NextResponse.json({ error: "Failed to create admin user." }, { status: 400 });
  }
}
