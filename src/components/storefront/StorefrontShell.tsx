"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  Clock,
  Mail,
  Home,
  Store,
  Wrench,
  ArrowUpRight,
  Globe,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { CartDrawer } from "./CartDrawer";
import { ChristmasOfferPopup } from "./ChristmasOfferPopup";
import { QuickViewModal } from "./QuickViewModal";
import { CookieConsentBanner } from "./CookieConsentBanner";
import { CustomerReviewsStrip } from "./CustomerReviewsStrip";
import { buildWhatsAppUrl, formatLKR } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Services", href: "/services" },
  { label: "Offers", href: "/offers" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function formatLocalPhone(waIntl: string, fallback: string): string {
  const digits = (waIntl || "").replace(/\D/g, "");
  if (digits.startsWith("94") && digits.length === 11) {
    const local = "0" + digits.slice(2);
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return fallback;
}

export function StorefrontShell({ children }: { children: React.ReactNode }) {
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
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setShowTopUtilityBar(y > 70);
      setShowScrollTop(y > 340);
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const anyBlockingOverlayOpen =
    cartOpen || christmasModalOpen || Boolean(quickViewProduct) || devModalOpen;
  const scrollRingRadius = 18;
  const scrollRingCircumference = 2 * Math.PI * scrollRingRadius;
  const scrollRingOffset = scrollRingCircumference * (1 - scrollProgress);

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
    <div className="bg-techno-canvas min-h-screen flex flex-col pb-16 md:pb-0 overflow-x-clip">
      {/* Sticky Header Stack: Main Navbar + Scroll-Revealed Ultra-Compact Utility Bar */}
      <div className="sticky top-0 z-50">
        {/* === SCROLL-REVEAL COMPACT TOP UTILITY BAR (Hidden at Page Top, Appears Smoothly on Scroll Down) === */}
        {siteContent.announcementEnabled && (
          <div
            aria-hidden={!showTopUtilityBar}
            className={`overflow-hidden transition-all duration-300 ease-out bg-gradient-to-r from-[#0a0f1a] via-[#1c0c13] to-[#7c0d14] text-white ${showTopUtilityBar
                ? "max-h-14 sm:max-h-12 opacity-100 border-b border-red-500/35 shadow-sm"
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
                  <a
                    href={buildWhatsAppUrl(
                      orderWaNum,
                      "Hello Hands Holding! I would like to place an electronics order."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:from-[#e4242b] hover:to-[#c4151c] border border-white/20 px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-[9.5px] sm:text-[11px] font-extrabold text-white shadow-xs transition"
                  >
                    <MessageCircle className="h-3 w-3 shrink-0 text-[#ffd6d8]" />
                    <span className="sm:hidden">Order WA</span>
                    <span className="hidden sm:inline">Order on WhatsApp</span>
                  </a>

                  <a
                    href={buildWhatsAppUrl(
                      serviceWaNum,
                      "Hello Hands Holding Hotline! I would like assistance."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 rounded-md bg-white/12 hover:bg-white/20 border border-[#ff7a82]/40 px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-[9.5px] sm:text-[11px] font-extrabold text-white transition"
                  >
                    <Phone className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0 text-[#ff8b92]" />
                    <span className="hidden xs:inline sm:inline uppercase tracking-wider text-[8.5px] sm:text-[9.5px] text-[#ffc4c8]">
                      Hotline:
                    </span>
                    <span className="font-mono tracking-tight text-white">
                      {servicePhoneDisplay}
                    </span>
                  </a>

                  <a
                    href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                    className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 border border-white/25 px-2.5 py-1 text-[11px] font-extrabold text-white transition"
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
        )}

        {/* Main Navbar — Sleek Metallic Frosted Techno Bar */}
        <header className="border-b border-slate-300/85 bg-[#f7f9fc]/94 backdrop-blur-xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.08)]">
          <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
            <div className="flex h-15 sm:h-[70px] items-center justify-between gap-2 sm:gap-4">
              <Link href="/" className="shrink-0">
                <HandsHoldingLogo variant="light" />
              </Link>

              <nav className="hidden desk:flex items-center gap-0.5 xl:gap-1">
                {visibleNavLinks.map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded-lg px-2 desk:px-2.5 xl:px-3 py-2 text-[12.5px] xl:text-sm font-semibold transition whitespace-nowrap ${active
                          ? "bg-red-50 text-[#d4181f]"
                          : "text-slate-700 hover:bg-slate-100 hover:text-[#0d1117]"
                        }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="relative hidden xl:block w-52 2xl:w-64">
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Code (01209), Arduino..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-[#0d1117] focus:bg-white focus:outline-none"
                    />
                  </form>

                  {searchFocused && searchQuery.trim().length > 0 && (
                    <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl z-50">
                      {searchResults.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                          {searchResults.map((p) => (
                            <Link
                              key={p.id}
                              href={`/shop/${p.slug}`}
                              onClick={() => setSearchQuery("")}
                              className="flex items-center gap-3 p-3 hover:bg-slate-50 transition"
                            >
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="h-10 w-10 rounded-lg bg-slate-100 object-contain p-1 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold text-[#0d1117] truncate">
                                  {p.name}
                                </div>
                                <div className="text-[10px] font-mono text-slate-400">
                                  {p.itemCode ? `#${p.itemCode} • ` : ""}{p.sku} • {p.brand}
                                </div>
                              </div>
                              <div className="font-mono text-xs font-bold text-[#d4181f] shrink-0">
                                {formatLKR(p.priceLKR)}
                              </div>
                            </Link>
                          ))}
                          <button
                            type="button"
                            onMouseDown={handleSearchSubmit}
                            className="flex w-full items-center justify-center gap-1.5 bg-slate-50 py-2.5 text-xs font-bold text-[#0d1117] hover:bg-slate-100 cursor-pointer"
                          >
                            <span>All results for &ldquo;{searchQuery}&rdquo;</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 text-center text-xs text-slate-500">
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
                      ? "border-[#0d1117] bg-[#0d1117] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  aria-label="Search catalog"
                >
                  {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="relative inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-[#0d1117] hover:bg-[#d4181f] px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                  aria-label="Open shopping cart"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="hidden sm:inline">Cart</span>
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/20 px-1.5 font-mono text-[11px] font-bold">
                    {cartCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen((o) => !o);
                    setSearchOpen(false);
                  }}
                  className="inline-flex desk:hidden h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Expandable Clean Search Bar */}
          {searchOpen && (
            <div className="xl:hidden border-t border-slate-200 bg-white px-3 sm:px-6 py-3 shadow-lg">
              <div className="mx-auto max-w-2xl relative">
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      autoFocus
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search LED lights, SHARP AC, Arduino, ESP32, spot welder..."
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#0d1117] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#d4181f] px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Search
                  </button>
                </form>

                {searchQuery.trim().length > 0 && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                    {searchResults.length > 0 ? (
                      searchResults.map((p) => (
                        <Link
                          key={p.id}
                          href={`/shop/${p.slug}`}
                          onClick={() => {
                            setSearchQuery("");
                            setSearchOpen(false);
                          }}
                          className="flex items-center gap-3 p-2.5 hover:bg-slate-50"
                        >
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-10 w-10 rounded-lg bg-slate-100 object-contain p-1 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-[#0d1117] truncate">{p.name}</div>
                            <div className="font-mono text-[10px] text-slate-400">{p.sku}</div>
                          </div>
                          <div className="font-mono text-xs font-bold text-[#d4181f] shrink-0">
                            {formatLKR(p.priceLKR)}
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="p-3 text-center text-xs text-slate-500">
                        No matching products found.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile / Tablet Portrait Slide-down Nav */}
          {mobileMenuOpen && (
            <div className="desk:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-xl">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {visibleNavLinks.map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${active
                          ? "bg-red-50 text-[#d4181f]"
                          : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </header>
      </div>

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Modern Architectural Techno Footer (Negombo HQ — Online Electronics Focus) */}
      <footer className="bg-techno-dark mt-10 sm:mt-14 text-slate-300 border-t-2 border-[#d4181f]/70">
        {/* Sliding Customer & Google Maps Reviews Preview Showcase + Write Review Modal */}
        <CustomerReviewsStrip />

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
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-[#1877F2]/30 bg-gradient-to-br from-[#1877F2]/16 via-[#0f172a]/90 to-[#090d14]/95 px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/25 transition-all duration-300 hover:-translate-y-1 hover:border-[#3b82f6]/80 hover:shadow-[0_10px_24px_-8px_rgba(24,119,242,0.5)]"
                  >
                    <div className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1877F2] to-[#0b5ed7] text-white shadow-md shadow-[#1877F2]/35 transition-transform duration-300 group-hover:scale-108 group-hover:-rotate-6">
                      <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-[#ffd6d8]">
                          {socialConfig.facebook.label || "Facebook"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-blue-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-blue-300/90 truncate">
                        {socialConfig.facebook.handle}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-slate-400 truncate group-hover:text-[#ff9ca0] transition-colors">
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
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-pink-500/30 bg-gradient-to-br from-[#dd2a7b]/16 via-[#1a1124]/90 to-[#090d14]/95 px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/25 transition-all duration-300 hover:-translate-y-1 hover:border-pink-400/80 hover:shadow-[0_10px_24px_-8px_rgba(221,42,123,0.5)]"
                  >
                    <div
                      className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-md shadow-pink-600/35 transition-transform duration-300 group-hover:scale-108 group-hover:rotate-6"
                      style={{ animationDelay: "0.45s" }}
                    >
                      <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.22.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.05.41 2.22.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.22a3.7 3.7 0 0 1-.9 1.38 3.7 3.7 0 0 1-1.38.9c-.42.16-1.05.36-2.22.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.22-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.05-.41-2.22C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.22.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.05-.36 2.22-.41 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.12 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.71 1.46 1.38 2.12a5.88 5.88 0 0 0 2.12 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.12-1.38 5.88 5.88 0 0 0 1.38-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.12A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm7.85-10.4a1.44 1.44 0 1 1-1.44-1.44 1.44 1.44 0 0 1 1.44 1.44Z" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-[#ffd6d8]">
                          {socialConfig.instagram.label || "Instagram"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-pink-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-pink-300/90 truncate">
                        {socialConfig.instagram.handle}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-slate-400 truncate group-hover:text-[#ff9ca0] transition-colors">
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
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-[#25D366]/30 bg-gradient-to-br from-[#25D366]/16 via-[#0c1d18]/90 to-[#090d14]/95 px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/25 transition-all duration-300 hover:-translate-y-1 hover:border-[#25D366]/80 hover:shadow-[0_10px_24px_-8px_rgba(37,211,102,0.45)]"
                  >
                    <div
                      className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-md shadow-emerald-600/35 transition-transform duration-300 group-hover:scale-108 group-hover:-rotate-6"
                      style={{ animationDelay: "0.9s" }}
                    >
                      <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.93-11.92 0-3.18-1.24-6.17-3.48-8.42ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.84 9.84 0 0 1-1.52-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c-.01 5.45-4.45 9.87-9.91 9.87Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-[#ffd6d8]">
                          {socialConfig.whatsapp.label || "WhatsApp"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-emerald-300/90 truncate">
                        {socialConfig.whatsapp.handle === "Direct Orders Desk"
                          ? "Hotline WhatsApp"
                          : socialConfig.whatsapp.handle || "Hotline WhatsApp"}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-slate-400 truncate group-hover:text-[#ff9ca0] transition-colors">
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
                    className="group shimmer-hover relative flex items-center gap-2.5 sm:gap-3 rounded-xl border border-cyan-400/25 bg-gradient-to-br from-[#00f2ea]/12 via-[#180d1a]/90 to-[#ff0050]/12 px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-md shadow-black/25 transition-all duration-300 hover:-translate-y-1 hover:border-[#ff0050]/70 hover:shadow-[0_10px_24px_-8px_rgba(255,0,80,0.45)]"
                  >
                    <div
                      className="animate-social-float flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b0f17] border border-white/15 shadow-[0_0_14px_-4px_rgba(0,242,234,0.45),0_0_14px_-4px_rgba(255,0,80,0.45)] transition-transform duration-300 group-hover:scale-108 group-hover:rotate-6"
                      style={{ animationDelay: "1.35s" }}
                    >
                      <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"
                          fill="#00f2ea"
                          transform="translate(-0.75 -0.45)"
                        />
                        <path
                          d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"
                          fill="#ff0050"
                          transform="translate(0.75 0.45)"
                        />
                        <path
                          d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"
                          fill="#ffffff"
                        />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate transition-colors group-hover:text-[#ffd6d8]">
                          {socialConfig.tiktok.label || "TikTok"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-cyan-300 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] font-semibold text-cyan-200/90 truncate">
                        {socialConfig.tiktok.handle}
                      </div>
                      <div className="hidden md:block text-[9.5px] font-medium uppercase tracking-wider text-slate-400 truncate group-hover:text-[#ff9ca0] transition-colors">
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
            <HandsHoldingLogo variant="dark" />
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
                { label: "Laptops, Vehicle & Elevator Parts", href: "/shop?category=laptops-accessories" },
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
                { label: "Track Quote / Upload Payment Slip", href: "/quote" },
                { label: "AC Service, Gas Refill & Repair", href: "/services" },
                { label: "Elevator & Lift Services", href: "/services?mode=elevators" },
                { label: "Showroom & Product Gallery", href: "/gallery" },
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
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5">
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
          <span className="pointer-events-none absolute right-14 whitespace-nowrap inline-flex items-center gap-1 rounded-full border border-[#ff7a82]/35 bg-[#0a0f1a]/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white shadow-lg backdrop-blur-md opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-[#ff6b72]" fill="none" aria-hidden="true">
              <path d="M2.5 7.5L6 4l3.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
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
              cx="22"
              cy="22"
              r={scrollRingRadius}
              fill="none"
              stroke="url(#hhScrollGradDesktop)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray={scrollRingCircumference}
              strokeDashoffset={scrollRingOffset}
              className="transition-[stroke-dashoffset] duration-150"
            />
          </svg>

          {/* Subtle Rising Mini Chevron Hint Above Logo (Appears Only on Hover) */}
          <svg
            viewBox="0 0 16 10"
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 z-10 h-2 w-3 text-[#ff7a82] opacity-0 translate-y-1.5 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0"
            fill="none"
          >
            <path
              d="M3 7.5L8 2.5L13 7.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Faded Hands Holding Logo — Cleanly Visible at Rest, Full Vibrancy & Glides Upward on Hover */}
          <img
            src={siteContent.logoUrl || "/images/brand/hands-holding-icon-dark.webp"}
            alt="Back to top"
            className="pointer-events-none relative z-10 h-7 w-7 object-contain opacity-65 saturate-75 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:saturate-125 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:drop-shadow-[0_4px_10px_rgba(212,24,31,0.65)] select-none"
          />
        </button>

        {waWidgetOpen && (
          <div className="animate-fade-scale w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="bg-[#0c3b2e] px-4 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight">Hands Holding Direct</div>
                  <div className="text-[11px] text-emerald-200">Choose Orders or Hotline</div>
                </div>
              </div>
              <button
                onClick={() => setWaWidgetOpen(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 bg-slate-50">
              <a
                href={buildWhatsAppUrl(
                  orderWaNum,
                  "Hello Hands Holding Orders Desk! I'd like to inquire about ordering electronics / lighting / robotics."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 hover:border-emerald-400 transition"
              >
                <div>
                  <div className="text-xs font-extrabold text-emerald-950">
                    Shop Orders &amp; Delivery
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700">
                    Instant WhatsApp Order Redirect
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-emerald-700 shrink-0" />
              </a>

              <a
                href={buildWhatsAppUrl(
                  serviceWaNum,
                  "Hello Hands Holding Service Desk! I need assistance with AC servicing / repair or elevator services."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 hover:border-sky-400 transition"
              >
                <div>
                  <div className="text-xs font-extrabold text-sky-950">
                    Hotline &amp; AC / Lift Support
                  </div>
                  <div className="font-mono text-[11px] font-bold text-sky-700">
                    Hotline WhatsApp: {servicePhoneDisplay}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-sky-700 shrink-0" />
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
        className={`md:hidden group fixed bottom-[74px] right-3.5 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#141b2b]/95 via-[#0a0f1a]/95 to-[#1b0c10]/95 active:scale-95 text-white shadow-[0_10px_24px_-6px_rgba(0,0,0,0.55)] ring-1 ring-white/20 backdrop-blur-xl transition-all duration-300 cursor-pointer ${showScrollTop && !mobileMenuOpen && !searchOpen && !anyBlockingOverlayOpen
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
            cx="22"
            cy="22"
            r={scrollRingRadius}
            fill="none"
            stroke="url(#hhScrollGradMobile)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={scrollRingCircumference}
            strokeDashoffset={scrollRingOffset}
          />
        </svg>
        <svg
          viewBox="0 0 16 10"
          aria-hidden="true"
          className="pointer-events-none absolute top-1 z-10 h-1.5 w-2.5 text-[#ff7a82]/85"
          fill="none"
        >
          <path
            d="M3 7.5L8 2.5L13 7.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <img
          src={siteContent.logoUrl || "/images/brand/hands-holding-icon-dark.webp"}
          alt="Back to top"
          className="pointer-events-none relative z-10 h-6.5 w-6.5 object-contain opacity-70 saturate-75 transition-all duration-200 group-active:opacity-100 group-active:saturate-125 group-active:-translate-y-1 select-none"
        />
      </button>

      {/* Mobile Bottom Navigation Bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 grid border-t border-slate-200 bg-white/96 backdrop-blur-lg md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)] ${offersLive ? "grid-cols-5" : "grid-cols-4"
          }`}
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${pathname === "/" ? "text-[#d4181f]" : "text-slate-500"
            }`}
        >
          <Home className="h-4 w-4 mb-0.5" />
          <span>Home</span>
        </Link>
        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${pathname.startsWith("/shop") ? "text-[#d4181f]" : "text-slate-500"
            }`}
        >
          <Store className="h-4 w-4 mb-0.5" />
          <span>Shop</span>
        </Link>
        {offersLive && (
          <Link
            href="/offers"
            className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${pathname.startsWith("/offers") ? "text-[#d4181f]" : "text-slate-500"
              }`}
          >
            <Gift className="h-4 w-4 mb-0.5" />
            <span>Offers</span>
          </Link>
        )}
        <Link
          href="/services"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${pathname.startsWith("/services") ? "text-[#d4181f]" : "text-slate-500"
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
          className="flex flex-col items-center justify-center py-2 text-[10px] font-bold text-emerald-700"
        >
          <MessageCircle className="h-4 w-4 mb-0.5" />
          <span>Order WA</span>
        </a>
      </div>

      {/* Global Storefront Modals, Drawers & Cookie Consent */}
      <CartDrawer />
      <QuickViewModal />
      <ChristmasOfferPopup />
      <CookieConsentBanner />
    </div>
  );
}
