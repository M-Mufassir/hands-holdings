import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { GlobalToast } from "@/components/ui/GlobalToast";

export const metadata: Metadata = {
  title: "Hands Holding | Electronics, Lighting & Commercial Engineering — Negombo, Sri Lanka",
  description:
    "Hands Holding (156/A Mirigama Road, Deen Junction, Negombo) — Your trusted destination for LED & Solar Lighting, Air Conditioners, Welding Tools, Arduino Robotics, Electronic Components, and Commercial Elevator, Escalator & HVAC Engineering across Sri Lanka, Maldives & U.A.E.",
  keywords: [
    "Hands Holding",
    "Negombo Electronics",
    "Sri Lanka LED Lighting",
    "Arduino Sri Lanka",
    "Elevators Sri Lanka",
    "Escalators",
    "AC Service Negombo",
    "Spot Welding Machine Sri Lanka",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          as="image"
          href="/videos/hero-poster.webp"
          fetchPriority="high"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f8f9fb] text-[#0d1117] antialiased selection:bg-[#d4181f]/15 selection:text-[#d4181f]">
        <StoreProvider>
          {children}
          <GlobalToast />
        </StoreProvider>
      </body>
    </html>
  );
}
