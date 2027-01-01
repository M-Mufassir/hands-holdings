import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & 3D Location Map — Negombo",
  description:
    "Visit Hands Holding at 156/1 Mirigama Rd, Deen Junction, Negombo (Plus Code 6V83+V9). View our 3D map, call 072 204 2204 or 031 22 85288, or WhatsApp us.",
  path: "/contact",
  keywords: [
    "Hands Holding contact",
    "Hands Holding Negombo location",
    "156/1 Mirigama Road Negombo",
    "Deen Junction Negombo electronics",
  ],
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
