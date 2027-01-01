import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Shop Electronics, Arduino, Robotics & Lighting",
  description:
    "Browse 100+ item-coded Arduino, ESP32 boards, robotics sensors, LED & solar lighting, welding tools & SHARP ACs from Hands Holding Negombo. Island-wide delivery.",
  path: "/shop",
  keywords: [
    "electronic shop Negombo",
    "robotic shop Sri Lanka",
    "Arduino Sri Lanka",
    "ESP32 Sri Lanka",
    "buy robotics parts Sri Lanka",
    "electronic components online Sri Lanka",
  ],
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
