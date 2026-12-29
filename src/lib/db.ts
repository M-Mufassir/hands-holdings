import dns from "dns";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

// Prevent Node 22 IPv6 dual-stack ETIMEDOUT delays when connecting to Turso over local IPv4 networks
try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // ignore in non-Node runtimes
}

export function isTursoConfigured(): boolean {
  const url = process.env.TURSO_DATABASE_URL || "";
  return Boolean(url && (url.startsWith("libsql://") || url.startsWith("https://")));
}

export function createPrismaClient(): PrismaClient {
  const logLevels: ("error" | "warn")[] =
    process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"];

  if (isTursoConfigured()) {
    const adapter = new PrismaLibSQL({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    return new PrismaClient({
      adapter,
      log: logLevels,
    });
  }

  return new PrismaClient({
    log: logLevels,
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
