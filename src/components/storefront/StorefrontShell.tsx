"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Phone,
  MapPin,
  MessageCircle,
  Sparkles,
  Gift,
  ChevronRight,
  ChevronUp,
  Clock,
  Mail,
  Home,
  Store,
  Wrench,
  ArrowUpRight,
  Globe,
  Camera,
  Building2,
  PhoneCall,
  Laptop,
  Wind,
} from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6";
import { useStore } from "@/context/StoreContext";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { CartDrawer } from "./CartDrawer";
import { ChristmasOfferPopup } from "./ChristmasOfferPopup";
import { QuickViewModal } from "./QuickViewModal";
import { CookieConsentBanner } from "./CookieConsentBanner";
import { CustomerReviewsStrip } from "./CustomerReviewsStrip";
import { EngagementRail } from "./EngagementRail";
import { LaunchWeekBanner } from "./LaunchWeekBanner";
import { NeonScrollProgressBar, WatermarkDisplay } from "@/components/ui/MotionPrimitives";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";
import { PublicLaunchConfig } from "@/lib/types";

const NAV_LINKS = [
  { label: "Home", subtitle: "Welcome Page", href: "/", icon: Home, accent: "text-slate-300" },
  { label: "Shop All", subtitle: "All Products", href: "/shop", icon: Store, accent: "text-slate-300" },
  { label: "Services", subtitle: "Our Services", href: "/services", icon: Wrench, accent: "text-slate-300" },
  { label: "Offers", subtitle: "Special Deals", href: "/offers", icon: Gift, accent: "text-slate-300" },
  { label: "Projects", subtitle: "Gallery & Work", href: "/gallery", icon: Camera, accent: "text-slate-300" },
  { label: "About Us", subtitle: "Our Company", href: "/about", icon: Building2, accent: "text-slate-300" },
  { label: "Contact Us", subtitle: "Get in Touch", href: "/contact", icon: PhoneCall, accent: "text-slate-300" },
];

