import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AC Service, Repair, Gas Refill & Elevator Maintenance — Negombo",
  description:
    "Certified Air Conditioner servicing, chemical wash, R32/R410A gas charging, inverter PCB repair, SHARP AC installations, and elevator & lift maintenance from Hands Holding Negombo (Service Desk: 072 204 2204).",
  path: "/services",
  keywords: [
    "AC service Negombo",
    "AC repair Negombo",
    "AC gas refill Negombo",
    "elevator service Sri Lanka",
    "lift maintenance Negombo",
    "Hands Holding AC service",
  ],
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
