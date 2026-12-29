import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Showroom & Project Gallery — Negombo HQ",
  description:
    "Explore Hands Holding's Negombo electronics & robotics showroom, LED lighting displays, precision welding tools, AC installations, and engineering showcase.",
  path: "/gallery",
  keywords: [
    "Hands Holding gallery",
    "Negombo electronics showroom",
    "robotics shop Negombo photos",
  ],
});

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