function formatLocalPhone(waIntl: string, fallback: string): string {
  const digits = (waIntl || "").replace(/\D/g, "");
  if (digits.startsWith("94") && digits.length === 11) {
    const local = "0" + digits.slice(2);
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return fallback;
}

export function StorefrontShell({
  children,
  initialLaunch,
}: {
  children: React.ReactNode;
  initialLaunch?: PublicLaunchConfig;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    siteContent,
    products,
    cartCount,
    cartOpen,
    setCartOpen,
    christmasPopup,
    christmasModalOpen,
    setChristmasModalOpen,
    quickViewProduct,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [waWidgetOpen, setWaWidgetOpen] = useState(false);
  const [devModalOpen, setDevModalOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showTopUtilityBar, setShowTopUtilityBar] = useState(false);
  const desktopRingRef = useRef<SVGCircleElement | null>(null);
  const mobileRingRef = useRef<SVGCircleElement | null>(null);

  const scrollRingRadius = 18;
  const scrollRingCircumference = 2 * Math.PI * scrollRingRadius;

  // Zero-re-render scroll handler: updates SVG progress rings directly via DOM refs and
  // only flips React booleans when crossing 70px / 340px thresholds.
  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      const y = window.scrollY || 0;
      const nextUtil = y > 70;
      const nextTop = y > 340;
      setShowTopUtilityBar((prev) => (prev === nextUtil ? prev : nextUtil));
      setShowScrollTop((prev) => (prev === nextTop ? prev : nextTop));

      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      const offset = String(scrollRingCircumference * (1 - ratio));
      if (desktopRingRef.current) desktopRingRef.current.style.strokeDashoffset = offset;
      if (mobileRingRef.current) mobileRingRef.current.style.strokeDashoffset = offset;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [scrollRingCircumference]);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const anyBlockingOverlayOpen =
    cartOpen || christmasModalOpen || Boolean(quickViewProduct) || devModalOpen;
  const isShopFlow = pathname?.startsWith("/shop") ?? false;
  const isContactPage = pathname === "/contact";

  const socialConfig = siteContent.socialLinks;
  const activeSocialCount = [
    socialConfig?.facebook?.enabled,
    socialConfig?.instagram?.enabled,
    socialConfig?.whatsapp?.enabled,
    socialConfig?.tiktok?.enabled,
  ].filter(Boolean).length;
  const primaryEmail = siteContent.salesEmail || siteContent.email;

  const orderWaNum = siteContent.whatsappNumber || "94722022402";
  const serviceWaNum = siteContent.serviceWhatsappNumber || "94722042204";
  const servicePhoneDisplay = formatLocalPhone(serviceWaNum, "072 204 2204");
  const offersLive = Boolean(christmasPopup.enabled);

  const visibleNavLinks = useMemo(
    () => (offersLive ? NAV_LINKS : NAV_LINKS.filter((item) => item.href !== "/offers")),
    [offersLive]
  );

  const topBarMessage = useMemo(() => {
    if (offersLive) return siteContent.announcementText;
    const lower = (siteContent.announcementText || "").toLowerCase();
    if (lower.includes("offer") || lower.includes("sale") || lower.includes("% off")) {
      return "Hands Holding Negombo — Genuine Electronics, Arduino Robotics, Lighting & Island-Wide Delivery";
    }
    return siteContent.announcementText;
  }, [offersLive, siteContent.announcementText]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.status === "active" &&
          (p.name.toLowerCase().includes(q) ||
            (p.itemCode || "").toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.categorySlug.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [searchQuery, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchFocused(false);
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="storefront-shell bg-techno-canvas min-h-screen flex flex-col pb-16 md:pb-0 overflow-x-clip">
      {/* Live Neon Spectrum Top Scroll Progress Ribbon */}
      <NeonScrollProgressBar />

      {/* Sticky Header Stack: Main Navbar + Scroll-Revealed Ultra-Compact Utility Bar */}
      <div className="sticky top-0 z-50">
        {/* === SCROLL-REVEAL COMPACT TOP UTILITY BAR (Obsidian -> Crimson, Hidden at Top) === */}
        {siteContent.announcementEnabled && (
          <div
            aria-hidden={!showTopUtilityBar}
            className={`overflow-hidden transition-all duration-300 ease-out bg-gradient-to-r from-[#07080b] via-[#260b0f] to-[#6e1218] text-white ${showTopUtilityBar
              ? "max-h-14 sm:max-h-12 opacity-100 border-b border-[#D91A1A]/45 shadow-lg shadow-black/40"
              : "max-h-0 opacity-0 border-b-0 pointer-events-none"
              }`}
          >
            <div className="w-full max-w-[1800px] mx-auto px-2.5 sm:px-5 lg:px-8 py-1 sm:py-1.5">
              <div className="flex items-center justify-between gap-2">
                {/* Promo Message (Compact on Desktop/Tablet Landscape; Offer pill visible on Mobile) */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className="hidden desk:flex items-center gap-1.5 min-w-0">
                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-400/20 border border-amber-300/40">
                      <Sparkles className="h-2.5 w-2.5 text-amber-300" />
                    </span>
                    <span className="text-[11px] font-bold tracking-wide text-white truncate">
                      {topBarMessage}
                    </span>
                  </div>

                  {offersLive && (
                    <button
                      type="button"
                      onClick={() => setChristmasModalOpen(true)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 px-2 sm:px-2.5 py-0.5 text-[9.5px] sm:text-[10.5px] font-extrabold text-[#0d1117] shadow-xs transition cursor-pointer"
                    >
                      <Gift className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      <span>{siteContent.announcementCta || "Offers"}</span>
                    </button>
                  )}
                </div>

                {/* Compact Single-Row Contact Pills: Order WA, Hotline (072 204 2204) & Contact (031 22 85288) */}
                <div className="flex items-center justify-end gap-1 sm:gap-1.5 shrink-0 ml-auto">
                  <details className="group relative xl:hidden">
                    <summary className="list-none inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-extrabold text-white">
                      <PhoneCall className="h-3 w-3 text-rose-200" />
                      Contact
                    </summary>
                    <div className="absolute right-0 top-full z-30 mt-2 grid min-w-56 gap-1.5 rounded-xl border border-white/15 bg-[#111827] p-2 shadow-2xl">
                      <a
                        href={buildWhatsAppUrl(
                          orderWaNum,
                          "Hello Hands Holding! I would like to place an electronics order."
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg px-3 py-2 text-[11px] font-bold text-white transition hover:bg-white/10"
                      >
                        Order on WhatsApp
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          serviceWaNum,
                          "Hello Hands Holding Hotline! I would like assistance."
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg px-3 py-2 text-[11px] font-bold text-white transition hover:bg-white/10"
                      >
                        Hotline · {servicePhoneDisplay}
                      </a>
                      <a
                        href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                        className="rounded-lg px-3 py-2 text-[11px] font-bold text-white transition hover:bg-white/10"
                      >
                        Call · {siteContent.secondaryPhone}
                      </a>
                    </div>
                  </details>

                  <div className="hidden items-center justify-end gap-1.5 xl:flex">
                    <a
                      href={buildWhatsAppUrl(
                        orderWaNum,
                        "Hello Hands Holding! I would like to place an electronics order."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:from-[#e4242b] hover:to-[#c4151c] border border-white/20 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-xs transition"
                    >
                      <MessageCircle className="h-3 w-3 shrink-0 text-[#ffd6d8]" />
                      <span>Order on WhatsApp</span>
                    </a>

                    <a
                      href={buildWhatsAppUrl(
                        serviceWaNum,
                        "Hello Hands Holding Hotline! I would like assistance."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 rounded-md bg-white/12 hover:bg-white/20 border border-[#ff7a82]/40 px-2.5 py-1 text-[11px] font-extrabold text-white transition"
                    >
                      <Phone className="h-3 w-3 shrink-0 text-[#ff8b92]" />
                      <span className="uppercase tracking-wider text-[9.5px] text-[#ffc4c8]">
                        Hotline:
                      </span>
                      <span className="font-mono tracking-tight text-white">
                        {servicePhoneDisplay}
                      </span>
                    </a>

                    <a
                      href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 border border-white/25 px-2.5 py-1 text-[11px] font-extrabold text-white transition"
                    >
                      <Phone className="h-3 w-3 text-[#ffb4b8] shrink-0" />
                      <span className="uppercase tracking-wider text-[9.5px] text-slate-200">
                        Contact:
                      </span>
                      <span className="font-mono">{siteContent.secondaryPhone}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Navbar — Sleek Dark Obsidian Frosted Glass Header */}
        <header className="border-b border-white/10 bg-[#172235]/94 backdrop-blur-2xl shadow-[0_8px_30px_-10px_rgba(0,0,0,0.55)]">
          <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
            <div className="flex h-15 sm:h-[70px] items-center justify-between gap-2 sm:gap-4">
              <Link href="/" className="shrink-0">
                <HandsHoldingLogo
                  variant="light"
                  className="rounded-lg bg-[#e6ecf4] px-1.5 py-0.5 shadow-sm"
                />
              </Link>

              <nav className="hidden desk:flex items-center gap-0.5 xl:gap-1 rounded-2xl border border-white/10 bg-white/[0.035] p-1">
                {visibleNavLinks.map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={`${item.label} — ${item.subtitle}`}
                      className={`group relative flex flex-col items-center justify-center rounded-xl px-2.5 xl:px-3.5 py-1.5 transition whitespace-nowrap ${active
                        ? "bg-gradient-to-r from-[#D91A1A] to-[#9F1216] text-white shadow-[0_0_20px_-4px_rgba(217,26,26,0.75)] ring-1 ring-white/20"
                        : "text-zinc-200 hover:bg-white/[0.07] hover:text-white"
                        }`}
                    >
                      <span className="text-[12px] xl:text-[13px] font-extrabold leading-none">
                        {item.label}
                      </span>
                      <span
                        className={`hidden 2xl:block mt-0.5 text-[9px] font-medium tracking-wide leading-none ${active
                          ? "text-white/85"
                          : "text-zinc-400 group-hover:text-zinc-200"
                          }`}
                      >
                        {item.subtitle}
                      </span>
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="relative hidden xl:block w-52 2xl:w-64">
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Code (01209), Arduino..."
                      className="w-full rounded-xl border border-white/15 bg-[#25344a]/75 py-2 pl-9 pr-3 text-xs text-white placeholder:text-zinc-300 transition focus:border-[#D91A1A]/75 focus:bg-[#202d42] focus:outline-none"
                    />
                  </form>

                  {searchFocused && searchQuery.trim().length > 0 && (
                    <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-white/15 bg-[#202d42] shadow-2xl z-50">
                      {searchResults.length > 0 ? (
                        <div className="divide-y divide-white/8">
                          {searchResults.map((p) => (
                            <Link
                              key={p.id}
                              href={`/shop/${p.slug}`}
                              onClick={() => setSearchQuery("")}
                              className="flex items-center gap-3 p-3 hover:bg-white/[0.06] transition"
                            >
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="h-10 w-10 rounded-lg bg-white object-contain p-1 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold text-white truncate">
                                  {p.name}
                                </div>
                                <div className="text-[10px] font-mono text-zinc-400">
                                  {p.itemCode ? `#${p.itemCode} • ` : ""}{p.sku} • {p.brand}
                                </div>
                              </div>
                              <div className="font-mono text-xs font-bold text-[#ff6b72] shrink-0">
                                {p.priceOnRequest ? "Quote" : formatLKR(p.priceLKR)}
                              </div>
                            </Link>
                          ))}
                          <button
                            type="button"
                            onMouseDown={handleSearchSubmit}
                            className="flex w-full items-center justify-center gap-1.5 bg-white/[0.04] py-2.5 text-xs font-bold text-white hover:bg-[#D91A1A] transition cursor-pointer"
                          >
                            <span>All results for &ldquo;{searchQuery}&rdquo;</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 text-center text-xs text-zinc-400">
                          No matching products found.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen((v) => !v);
                    setMobileMenuOpen(false);
                  }}
                  className={`xl:hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border transition cursor-pointer ${searchOpen
                    ? "border-[#D91A1A] bg-[#D91A1A] text-white"
                    : "border-white/15 bg-white/[0.06] text-zinc-200 hover:bg-white/12 hover:text-white"
                    }`}
                  aria-label="Search catalog"
                >
                  {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="relative inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[#ff7a82]/30 bg-[#D91A1A] hover:bg-[#B01220] px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md transition cursor-pointer"
                  aria-label="Open shopping cart"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="hidden sm:inline">Cart</span>
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D91A1A] px-1.5 font-mono text-[11px] font-extrabold text-white">
                    {cartCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen((o) => !o);
                    setSearchOpen(false);
                  }}
                  className="inline-flex desk:hidden h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white hover:bg-white/12 cursor-pointer"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Expandable Dark Search Bar */}
          {searchOpen && (
            <div className="xl:hidden border-t border-white/10 bg-[#1a2638] px-3 sm:px-6 py-3 shadow-2xl">
              <div className="mx-auto max-w-2xl relative">
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      autoFocus
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search LED lights, SHARP AC, Arduino, ESP32, spot welder..."
                      className="w-full rounded-xl border border-white/15 bg-[#25344a] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-300 focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#D91A1A] hover:bg-[#ff2636] px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Search
                  </button>
                </form>

                {searchQuery.trim().length > 0 && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-white/12 bg-[#202d42] divide-y divide-white/8">
                    {searchResults.length > 0 ? (
                      searchResults.map((p) => (
                        <Link
                          key={p.id}
                          href={`/shop/${p.slug}`}
                          onClick={() => {
                            setSearchQuery("");
                            setSearchOpen(false);
                          }}
                          className="flex items-center gap-3 p-2.5 hover:bg-white/[0.06]"
                        >
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-10 w-10 rounded-lg bg-white object-contain p-1 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-white truncate">{p.name}</div>
                            <div className="font-mono text-[10px] text-zinc-400">{p.sku}</div>
                          </div>
                          <div className="font-mono text-xs font-bold text-[#ff6b72] shrink-0">
                            {p.priceOnRequest ? "Quote" : formatLKR(p.priceLKR)}
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="p-3 text-center text-xs text-zinc-400">
                        No matching products found.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile / Tablet Portrait Modern Dual-Label Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="desk:hidden border-t border-white/10 bg-[#1a2638] px-3.5 sm:px-5 py-4 shadow-2xl space-y-3.5">
              <div className="flex items-center justify-between px-1">
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-400">
                  Explore Hands Holding
                </span>
                <span className="font-mono text-[10px] font-bold text-[#ff7a82]">
                  Negombo Flagship
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {visibleNavLinks.map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`group flex items-center gap-2.5 rounded-2xl px-3 py-2.5 border transition ${active
                        ? "border-[#D91A1A] bg-gradient-to-br from-[#D91A1A] to-[#9e1219] text-white shadow-md shadow-red-950/50"
                        : "border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/[0.08]"
                        }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${active
                          ? "border-white/25 bg-white/15 text-white"
                          : `border-white/10 bg-black/40 ${item.accent}`
                          }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-extrabold leading-tight truncate">
                          {item.label}
                        </div>
                        <div
                          className={`text-[10px] font-medium truncate mt-0.5 ${active ? "text-white/85" : "text-zinc-400"
                            }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Direct Service Division Shortcuts */}
              <div className="pt-2.5 border-t border-white/10 grid grid-cols-3 gap-1.5">
                <Link
                  href="/services?mode=computers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#ff4d5a]/45 bg-[#D91A1A]/18 py-2 px-2 text-[10.5px] font-bold text-rose-200"
                >
                  <Laptop className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Zee PC</span>
                </Link>
                <Link
                  href="/services?mode=ac"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/12 py-2 px-2 text-[10.5px] font-bold text-sky-300"
                >
                  <Wind className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">AC Service</span>
                </Link>
                <Link
                  href="/services?mode=elevators"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-gradient-to-r from-[#15803d]/25 to-[#92400e]/25 py-2 px-2 text-[10.5px] font-bold text-amber-200"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Elevators</span>
                </Link>
              </div>
            </div>
          )}
        </header>
      </div>

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Upgraded Dark Obsidian Google Reviews Showcase — ONLY on Home & Contact Pages */}
      {(pathname === "/" || pathname === "/contact") && <CustomerReviewsStrip />}

      {/* Modern Architectural Dark Obsidian & Crimson Footer */}
      <footer className="bg-techno-dark relative overflow-hidden text-slate-300 border-t border-white/10">
        <div
          aria-hidden="true"
          className="h-[2.5px] w-full"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, #8f1d1e 18%, #D91A1A 50%, #ff4d58 72%, transparent 100%)",
          }}
        />
        <WatermarkDisplay
          text={siteContent.storeName || "HANDS HOLDING"}
          tone="dark"
          className="pointer-events-none select-none w-full text-center pt-5 -mb-5 text-[clamp(2.8rem,10.5vw,9rem)]"
        />

        {/* Compact Animated Social Media Showcase Band (100% Editable in Admin Settings) */}
        {activeSocialCount > 0 && (
          <div className="border-b border-white/10 bg-gradient-to-b from-white/[0.02] to-transparent">
            <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-4 sm:py-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-3">
                <div className="inline-flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff6b72] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#d4181f]" />
                  </span>
                  <span className="font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-white">
                    {socialConfig.heading || `Connect With ${siteContent.storeName}`}
                  </span>
                </div>
                <p className="text-[10.5px] sm:text-[11px] text-slate-400">
                  {socialConfig.subheading}
                </p>
              </div>

              <div
                className={`grid grid-cols-2 ${activeSocialCount === 1
                  ? "sm:grid-cols-1 max-w-xs"
                  : activeSocialCount === 2
                    ? "sm:grid-cols-2 max-w-xl"
                    : activeSocialCount === 3
                      ? "sm:grid-cols-3"
                      : "sm:grid-cols-4"
                  } gap-2 sm:gap-2.5 lg:gap-3`}
              >
                {/* Facebook */}
                {socialConfig.facebook?.enabled && (
                  <a
                    href={socialConfig.facebook.url || "https://www.facebook.com/handsholding.lk"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-white/12 bg-gradient-to-br from-[#212224] via-[#18181A] to-[#0D0D0E] px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/30 transition-all duration-300 hover:-translate-y-1 hover:border-[#D91A1A]/80 hover:from-[#462022] hover:to-[#212224] hover:shadow-[0_10px_24px_-8px_rgba(217,26,26,0.45)]"
                  >
                    <div className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#1877F2] text-white shadow-md transition-transform duration-300 group-hover:scale-108 group-hover:-rotate-6">
                      <FaFacebookF className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-white">
                          {socialConfig.facebook.label || "Facebook"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#BFBFBF] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-[#BFBFBF] truncate group-hover:text-white/90">
                        {socialConfig.facebook.handle}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-[#7F7F7F] truncate group-hover:text-[#ff9c9c] transition-colors">
                        {socialConfig.facebook.subtitle}
                      </div>
                    </div>
                  </a>
                )}

                {/* Instagram */}
                {socialConfig.instagram?.enabled && (
                  <a
                    href={socialConfig.instagram.url || "https://www.instagram.com/handsholding.lk"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-white/12 bg-gradient-to-br from-[#212224] via-[#18181A] to-[#0D0D0E] px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/30 transition-all duration-300 hover:-translate-y-1 hover:border-[#D91A1A]/80 hover:from-[#462022] hover:to-[#212224] hover:shadow-[0_10px_24px_-8px_rgba(217,26,26,0.45)]"
                  >
                    <div
                      className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-md transition-transform duration-300 group-hover:scale-108 group-hover:rotate-6"
                      style={{ animationDelay: "0.45s" }}
                    >
                      <FaInstagram className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-white">
                          {socialConfig.instagram.label || "Instagram"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#BFBFBF] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-[#BFBFBF] truncate group-hover:text-white/90">
                        {socialConfig.instagram.handle}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-[#7F7F7F] truncate group-hover:text-[#ff9c9c] transition-colors">
                        {socialConfig.instagram.subtitle}
                      </div>
                    </div>
                  </a>
                )}

                {/* WhatsApp (Connected to Hotline WhatsApp 072 204 2204) */}
                {socialConfig.whatsapp?.enabled && (
                  <a
                    href={buildWhatsAppUrl(
                      serviceWaNum,
                      `Hello ${siteContent.storeName} Hotline! I would like to inquire about products or services.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-white/12 bg-gradient-to-br from-[#212224] via-[#18181A] to-[#0D0D0E] px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/30 transition-all duration-300 hover:-translate-y-1 hover:border-[#D91A1A]/80 hover:from-[#462022] hover:to-[#212224] hover:shadow-[0_10px_24px_-8px_rgba(217,26,26,0.45)]"
                  >
                    <div
                      className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-md transition-transform duration-300 group-hover:scale-108 group-hover:-rotate-6"
                      style={{ animationDelay: "0.9s" }}
                    >
                      <FaWhatsapp className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-white">
                          {socialConfig.whatsapp.label || "WhatsApp"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#BFBFBF] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-[#BFBFBF] truncate group-hover:text-white/90">
                        {socialConfig.whatsapp.handle === "Direct Orders Desk"
                          ? "Hotline WhatsApp"
                          : socialConfig.whatsapp.handle || "Hotline WhatsApp"}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-[#7F7F7F] truncate group-hover:text-[#ff9c9c] transition-colors">
                        {socialConfig.whatsapp.subtitle === "Tap to Order Instantly"
                          ? `${servicePhoneDisplay} • Quick Support`
                          : socialConfig.whatsapp.subtitle}
                      </div>
                    </div>
                  </a>
                )}

                {/* TikTok */}
                {socialConfig.tiktok?.enabled && (
                  <a
                    href={socialConfig.tiktok.url || "https://www.tiktok.com/@handsholding.lk"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-white/12 bg-gradient-to-br from-[#212224] via-[#18181A] to-[#0D0D0E] px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/30 transition-all duration-300 hover:-translate-y-1 hover:border-[#D91A1A]/80 hover:from-[#462022] hover:to-[#212224] hover:shadow-[0_10px_24px_-8px_rgba(217,26,26,0.45)]"
                  >
                    <div
                      className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#000000] border border-white/20 text-white shadow-md transition-transform duration-300 group-hover:scale-108 group-hover:rotate-6"
                      style={{ animationDelay: "1.35s" }}
                    >
                      <FaTiktok className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-white">
                          {socialConfig.tiktok.label || "TikTok"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#BFBFBF] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-[#BFBFBF] truncate group-hover:text-white/90">
                        {socialConfig.tiktok.handle}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-[#7F7F7F] truncate group-hover:text-[#ff9c9c] transition-colors">
                        {socialConfig.tiktok.subtitle}
                      </div>
                    </div>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main 4-Column Footer Directory with Theme-Matched Crimson-White Hover Effects */}
        <div className="w-full max-w-[1800px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 px-3 sm:px-5 lg:px-8 py-9 sm:py-11">
          {/* Column 1: Brand + Compact Theme-Matched Hotline & Contact Buttons */}
          <div className="group/col space-y-4">
            <HandsHoldingLogo
              variant="light"
              className="rounded-lg bg-[#e6ecf4] px-1.5 py-0.5 shadow-sm"
            />
            <p className="text-xs leading-relaxed text-slate-400 transition-colors duration-300 group-hover/col:text-[#f8d7da]/90">
              {siteContent.footerAbout}
            </p>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-0.5">
              <a
                href={buildWhatsAppUrl(
                  serviceWaNum,
                  "Hello Hands Holding Hotline! I would like assistance."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-lg border border-[#d4181f]/45 bg-gradient-to-r from-[#280e14] via-[#17121c] to-[#111927] hover:border-[#ff7a82] hover:from-[#3d1119] hover:to-[#1a131c] px-2.5 py-2 text-xs font-bold shadow-sm shadow-black/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_-6px_rgba(212,24,31,0.5)]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#d4181f] to-[#ff6b72] text-white shadow-xs">
                  <MessageCircle className="h-3 w-3" />
                </span>
                <span className="flex flex-col leading-tight min-w-0">
                  <span className="text-[8.5px] font-extrabold uppercase tracking-widest text-[#ff9ca0]">
                    Hotline
                  </span>
                  <span className="font-mono text-[11px] font-extrabold text-white group-hover:text-[#ffd6d8] transition-colors truncate">
                    {servicePhoneDisplay}
                  </span>
                </span>
              </a>

              <a
                href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                className="group inline-flex items-center gap-2 rounded-lg border border-white/15 bg-gradient-to-r from-[#19121a] via-[#131722] to-[#1e1015] hover:border-[#ff7a82]/80 hover:from-[#321017] hover:to-[#18141e] px-2.5 py-2 text-xs font-bold shadow-sm shadow-black/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_-6px_rgba(212,24,31,0.45)]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/12 border border-[#ff7a82]/40 text-[#ffb4b8] group-hover:bg-[#d4181f] group-hover:text-white transition-colors">
                  <Phone className="h-3 w-3" />
                </span>
                <span className="flex flex-col leading-tight min-w-0">
                  <span className="text-[8.5px] font-extrabold uppercase tracking-widest text-slate-300 group-hover:text-[#ff9ca0] transition-colors">
                    Contact
                  </span>
                  <span className="font-mono text-[11px] font-extrabold text-white group-hover:text-[#ffd6d8] transition-colors truncate">
                    {siteContent.secondaryPhone}
                  </span>
                </span>
              </a>
            </div>
          </div>

          {/* Column 2: Online Store */}
          <div className="group/col">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white transition-colors duration-300 group-hover/col:text-[#ffd1d4]">
              Online Store
            </h4>
            <div className="mt-2 h-0.5 w-7 rounded-full bg-gradient-to-r from-[#d4181f] via-[#ff7a82] to-white/80 transition-all duration-300 group-hover/col:w-14" />
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "Electronics Spares & Robotics", href: "/shop?category=electronics-spares" },
                { label: "Lighting & Accessories", href: "/shop?category=lighting-accessories" },
                { label: "Electrical Equipment & Tools", href: "/shop?category=electrical-equipment" },
                { label: "Air Conditioner Units", href: "/shop?category=air-conditioner-units" },
                { label: "Laptops & Computer Accessories", href: "/shop?category=laptops-accessories" },
                { label: "Vehicle Decoration Lights", href: "/shop?category=vehicle-decoration-parts" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 transition-transform duration-200 hover:translate-x-1.5"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-600 transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-[#d4181f] group-hover:to-white group-hover:scale-125 group-hover:shadow-[0_0_8px_rgba(255,107,114,0.85)]" />
                    <span className="footer-hover-blend font-medium">{link.label}</span>
                  </Link>
                </li>
              ))}
              {offersLive && (
                <li>
                  <Link
                    href="/offers"
                    className="group inline-flex items-center gap-2 transition-transform duration-200 hover:translate-x-1.5"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 transition-all duration-300 group-hover:bg-[#ff7a82] group-hover:scale-125" />
                    <span className="font-semibold text-[#f8df9b] transition-colors duration-300 group-hover:text-[#ff9ca0]">
                      Special Offers &amp; Deals
                    </span>
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Column 3: Services & Info */}
          <div className="group/col">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white transition-colors duration-300 group-hover/col:text-[#ffd1d4]">
              Services &amp; Info
            </h4>
            <div className="mt-2 h-0.5 w-7 rounded-full bg-gradient-to-r from-[#d4181f] via-[#ff7a82] to-white/80 transition-all duration-300 group-hover/col:w-14" />
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "Track Order Status", href: "/quote" },
                { label: "AC Service, Gas Refill & Repair", href: "/services?mode=ac" },
                { label: "Elevator & Lift Services", href: "/services?mode=elevators" },
                { label: "Zee Computer Solutions", href: "/services?mode=computers" },
                { label: "Projects & Visual Gallery", href: "/gallery" },
                { label: "About Hands Holding", href: "/about" },
                { label: "Visit Negombo Showroom", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 transition-transform duration-200 hover:translate-x-1.5"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-600 transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-[#d4181f] group-hover:to-white group-hover:scale-125 group-hover:shadow-[0_0_8px_rgba(255,107,114,0.85)]" />
                    <span className="footer-hover-blend font-medium">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Negombo Showroom (Only Hotline + Contact Displayed) */}
          <div className="group/col">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white transition-colors duration-300 group-hover/col:text-[#ffd1d4]">
              Negombo Showroom
            </h4>
            <div className="mt-2 h-0.5 w-7 rounded-full bg-gradient-to-r from-[#d4181f] via-[#ff7a82] to-white/80 transition-all duration-300 group-hover/col:w-14" />
            <ul className="mt-4 space-y-3 text-sm">
              <li className="group flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                <MapPin className="h-4 w-4 shrink-0 text-[#e63946] mt-0.5 transition-colors group-hover:text-[#ff9ca0]" />
                <span className="footer-hover-blend leading-snug">{siteContent.address}</span>
              </li>

              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#e63946] mt-1" />
                <div className="font-mono text-xs space-y-1.5">
                  <a
                    href={buildWhatsAppUrl(
                      serviceWaNum,
                      "Hello Hands Holding Hotline! I would like assistance."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-1"
                  >
                    <span className="rounded bg-[#d4181f]/25 border border-[#ff7a82]/35 px-1.5 py-0.5 font-sans text-[10px] font-extrabold uppercase tracking-wider text-[#ffb4b8] group-hover:bg-[#d4181f] group-hover:text-white transition-colors">
                      Hotline
                    </span>
                    <span className="footer-hover-blend font-bold">{servicePhoneDisplay}</span>
                  </a>
                  <a
                    href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                    className="group flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-1"
                  >
                    <span className="rounded bg-white/10 border border-white/20 px-1.5 py-0.5 font-sans text-[10px] font-extrabold uppercase tracking-wider text-slate-200 group-hover:border-[#ff7a82]/60 group-hover:text-[#ffd6d8] transition-colors">
                      Contact
                    </span>
                    <span className="footer-hover-blend font-bold">
                      {siteContent.secondaryPhone}
                    </span>
                  </a>
                </div>
              </li>

              <li>
                <a
                  href={`mailto:${primaryEmail}`}
                  className="group flex items-center gap-2.5 transition-transform duration-200 hover:translate-x-1"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#e63946] transition-colors group-hover:text-[#ff9ca0]" />
                  <span className="footer-hover-blend">{primaryEmail}</span>
                </a>
              </li>

              <li>
                <a
                  href={
                    (siteContent.websiteUrl || "www.handsholding.lk").startsWith("http")
                      ? siteContent.websiteUrl
                      : `https://${siteContent.websiteUrl || "www.handsholding.lk"}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 transition-transform duration-200 hover:translate-x-1"
                >
                  <Globe className="h-4 w-4 shrink-0 text-[#e63946] transition-colors group-hover:text-[#ff9ca0]" />
                  <span className="footer-hover-blend">
                    {(siteContent.websiteUrl || "www.handsholding.lk").replace(/^https?:\/\//, "")}
                  </span>
                </a>
              </li>

              <li className="group flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                <Clock className="h-4 w-4 shrink-0 text-[#e63946] mt-0.5 transition-colors group-hover:text-[#ff9ca0]" />
                <span className="footer-hover-blend text-xs leading-relaxed">
                  {siteContent.openingHours}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Clean 2-Sided Bottom Copyright & Developer Credit Bar (Right-Padded So Floating WhatsApp Overlay Never Obscures It) */}
        <div className="border-t border-white/10 bg-black/25">
          <div className="w-full max-w-[1800px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-3 sm:px-5 lg:px-8 pt-5 pb-6 md:pb-7 md:pr-48 lg:pr-52 text-xs">
            <div className="group text-center sm:text-left">
              <span className="footer-hover-blend font-medium">
                © {new Date().getFullYear()} {siteContent.storeName} — Negombo, Sri Lanka. All
                rights reserved.
              </span>
            </div>

            {/* Right-Aligned Clickable Developer Credit (100% Clear of Floating WhatsApp Button) */}
            <div className="flex justify-center sm:justify-end shrink-0">
              <button
                type="button"
                onClick={() => setDevModalOpen(true)}
                className="group inline-flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 rounded-xl border border-white/8 hover:border-[#ff7a82]/45 hover:bg-white/[0.05] px-3.5 py-2 transition-all duration-300 cursor-pointer"
                aria-label="Designed and Developed by TechTitude Labs — View contact details"
              >
                <span className="footer-hover-blend text-[11px] font-medium tracking-wide">
                  Designed &amp; Developed by
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <img
                    src="/images/brand/techtitude-labs-logo.webp"
                    alt="TechTitude Labs"
                    className="h-10 sm:h-11 w-auto object-contain drop-shadow-[0_0_12px_rgba(14,165,233,0.28)] transition-transform duration-300 group-hover:scale-105"
                  />
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#ff8b92] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Techtitude Labs Contact & Live Website Modal */}
      {devModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setDevModalOpen(false)}
        >
          <div
            className="animate-fade-scale relative w-full max-w-md overflow-hidden rounded-2xl border border-sky-500/30 bg-[#0b111d] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Accent Header with Full Blended TechTitude Labs Logo */}
            <div className="relative bg-gradient-to-b from-[#040914] via-[#091529] to-[#0b111d] px-6 pt-6 pb-5 border-b border-white/10 text-center">
              <button
                type="button"
                onClick={() => setDevModalOpen(false)}
                className="absolute right-4 top-4 rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-slate-200 transition cursor-pointer"
                aria-label="Close TechTitude Labs dialog"
              >
                <X className="h-4 w-4" />
              </button>

              <img
                src="/images/brand/techtitude-labs-logo.webp"
                alt="TechTitude Labs"
                className="mx-auto h-20 w-auto object-contain drop-shadow-[0_0_18px_rgba(14,165,233,0.35)]"
              />
              <span className="mt-3 inline-block rounded-md bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                Design &amp; Software Engineering Partner
              </span>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed text-center">
                This platform was designed &amp; developed by{" "}
                <strong className="text-white">TechTitude Labs</strong> — building custom
                e-commerce systems, POS &amp; billing studios, mobile apps, and cloud web
                applications.
              </p>

              <div className="space-y-2 text-xs">
                <a
                  href="mailto:info@techtitudelabs.com"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2.5 transition"
                >
                  <span className="flex items-center gap-2.5 text-slate-200">
                    <Mail className="h-4 w-4 text-sky-400 shrink-0" />
                    <span className="font-mono">info@techtitudelabs.com</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                </a>

                <a
                  href="https://wa.me/94740747677?text=Hello%20TechTitude%20Labs!%20I%20saw%20your%20work%20on%20Hands%20Holding%20and%20would%20like%20to%20discuss%20a%20project."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 hover:bg-emerald-500/20 px-3.5 py-2.5 transition"
                >
                  <span className="flex items-center gap-2.5 text-emerald-200">
                    <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span className="font-mono font-bold">+94 74 074 7677 (WhatsApp)</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-emerald-300" />
                </a>

                <a
                  href="tel:+94740747677"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2.5 transition"
                >
                  <span className="flex items-center gap-2.5 text-slate-200">
                    <Phone className="h-4 w-4 text-indigo-400 shrink-0" />
                    <span className="font-mono">+94 74 074 7677 (Call)</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                </a>
              </div>

              {/* Primary Live Website Button */}
              <div className="pt-2 flex flex-col gap-2">
                <a
                  href="https://techtitudelabs.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#0284c7] to-[#0ea5e9] hover:brightness-110 px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-sky-950/50 transition"
                >
                  <Globe className="h-4 w-4" />
                  <span>Visit Live Website — techtitudelabs.com</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Right-Edge Action Stack (Desktop/Tablet): Collision-Free Scroll-to-Top + WhatsApp Concierge */}
      <div
        className={`${isShopFlow || isContactPage ? "hidden" : "hidden md:flex"} fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5`}
      >
        {/* Modern Faded-Logo Scroll-to-Top Orb — Clean Logo Visible at Rest, Illuminates & Glides Up on Hover */}
        <button
          type="button"
          onClick={handleScrollToTop}
          aria-label="Scroll back to top"
          title="Back to top"
          className={`group relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#141b2b]/95 via-[#0a0f1a]/95 to-[#1b0c10]/95 text-white shadow-[0_12px_30px_-6px_rgba(0,0,0,0.55)] hover:shadow-[0_0_28px_-4px_rgba(212,24,31,0.8)] ring-1 ring-white/20 hover:ring-[#ff7a82]/85 backdrop-blur-xl transition-all duration-300 cursor-pointer overflow-visible ${showScrollTop && !waWidgetOpen && !anyBlockingOverlayOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-3 scale-90 pointer-events-none"
            }`}
        >
          {/* Floating Desktop Going-Up Pill on Hover */}
          <span className="pointer-events-none absolute right-14 whitespace-nowrap inline-flex items-center gap-1 rounded-full border border-[#D91A1A]/50 bg-[#212224]/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white shadow-lg backdrop-blur-md opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
            <ChevronUp className="h-3 w-3 text-[#D91A1A]" />
            <span>Top</span>
          </span>

          {/* Rising Ambient Crimson Glow Trail on Hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 rounded-full bg-gradient-to-t from-[#d4181f]/50 via-[#d4181f]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          {/* Live Circular Scroll-Progress Ring */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 44 44"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hhScrollGradDesktop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff6b72" />
                <stop offset="55%" stopColor="#d4181f" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>
            <circle
              cx="22"
              cy="22"
              r={scrollRingRadius}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="2.4"
            />
            <circle
              ref={desktopRingRef}
              cx="22"
              cy="22"
              r={scrollRingRadius}
              fill="none"
              stroke="url(#hhScrollGradDesktop)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray={scrollRingCircumference}
              strokeDashoffset={scrollRingCircumference}
            />
          </svg>

          {/* Subtle Rising Mini Chevron Hint Above Logo (Appears Only on Hover) */}
          <ChevronUp
            aria-hidden="true"
            className="pointer-events-none absolute top-1 z-10 h-3 w-3 text-[#D91A1A] opacity-0 translate-y-1.5 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0"
          />

          {/* Faded Hands Holding Logo — Cleanly Visible at Rest, Full Vibrancy & Glides Upward on Hover */}
          <img
            src={siteContent.logoUrl || "/images/brand/hands-holding-icon-dark.webp"}
            alt="Back to top"
            className="pointer-events-none relative z-10 h-7 w-7 object-contain opacity-65 saturate-75 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:saturate-125 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:drop-shadow-[0_4px_10px_rgba(212,24,31,0.65)] select-none"
          />
        </button>

        {waWidgetOpen && (
          <div className="animate-fade-scale w-80 overflow-hidden rounded-2xl border border-white/15 bg-[#111827] shadow-2xl">
            <div className="bg-gradient-to-r from-[#0D0D0E] via-[#212224] to-[#462022] px-4 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <FaWhatsapp className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight">Hands Holding Direct</div>
                  <div className="text-[11px] text-[#BFBFBF]">Choose Orders or Hotline</div>
                </div>
              </div>
              <button
                onClick={() => setWaWidgetOpen(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 bg-[#111827]">
              <a
                href={buildWhatsAppUrl(
                  orderWaNum,
                  "Hello Hands Holding Orders Desk! I'd like to inquire about ordering electronics / lighting / robotics."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1b2335] hover:border-[#D91A1A] hover:bg-[#202b41] px-3.5 py-2.5 transition"
              >
                <div>
                  <div className="text-xs font-extrabold text-white">
                    Shop Orders &amp; Delivery
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700">
                    Instant WhatsApp Order Redirect
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#D91A1A] shrink-0" />
              </a>

              <a
                href={buildWhatsAppUrl(
                  serviceWaNum,
                  "Hello Hands Holding Service Desk! I need assistance with AC servicing / repair or elevator services."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1b2335] hover:border-[#D91A1A] hover:bg-[#202b41] px-3.5 py-2.5 transition"
              >
                <div>
                  <div className="text-xs font-extrabold text-white">
                    Hotline &amp; AC / Lift Support
                  </div>
                  <div className="font-mono text-[11px] font-bold text-[#8F1D1E]">
                    Hotline WhatsApp: {servicePhoneDisplay}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#D91A1A] shrink-0" />
              </a>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setWaWidgetOpen((v) => !v)}
          className="group flex items-center gap-2 rounded-full bg-[#16a34a]/95 hover:bg-[#15803d] backdrop-blur-md ring-1 ring-white/20 px-4 py-2.5 text-white shadow-xl shadow-emerald-950/35 transition hover:scale-105 cursor-pointer"
          aria-label="WhatsApp Direct Chat"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="text-xs font-bold tracking-wide">WhatsApp Us</span>
        </button>
      </div>

      {/* Mobile-Only Collision-Free Faded-Logo Scroll-to-Top Orb */}
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label="Scroll back to top"
        title="Back to top"
        className={`${isShopFlow || isContactPage ? "hidden" : "md:hidden"} group fixed bottom-[74px] right-3.5 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#141b2b]/95 via-[#0a0f1a]/95 to-[#1b0c10]/95 active:scale-95 text-white shadow-[0_10px_24px_-6px_rgba(0,0,0,0.55)] ring-1 ring-white/20 backdrop-blur-xl transition-all duration-300 cursor-pointer ${showScrollTop && !mobileMenuOpen && !searchOpen && !anyBlockingOverlayOpen
          ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
          : "opacity-0 translate-y-3 scale-90 pointer-events-none"
          }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-full bg-gradient-to-t from-[#d4181f]/40 via-transparent to-transparent opacity-60 group-active:opacity-100 transition-opacity"
        />
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 44 44"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="hhScrollGradMobile" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff6b72" />
              <stop offset="60%" stopColor="#d4181f" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>
          <circle
            cx="22"
            cy="22"
            r={scrollRingRadius}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="2.4"
          />
          <circle
            ref={mobileRingRef}
            cx="22"
            cy="22"
            r={scrollRingRadius}
            fill="none"
            stroke="url(#hhScrollGradMobile)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={scrollRingCircumference}
            strokeDashoffset={scrollRingCircumference}
          />
        </svg>
        <ChevronUp
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 z-10 h-2.5 w-2.5 text-[#D91A1A]"
        />
        <img
          src={siteContent.logoUrl || "/images/brand/hands-holding-icon-dark.webp"}
          alt="Back to top"
          className="pointer-events-none relative z-10 h-6.5 w-6.5 object-contain opacity-70 saturate-75 transition-all duration-200 group-active:opacity-100 group-active:saturate-125 group-active:-translate-y-1 select-none"
        />
      </button>

      {/* Mobile Bottom Navigation Bar — Dark Frosted Obsidian */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 grid border-t border-white/10 bg-[#090a0e]/95 backdrop-blur-xl md:hidden shadow-[0_-6px_24px_rgba(0,0,0,0.65)] ${offersLive ? "grid-cols-5" : "grid-cols-4"
          }`}
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-bold ${pathname === "/" ? "text-[#ff3b47]" : "text-zinc-400"
            }`}
        >
          <Home className="h-4 w-4 mb-0.5" />
          <span>Home</span>
        </Link>
        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-bold ${pathname.startsWith("/shop") ? "text-[#ff3b47]" : "text-zinc-400"
            }`}
        >
          <Store className="h-4 w-4 mb-0.5" />
          <span>Shop All</span>
        </Link>
        {offersLive && (
          <Link
            href="/offers"
            className={`flex flex-col items-center justify-center py-2 text-[10px] font-bold ${pathname.startsWith("/offers") ? "text-[#ff3b47]" : "text-zinc-400"
              }`}
          >
            <Gift className="h-4 w-4 mb-0.5" />
            <span>Offers</span>
          </Link>
        )}
        <Link
          href="/services"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-bold ${pathname.startsWith("/services") ? "text-[#ff3b47]" : "text-zinc-400"
            }`}
        >
          <Wrench className="h-4 w-4 mb-0.5" />
          <span>Services</span>
        </Link>
        <a
          href={buildWhatsAppUrl(
            orderWaNum,
            "Hello Hands Holding Orders Desk! I'd like to inquire about an order."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-2 text-[10px] font-bold text-emerald-400"
        >
          <MessageCircle className="h-4 w-4 mb-0.5" />
          <span>Order WA</span>
        </a>
      </div>

      {/* Instagram / TikTok-Style Floating Likes, Comments & WhatsApp Share Rail (Admin Toggleable) */}
      <EngagementRail
        storeName={siteContent.storeName}
        enabled={initialLaunch?.engagementRailEnabled ?? true}
        hidden={anyBlockingOverlayOpen || waWidgetOpen || mobileMenuOpen || searchOpen || isShopFlow || isContactPage}
        mobileElevated={showScrollTop}
      />

      {/* Scroll-Triggered "Launching Week!!" Feedback & Friend Share Banner (Admin Toggleable) */}
      <LaunchWeekBanner
        enabled={initialLaunch?.launchWeekBannerEnabled ?? true}
        engagementEnabled={initialLaunch?.engagementRailEnabled ?? true}
        badgeText={initialLaunch?.launchWeekBadge || "LAUNCHING WEEK!!"}
        title={initialLaunch?.launchWeekTitle || "We Need Your Help to Improve Our Website!"}
        message={
          initialLaunch?.launchWeekMessage ||
          "Take a look around, tap Like, share your thoughts & suggestions with us, and share this website with a useful friend of yours!"
        }
        storeName={siteContent.storeName}
        hidden={anyBlockingOverlayOpen || waWidgetOpen || mobileMenuOpen || searchOpen || isShopFlow || isContactPage}
      />

      {/* Global Storefront Modals, Drawers & Cookie Consent */}
      <CartDrawer />
      <QuickViewModal />
      <ChristmasOfferPopup />
      <CookieConsentBanner />
    </div>
  );
}
