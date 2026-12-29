import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Hands Holding — Negombo Electronics, Robotics & Cooling Hub",
  description:
    "Learn about Hands Holding at 156/1 Mirigama Road, Deen Junction, Negombo — Sri Lanka's reliable supplier of Arduino & robotics modules, electrical lighting, welding gear, SHARP ACs, and certified AC & lift servicing.",
  path: "/about",
  keywords: [
    "About Hands Holding",
    "Hands Holdings Negombo",
    "Deen Junction electronics shop",
    "Sri Lanka robotics supplier",
  ],
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
