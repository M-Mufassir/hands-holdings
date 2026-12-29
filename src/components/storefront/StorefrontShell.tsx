"use client";

import React, { useMemo, useState } from "react";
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
  ShieldCheck,
  Truck,
  ArrowUpRight,
  Globe,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { CartDrawer } from "./CartDrawer";
import { ChristmasOfferPopup } from "./ChristmasOfferPopup";
import { QuickViewModal } from "./QuickViewModal";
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
    setCartOpen,
    christmasPopup,
    setChristmasModalOpen,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [waWidgetOpen, setWaWidgetOpen] = useState(false);
  const [devModalOpen, setDevModalOpen] = useState(false);

  const orderWaNum = siteContent.whatsappNumber || "94722022402";
  const serviceWaNum = siteContent.serviceWhatsappNumber || "94722042204";
  const orderPhoneDisplay = formatLocalPhone(orderWaNum, "072 202 2402");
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
      {/* === EYE-CATCHING HIGH-CONTRAST TOP PROMO & DUAL-HOTLINE UTILITY BAR === */}
      {siteContent.announcementEnabled && (
        <div className="relative bg-gradient-to-r from-[#0a0f1a] via-[#1c0c13] to-[#7c0d14] text-white border-b border-red-500/35 shadow-md">
          <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8 py-2">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
              {/* Promo Message + Bright Offer Pill */}
              <div className="flex items-center justify-between lg:justify-start gap-2.5 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/20 border border-amber-300/40">
                    <Sparkles className="h-3 w-3 text-amber-300" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold tracking-wide text-white truncate">
                    {topBarMessage}
                  </span>
                </div>

                {offersLive && (
                  <button
                    type="button"
                    onClick={() => setChristmasModalOpen(true)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 px-3 py-1 text-[10px] sm:text-[11px] font-extrabold text-[#0d1117] shadow-sm transition cursor-pointer"
                  >
                    <Gift className="h-3 w-3" />
                    <span>{siteContent.announcementCta || "View Offers"}</span>
                  </button>
                )}
              </div>

              {/* High-Visibility Clickable Order, Service & Showroom Hotline Pills */}
              <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 shrink-0 overflow-x-auto no-scrollbar">
                <a
                  href={buildWhatsAppUrl(
                    orderWaNum,
                    "Hello Hands Holding Orders Desk! I would like to place an electronics order."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-2.5 py-1 text-[11px] sm:text-xs font-extrabold text-[#052e16] shadow-sm transition"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span className="uppercase tracking-wider text-[9px] sm:text-[10px] opacity-85">
                    Orders:
                  </span>
                  <span className="font-mono tracking-tight">{orderPhoneDisplay}</span>
                </a>

                <a
                  href={buildWhatsAppUrl(
                    serviceWaNum,
                    "Hello Hands Holding Service Desk! I need AC / Lift servicing assistance."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 px-2.5 py-1 text-[11px] sm:text-xs font-extrabold text-[#082f49] shadow-sm transition"
                >
                  <Wrench className="h-3.5 w-3.5 shrink-0" />
                  <span className="uppercase tracking-wider text-[9px] sm:text-[10px] opacity-85">
                    Service:
                  </span>
                  <span className="font-mono tracking-tight">{servicePhoneDisplay}</span>
                </a>

                <a
                  href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                  className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-2.5 py-1 text-xs font-extrabold text-white transition"
                >
                  <Phone className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span className="font-mono">{siteContent.secondaryPhone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Header — Sleek Metallic Frosted Techno Bar */}
      <header className="sticky top-0 z-50 border-b border-slate-300/85 bg-[#f7f9fc]/94 backdrop-blur-xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.08)]">
        <div className="w-full max-w-[1800px] mx-auto px-3 sm:px-5 lg:px-8">
          <div className="flex h-15 sm:h-[70px] items-center justify-between gap-2 sm:gap-4">
            <Link href="/" className="shrink-0">
              <HandsHoldingLogo variant="light" />
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {visibleNavLinks.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-2.5 xl:px-3 py-2 text-[13px] xl:text-sm font-semibold transition whitespace-nowrap ${
                      active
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
              <div className="relative hidden 2xl:block w-60">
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
                className={`2xl:hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border transition cursor-pointer ${
                  searchOpen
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
                className="inline-flex lg:hidden h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Clean Search Bar */}
        {searchOpen && (
          <div className="2xl:hidden border-t border-slate-200 bg-white px-3 sm:px-6 py-3 shadow-lg">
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

        {/* Mobile / Tablet Slide-down Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-xl">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {visibleNavLinks.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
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

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Modern Architectural Techno Footer (Negombo HQ — Online Electronics Focus) */}
      <footer className="bg-techno-dark mt-10 sm:mt-14 text-slate-300 border-t-2 border-[#d4181f]/60">
        <div className="border-b border-white/10">
          <div className="w-full max-w-[1800px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 px-3 sm:px-5 lg:px-8 py-7 sm:py-8">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#d4181f]/15 text-[#f87171]">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">Your Safety Our Priority</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                  Genuine warranties &amp; tested electronics.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">Orders WhatsApp</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-300 font-mono">
                  {orderPhoneDisplay}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                <Wrench className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">AC &amp; Lift Service</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-300 font-mono">
                  {servicePhoneDisplay}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Truck className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">Island-Wide Delivery</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                  Dispatched daily from Negombo HQ.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-[1800px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 px-3 sm:px-5 lg:px-8 py-10 sm:py-12">
          <div className="space-y-4">
            <HandsHoldingLogo variant="dark" />
            <p className="text-xs leading-relaxed text-slate-400">
              Headquartered at Deen Junction, Negombo, Hands Holding is Sri Lanka&apos;s trusted
              online &amp; retail destination for LED lighting, Arduino &amp; ESP32 robotics,
              welding tools, electronic spare parts, SHARP air conditioners, and certified AC &amp;
              lift servicing.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={buildWhatsAppUrl(
                  orderWaNum,
                  "Hello Hands Holding Orders Desk! I'd like to order electronics products."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] px-3 py-2 text-xs font-bold text-white transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Orders: {orderPhoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  serviceWaNum,
                  "Hello Hands Holding Service Desk! I'd like to book AC / Lift servicing."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-2 text-xs font-bold text-white transition"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>Service: {servicePhoneDisplay}</span>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Online Store
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/shop?category=led-solar-lighting" className="hover:text-white transition">
                  LED &amp; Solar Lighting
                </Link>
              </li>
              <li>
                <Link href="/shop?category=air-conditioning-fans" className="hover:text-white transition">
                  Air Conditioners &amp; Ceiling Fans
                </Link>
              </li>
              <li>
                <Link href="/shop?category=soldering-welding-tools" className="hover:text-white transition">
                  Spot Welders &amp; Soldering Gear
                </Link>
              </li>
              <li>
                <Link href="/shop?category=arduino-robotics" className="hover:text-white transition">
                  Arduino, ESP32 &amp; Robotics Kits
                </Link>
              </li>
              <li>
                <Link href="/shop?category=electronic-components" className="hover:text-white transition">
                  ICs, Transistors &amp; Components
                </Link>
              </li>
              {offersLive && (
                <li>
                  <Link href="/offers" className="text-[#f8df9b] hover:underline">
                    Special Offers &amp; Deals
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Services &amp; Info
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/services" className="hover:text-white transition">
                  AC Service, Gas Refill &amp; Repair
                </Link>
              </li>
              <li>
                <Link href="/services?mode=elevators" className="hover:text-white transition">
                  Elevator &amp; Lift Services
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition">
                  Showroom &amp; Product Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About Hands Holding
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  Visit Negombo Showroom
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Negombo Showroom HQ
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#d4181f] mt-0.5" />
                <span>{siteContent.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#d4181f] mt-0.5" />
                <div className="font-mono text-xs space-y-1">
                  <div className="text-emerald-400 font-bold">Orders WA: {orderPhoneDisplay}</div>
                  <div className="text-sky-400 font-bold">Service WA: {servicePhoneDisplay}</div>
                  <div>Landline: {siteContent.secondaryPhone}</div>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#d4181f]" />
                <span>{siteContent.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#d4181f] mt-0.5" />
                <span className="text-xs">{siteContent.openingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="w-full max-w-[1800px] mx-auto grid grid-cols-1 lg:grid-cols-3 items-center gap-4 px-3 sm:px-5 lg:px-8 py-5 text-xs text-slate-500">
            <div className="text-center lg:text-left">
              © {new Date().getFullYear()} {siteContent.storeName} (Pvt) Ltd — Negombo, Sri Lanka.
              All rights reserved.
            </div>

            {/* Middle-Aligned Clickable Developer Credit (Blended Transparent TechTitude Labs Full Logo) */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDevModalOpen(true)}
                className="group inline-flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 rounded-xl border border-transparent hover:border-sky-400/35 hover:bg-white/[0.04] px-3.5 py-2 transition cursor-pointer"
                aria-label="Designed and Developed by TechTitude Labs — View contact details"
              >
                <span className="text-[11px] font-medium tracking-wide text-slate-400 group-hover:text-slate-200 transition">
                  Designed &amp; Developed by
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <img
                    src="/images/brand/techtitude-labs-logo.webp"
                    alt="TechTitude Labs"
                    className="h-11 sm:h-12 w-auto object-contain drop-shadow-[0_0_12px_rgba(14,165,233,0.28)] transition-transform duration-300 group-hover:scale-105"
                  />
                  <ArrowUpRight className="h-3.5 w-3.5 text-sky-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2">
              {["Cash on Delivery", "Bank Transfer", "Negombo Pickup", "WhatsApp Orders"].map(
                (badge) => (
                  <span
                    key={badge}
                    className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300"
                  >
                    {badge}
                  </span>
                )
              )}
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

      {/* Floating Dual-Channel WhatsApp Concierge Widget (Orders vs Service cleanly separated!) */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5">
        {waWidgetOpen && (
          <div className="animate-fade-scale w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="bg-[#0c3b2e] px-4 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight">Hands Holding Direct</div>
                  <div className="text-[11px] text-emerald-200">Choose Orders or Service Desk</div>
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
                  <div className="font-mono text-[11px] font-bold text-emerald-700">
                    WhatsApp: {orderPhoneDisplay}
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
                    AC Repair &amp; Lift Services
                  </div>
                  <div className="font-mono text-[11px] font-bold text-sky-700">
                    WhatsApp: {servicePhoneDisplay}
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
          className="group flex items-center gap-2 rounded-full bg-[#16a34a] hover:bg-[#15803d] px-4 py-3 text-white shadow-xl shadow-emerald-900/25 transition hover:scale-105 cursor-pointer"
          aria-label="WhatsApp Direct Chat"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="text-xs font-bold tracking-wide">WhatsApp Us</span>
        </button>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 grid border-t border-slate-200 bg-white/96 backdrop-blur-lg md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)] ${
          offersLive ? "grid-cols-5" : "grid-cols-4"
        }`}
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${
            pathname === "/" ? "text-[#d4181f]" : "text-slate-500"
          }`}
        >
          <Home className="h-4 w-4 mb-0.5" />
          <span>Home</span>
        </Link>
        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${
            pathname.startsWith("/shop") ? "text-[#d4181f]" : "text-slate-500"
          }`}
        >
          <Store className="h-4 w-4 mb-0.5" />
          <span>Shop</span>
        </Link>
        {offersLive && (
          <Link
            href="/offers"
            className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${
              pathname.startsWith("/offers") ? "text-[#d4181f]" : "text-slate-500"
            }`}
          >
            <Gift className="h-4 w-4 mb-0.5" />
            <span>Offers</span>
          </Link>
        )}
        <Link
          href="/services"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${
            pathname.startsWith("/services") ? "text-[#d4181f]" : "text-slate-500"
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

      {/* Global Storefront Modals & Drawers */}
      <CartDrawer />
      <QuickViewModal />
      <ChristmasOfferPopup />
    </div>
  );
}
