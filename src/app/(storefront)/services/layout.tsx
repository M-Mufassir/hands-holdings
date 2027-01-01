import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Zee Computer Solutions, AC & Elevator Services",
  description:
    "Laptops, custom PCs & repairs by Zee Computer Solutions, certified AC chemical wash & gas refill, and elevator & lift maintenance in Negombo (Hotline: 072 204 2204).",
  path: "/services",
  keywords: [
    "Zee Computer Solutions Negombo",
    "laptop repair Negombo",
    "AC service Negombo",
    "AC repair Negombo",
    "AC gas refill Negombo",
    "elevator service Sri Lanka",
    "lift maintenance Negombo",
  ],
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
