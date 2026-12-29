import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Special Offers & Electronics Deals — Sri Lanka",
  description:
    "Save on Arduino boards, robotics kits, LED lighting, solar lamps, spot welding tools & SHARP air conditioners at Hands Holding Negombo with island-wide Sri Lanka delivery.",
  path: "/offers",
  keywords: [
    "electronics offers Sri Lanka",
    "Arduino deals Sri Lanka",
    "LED lighting sale Negombo",
    "Hands Holding offers",
  ],
});

export default function OffersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
