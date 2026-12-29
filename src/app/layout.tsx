import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { GlobalToast } from "@/components/ui/GlobalToast";
import { ConfirmDialogProvider } from "@/components/ui/ConfirmDialog";

export const metadata: Metadata = {
  title: "Hands Holding | Electronics, Arduino, Lighting & AC Services — Negombo, Sri Lanka",
  description:
    "Hands Holding (156/A Mirigama Road, Deen Junction, Negombo) — Sri Lanka's online electronics hub for item-coded Arduino & ESP32 modules, sensors, solar controllers, LED lighting, welding tools, SHARP ACs, and certified AC & elevator servicing.",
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
      <body className="min-h-screen bg-[#e9eef5] text-[#0d1117] antialiased selection:bg-[#d4181f]/15 selection:text-[#d4181f]">
        <ConfirmDialogProvider>
          <StoreProvider>
            {children}
            <GlobalToast />
          </StoreProvider>
        </ConfirmDialogProvider>
      </body>
    </html>
  );
}
