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
  LayoutDashboard,
  Gift,
  ChevronRight,
  Clock,
  Mail,
  Home,
  Store,
  Wrench,
  ShieldCheck,
  Globe2,
  ArrowUpRight,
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
    unreadOrdersCount,
    unreadInquiriesCount,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [waWidgetOpen, setWaWidgetOpen] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.status === "active" &&
          (p.name.toLowerCase().includes(q) ||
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

  const totalAdminAlerts = unreadOrdersCount + unreadInquiriesCount;

  return (
    <div className="bg-techno-canvas min-h-screen flex flex-col pb-16 md:pb-0 overflow-x-clip">
      {/* Editable Announcement Bar */}
      {siteContent.announcementEnabled && (
        <div className="relative bg-gradient-to-r from-[#090d14] via-[#131b29] to-[#4a0b10] text-white border-b border-white/10">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 py-2 text-[11px] sm:text-xs">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f5d073]" />
              <span className="font-medium text-white/95 truncate">
                {siteContent.announcementText}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {christmasPopup.enabled && (
                <button
                  type="button"
                  onClick={() => setChristmasModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#e8c56b]/20 hover:bg-[#e8c56b]/30 border border-[#e8c56b]/40 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#f8df9b] transition cursor-pointer"
                >
                  <Gift className="h-3 w-3" />
                  <span>{siteContent.announcementCta || "Offers"}</span>
                </button>
              )}
              <span className="hidden lg:inline-flex items-center gap-1.5 text-white/75">
                <Phone className="h-3 w-3 text-emerald-400" />
                <span className="font-mono">{siteContent.secondaryPhone}</span>
                <span>•</span>
                <span className="font-mono">072 204 2204</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Header — Sleek Metallic Frosted Techno Bar */}
      <header className="sticky top-0 z-50 border-b border-slate-300/85 bg-[#f7f9fc]/92 backdrop-blur-xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.08)]">
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div className="flex h-15 sm:h-[70px] items-center justify-between gap-2 sm:gap-4">
            {/* Logo */}
            <Link href="/" className="shrink-0">
              <HandsHoldingLogo variant="light" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {NAV_LINKS.map((item) => {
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

            {/* Right Utility Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Wide-Desktop Search Bar (only when plenty of width so it never squishes) */}
              <div className="relative hidden 2xl:block w-60">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, SKU..."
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
                                {p.sku} • {p.brand}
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

              {/* Clean Search Trigger for Mobile / Tablet / Laptop (<= 2xl) */}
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

              <Link
                href="/admin"
                className="relative hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition"
                title="Store Admin Portal"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-slate-600" />
                <span>Admin</span>
                {totalAdminAlerts > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#d4181f] px-1 text-[10px] font-bold text-white">
                    {totalAdminAlerts}
                  </span>
                )}
              </Link>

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

        {/* Expandable Clean Search Bar (Mobile / Tablet / Laptop) */}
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
                    placeholder="Search LED lights, SHARP AC, Arduino, spot welder, SKU..."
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
              {NAV_LINKS.map((item) => {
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
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 rounded-xl bg-[#0d1117] px-3.5 py-2.5 text-sm font-semibold text-white"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Admin Portal</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Modern Architectural Techno Footer */}
      <footer className="bg-techno-dark mt-10 sm:mt-14 text-slate-300 border-t-2 border-[#d4181f]/60">
        <div className="border-b border-white/10">
          <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 px-4 sm:px-6 py-7 sm:py-8">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#d4181f]/15 text-[#f87171]">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">Your Safety Our Priority</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                  Genuine warranties &amp; certified engineering.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">WhatsApp Orders</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                  Direct SKU orders on 072 204 2204.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                <Globe2 className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">LK · Maldives · U.A.E</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                  Regional elevator, escalator &amp; HVAC projects.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">Negombo HQ</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                  156/A, Mirigama Rd, Deen Junction.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 px-4 sm:px-6 py-10 sm:py-12">
          <div className="space-y-4">
            <HandsHoldingLogo variant="dark" />
            <p className="text-xs leading-relaxed text-slate-400">
              Hands Holding bridges Sri Lanka&apos;s most comprehensive retail &amp; wholesale
              electronics showroom with turnkey commercial vertical transportation and HVAC
              engineering services across Sri Lanka, Maldives, and U.A.E.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  "Hello Hands Holding! I'd like to inquire about your products/services."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] px-3.5 py-2 text-xs font-bold text-white transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Hotline</span>
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Admin Panel</span>
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Retail Storefront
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
                  Arduino &amp; School Robotics Kits
                </Link>
              </li>
              <li>
                <Link href="/shop?category=electronic-components" className="hover:text-white transition">
                  ICs, Transistors &amp; Components
                </Link>
              </li>
              <li>
                <Link href="/offers" className="text-[#f8df9b] hover:underline">
                  Special Seasonal Offers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Engineering &amp; Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/services" className="hover:text-white transition">
                  Elevators &amp; Escalators
                </Link>
              </li>
              <li>
                <Link href="/services#solutions" className="hover:text-white transition">
                  Travelators &amp; Dumbwaiters
                </Link>
              </li>
              <li>
                <Link href="/services#solutions" className="hover:text-white transition">
                  Car Parking &amp; Hydraulic Systems
                </Link>
              </li>
              <li>
                <Link href="/services#ac-service" className="hover:text-white transition">
                  Commercial &amp; Home AC Service
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition">
                  Product &amp; Project Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About Hands Holding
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
                <div className="font-mono text-xs space-y-0.5">
                  <div>Hotline / WA: +94 72 204 2204</div>
                  <div>Landline: {siteContent.secondaryPhone}</div>
                  <div>
                    Service Desk: {siteContent.servicePhone} / {siteContent.altMobile}
                  </div>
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
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-5 text-xs text-slate-500">
            <div>
              © {new Date().getFullYear()} {siteContent.storeName} (Pvt) Ltd. All rights reserved.
              www.handsholding.lk
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {["Cash on Delivery", "Bank Transfer", "PayHere Ready", "WhatsApp Express"].map(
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

      {/* Floating WhatsApp Direct Concierge Widget (hidden on small mobile where bottom nav has WhatsApp) */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5">
        {waWidgetOpen && (
          <div className="animate-fade-scale w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="bg-[#0c3b2e] px-4 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight">Hands Holding Direct</div>
                  <div className="text-[11px] text-emerald-200">Typically replies in 5 mins</div>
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
              {[
                {
                  title: "Order Electronics & Spare Parts",
                  msg: "Hello Hands Holding! I'd like to inquire about ordering electronics / LED lighting.",
                },
                {
                  title: "Book AC Service or Split AC Unit",
                  msg: "Hello Hands Holding! I need assistance with AC servicing / SHARP Split AC purchase.",
                },
                {
                  title: "Elevator / Escalator B2B Quote",
                  msg: "Hello Hands Holding Engineering Team! I'd like to request a commercial elevator/escalator quote.",
                },
              ].map((item) => (
                <a
                  key={item.title}
                  href={buildWhatsAppUrl(siteContent.whatsappNumber, item.msg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40 transition"
                >
                  <span>{item.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                </a>
              ))}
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
      <div className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/96 backdrop-blur-lg md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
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
        <Link
          href="/offers"
          className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${
            pathname.startsWith("/offers") ? "text-[#d4181f]" : "text-slate-500"
          }`}
        >
          <Gift className="h-4 w-4 mb-0.5" />
          <span>Offers</span>
        </Link>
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
            siteContent.whatsappNumber,
            "Hello Hands Holding! I'd like to inquire about an order."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-2 text-[10px] font-bold text-emerald-700"
        >
          <MessageCircle className="h-4 w-4 mb-0.5" />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* Global Storefront Modals & Drawers */}
      <CartDrawer />
      <QuickViewModal />
      <ChristmasOfferPopup />
    </div>
  );
}
