import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Electronics & Robotics Shop — Arduino, ESP32, Sensors, LEDs & Tools",
  description:
    "Browse 100+ item-coded Arduino UNO, ESP32 boards, robotics sensors, solar controllers, LED bulbs, spot welding machines & SHARP ACs at Hands Holding Negombo. Island-wide Sri Lanka courier delivery & Negombo COD.",
  path: "/shop",
  keywords: [
    "electronic shop",
    "robotic shop",
    "negombo electronic shop",
    "Arduino Sri Lanka",
    "ESP32 Sri Lanka",
    "buy robotics parts Sri Lanka",
    "electronic components online Sri Lanka",
  ],
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
