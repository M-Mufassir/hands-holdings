import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "hh_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "hh_negombo_prod_session_secret_94722042204_change_in_prod"
  );
}

/**
 * Hash a plaintext password with Node's native scrypt + random 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Constant-time password verification against a stored scrypt hash.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export interface AdminSessionPayload {
  uid: string;
  username: string;
  role: string;
  exp: number;
}

/**
 * Create an HMAC-SHA256 signed session token (compatible with both Node runtime and Edge middleware).
 */
export function signSessionToken(user: {
  id: string;
  username: string;
  role: string;
}): string {
  const payload: AdminSessionPayload = {
    uid: user.id,
    username: user.username,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

/**
 * Verify an HMAC-SHA256 signed session token in Node.js API routes / Server Components.
 */
export function verifySessionToken(token: string | undefined): AdminSessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest();
  let provided: Buffer;
  try {
    provided = Buffer.from(sigB64, "base64url");
  } catch {
    return null;
  }
  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as AdminSessionPayload;
    if (!parsed.uid || !parsed.username || typeof parsed.exp !== "number") return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Resolves the live Admin session against the database so role updates take effect immediately.
 */
export async function getLiveAdminSession(): Promise<
  (AdminSessionPayload & { role: "SUPER_ADMIN" | "ADMIN" }) | null
> {
  const session = await getAdminSession();
  if (!session) return null;
  const { prisma } = await import("./db");
  const dbUser = await prisma.adminUser.findUnique({
    where: { id: session.uid },
    select: { id: true, username: true, role: true },
  });
  if (!dbUser) return null;
  const role = dbUser.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN";
  return {
    ...session,
    username: dbUser.username,
    role,
  };
}

export function isSuperAdmin(session: { role?: string } | null | undefined): boolean {
  return session?.role === "SUPER_ADMIN";
}
