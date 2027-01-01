import React from "react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { LaunchGate } from "@/components/storefront/LaunchGate";
import { getServerLaunchConfig, toPublicLaunchConfig } from "@/lib/launch";
import { getLiveAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [launchConfig, session] = await Promise.all([
    getServerLaunchConfig(),
    getLiveAdminSession().catch(() => null),
  ]);

  const isSuperAdmin = session?.role === "SUPER_ADMIN";
  const publicLaunch = toPublicLaunchConfig(launchConfig, isSuperAdmin);

  return (
    <LaunchGate initialLaunch={publicLaunch} isSuperAdmin={isSuperAdmin}>
      <StorefrontShell initialLaunch={publicLaunch}>{children}</StorefrontShell>
    </LaunchGate>
  );
}
