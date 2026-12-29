import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & 3D Location Map — 156/1 Mirigama Rd, Deen Junction, Negombo",
  description:
    "Visit Hands Holding at 156/1 Mirigama Road, Deen Junction, Negombo (Plus Code 6V83+V9). Explore our 3D showroom map, call Hotline 031 22 85288 or Service Desk 072 204 2204, or message us on WhatsApp.",
  path: "/contact",
  keywords: [
    "Hands Holding contact",
    "Hands Holding Negombo location",
    "156/1 Mirigama Road Negombo",
    "Deen Junction Negombo electronics",
    "Negombo electronic shop map",
  ],
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
