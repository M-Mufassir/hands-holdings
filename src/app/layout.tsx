import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import "./storefront.css";
import { StoreProvider } from "@/context/StoreContext";
import { GlobalToast } from "@/components/ui/GlobalToast";
import { ConfirmDialogProvider } from "@/components/ui/ConfirmDialog";
import {
  CORE_SEO_KEYWORDS,
  DEFAULT_OG_IMAGE,
  SITE_URL,
  buildLocalBusinessJsonLd,
  buildSiteNavigationJsonLd,
  buildWebsiteJsonLd,
} from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#090d14",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Hands Holding",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon-512x512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  title: {
    default: "Hands Holding — Electronics, Robotics & IT Hub Negombo",
    template: "%s | Hands Holding",
  },
  description:
    "Negombo's hub for Arduino, ESP32, robotics, electronic spares, LED lighting, Zee Computer Solutions, SHARP ACs & lift services. Island-wide delivery.",
  keywords: CORE_SEO_KEYWORDS,
  authors: [{ name: "Hands Holding", url: SITE_URL }],
  creator: "Hands Holding",
  publisher: "Hands Holding",
  category: "Electronics & Robotics Store",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_LK",
    url: SITE_URL,
    siteName: "Hands Holding",
    title:
      "Hands Holding — Negombo Electronic & Robotic Shop | Arduino, ESP32, Lighting & AC Services",
    description:
      "Shop 100+ item-coded Arduino & ESP32 boards, robotics modules, LED lighting, spot welding tools & SHARP ACs online from Hands Holding Negombo with island-wide Sri Lanka delivery.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Hands Holding — Electronics, Robotics, LED Lighting & AC Services Negombo, Sri Lanka",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hands Holding | Negombo Electronic & Robotic Shop — Sri Lanka",
    description:
      "Arduino, ESP32, robotics sensors, solar controllers, LED lighting, spot welders & certified AC servicing in Negombo with island-wide delivery.",
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessJsonLd = buildLocalBusinessJsonLd();
  const websiteJsonLd = buildWebsiteJsonLd();
  const siteNavigationJsonLd = buildSiteNavigationJsonLd();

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
        <link rel="preconnect" href="https://tiles.openfreemap.org" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://server.arcgisonline.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteNavigationJsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-[#f2f2f3] text-[#212224] antialiased selection:bg-[#d91a1a]/15 selection:text-[#d91a1a]">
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
