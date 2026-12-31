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
  Gift,
  ChevronRight,
  ChevronUp,
  Clock,
  Mail,
  Home,
  Store,
  Wrench,
  Globe,
} from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6";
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

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const socialConfig = siteContent.socialLinks;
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

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const closePanels = () => {
    setSearchQuery("");
    setSearchFocused(false);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const searchBox = (autoFocus: boolean) => (
    <div className="relative w-full">
      <form onSubmit={handleSearchSubmit} role="search" className="flex h-12 overflow-hidden rounded-xl border-2 border-ink bg-white">
        <input
          autoFocus={autoFocus}
          type="search"
          aria-label="Search products"
          value={searchQuery}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name or item code, e.g. 01209"
          className="min-w-0 flex-1 px-4 text-sm text-ink placeholder:text-muted focus:outline-none"
        />
        <button type="submit" aria-label="Search" className="flex w-14 cursor-pointer items-center justify-center bg-ink text-white hover:bg-cobalt">
          <Search className="h-5 w-5" />
        </button>
      </form>

      {(searchFocused || autoFocus) && searchQuery.trim() && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-line bg-white shadow-xl">
          {searchResults.length === 0 && <p className="p-4 text-sm text-muted">No products match. Try an item code or brand.</p>}
          {searchResults.map((p) => (
            <Link key={p.id} href={`/shop/${p.slug}`} onClick={closePanels} className="flex items-center gap-3 border-b border-line p-3 last:border-0 hover:bg-mist">
              <img src={p.images[0]} alt="" className="h-11 w-11 shrink-0 object-contain" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{p.name}</span>
                <span className="block text-xs text-muted">{p.itemCode ? `Code ${p.itemCode}` : p.brand}</span>
              </span>
              <span className="shrink-0 text-sm font-bold">{p.priceOnRequest ? "Ask price" : formatLKR(p.priceLKR)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );

  const socials = [
    socialConfig?.facebook?.enabled && { Icon: FaFacebookF, label: "Facebook", href: socialConfig.facebook.url || "https://www.facebook.com/handsholding.lk" },
    socialConfig?.instagram?.enabled && { Icon: FaInstagram, label: "Instagram", href: socialConfig.instagram.url || "https://www.instagram.com/handsholding.lk" },
    socialConfig?.whatsapp?.enabled && { Icon: FaWhatsapp, label: "WhatsApp", href: buildWhatsAppUrl(serviceWaNum, `Hello ${siteContent.storeName}!`) },
    socialConfig?.tiktok?.enabled && { Icon: FaTiktok, label: "TikTok", href: socialConfig.tiktok.url || "https://www.tiktok.com/@handsholding.lk" },
  ].filter(Boolean) as { Icon: typeof FaFacebookF; label: string; href: string }[];

  const siteUrl = siteContent.websiteUrl || "www.handsholding.lk";
  const footerColumns = [
    {
      title: "Shop",
      links: [
        ["Electronics spares and robotics", "/shop?category=electronics-spares"],
        ["Lighting and accessories", "/shop?category=lighting-accessories"],
        ["Electrical equipment and tools", "/shop?category=electrical-equipment"],
        ["Air conditioner units", "/shop?category=air-conditioner-units"],
        ["Laptops and accessories", "/shop?category=laptops-accessories"],
        ...(offersLive ? [["Special offers", "/offers"]] : []),
      ],
    },
    {
      title: "Help and services",
      links: [
        ["Track a quote or upload a slip", "/quote"],
        ["AC service and repair", "/services"],
        ["Elevator and lift services", "/services?mode=elevators"],
        ["Gallery", "/gallery"],
        ["About us", "/about"],
        ["Visit the showroom", "/contact"],
      ],
    },
  ];

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip pb-16 md:pb-0">
      {siteContent.announcementEnabled && (
        <div className="bg-ink text-white">
          <div className="wrap flex h-9 items-center justify-between gap-4 text-xs font-medium">
            <p className="min-w-0 truncate">{topBarMessage}</p>
            <div className="flex shrink-0 items-center gap-5">
              <a href={buildWhatsAppUrl(serviceWaNum, "Hello Hands Holding! I would like assistance.")} target="_blank" rel="noopener noreferrer" className="hidden hover:text-sun sm:inline">
                Hotline {servicePhoneDisplay}
              </a>
              <a href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`} className="hidden hover:text-sun md:inline">
                Office {siteContent.secondaryPhone}
              </a>
              <Link href="/quote" className="hover:text-sun">Track order</Link>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 border-b border-line bg-white">
        <div className="wrap flex h-16 items-center gap-3 lg:h-[76px] lg:gap-8">
          <button
            type="button"
            onClick={() => { setMobileMenuOpen((o) => !o); setSearchOpen(false); }}
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            className="-ml-2 flex h-10 w-10 cursor-pointer items-center justify-center desk:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <Link href="/" className="shrink-0"><HandsHoldingLogo variant="light" /></Link>
          <div className="hidden flex-1 desk:block">{searchBox(false)}</div>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => { setSearchOpen((v) => !v); setMobileMenuOpen(false); }} aria-label="Search" className="flex h-10 w-10 cursor-pointer items-center justify-center desk:hidden">
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>
            <a href={buildWhatsAppUrl(orderWaNum, "Hello Hands Holding! I would like to place an order.")} target="_blank" rel="noopener noreferrer" className="btn btn-line !hidden lg:!inline-flex">
              <FaWhatsapp className="h-4 w-4 text-[#0f7a3d]" /> Order on WhatsApp
            </a>
            <button type="button" onClick={() => setCartOpen(true)} className="btn btn-brand !px-3.5 sm:!px-5" aria-label={`Open cart, ${cartCount} items`}>
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-brand">{cartCount}</span>
            </button>
          </div>
        </div>

        <nav aria-label="Main" className="hidden border-t border-line desk:block">
          <div className="wrap flex gap-8">
            {visibleNavLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`border-b-[3px] py-3 text-sm font-semibold ${isActive(item.href) ? "border-brand text-brand" : "border-transparent hover:text-cobalt"}`}
              >
                {item.label}
              </Link>
            ))}
            {offersLive && (
              <button type="button" onClick={() => setChristmasModalOpen(true)} className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-bold text-cobalt">
                <Gift className="h-4 w-4" /> {siteContent.announcementCta || "Today's offers"}
              </button>
            )}
          </div>
        </nav>

        {searchOpen && <div className="wrap pb-3 desk:hidden">{searchBox(true)}</div>}

        {mobileMenuOpen && (
          <nav aria-label="Mobile" className="border-t border-line desk:hidden">
            <div className="wrap py-2">
              {visibleNavLinks.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} className={`flex items-center justify-between border-b border-line py-3.5 text-base font-semibold last:border-0 ${isActive(item.href) ? "text-brand" : ""}`}>
                  {item.label}
                  <ChevronRight className="h-4 w-4 text-muted" />
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <CustomerReviewsStrip />

      <footer className="bg-ink text-white">
        <div className="wrap grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <HandsHoldingLogo variant="dark" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{siteContent.footerAbout}</p>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-2">
                {socials.map(({ Icon, label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-brand">
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="text-base font-bold">{col.title}</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-white/70">
                {col.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="hover:text-sun">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="text-base font-bold">Negombo showroom</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sun" />{siteContent.address}</li>
              <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-sun" /><span>{servicePhoneDisplay}<br />{siteContent.secondaryPhone}</span></li>
              <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-sun" /><a href={`mailto:${primaryEmail}`} className="hover:text-sun">{primaryEmail}</a></li>
              <li className="flex gap-3"><Globe className="mt-0.5 h-4 w-4 shrink-0 text-sun" /><a href={siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`} target="_blank" rel="noopener noreferrer" className="hover:text-sun">{siteUrl.replace(/^https?:\/\//, "")}</a></li>
              <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-sun" />{siteContent.openingHours}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="wrap flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/60 sm:flex-row md:pr-40">
            <p>© {new Date().getFullYear()} {siteContent.storeName}, Negombo, Sri Lanka</p>
            <button type="button" onClick={() => setDevModalOpen(true)} className="cursor-pointer hover:text-white">
              Designed and developed by <span className="font-bold text-white">TechTitude Labs</span>
            </button>
          </div>
        </div>
      </footer>

      {devModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/70 p-4" onClick={() => setDevModalOpen(false)}>
          <div role="dialog" aria-label="TechTitude Labs" className="animate-fade-scale relative w-full max-w-sm rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setDevModalOpen(false)} aria-label="Close" className="absolute right-4 top-4 cursor-pointer"><X className="h-5 w-5" /></button>
            <h3 className="text-xl font-bold">TechTitude Labs</h3>
            <p className="mt-2 text-sm text-muted">We build online stores, billing systems, mobile apps and web applications.</p>
            <div className="mt-5 grid gap-2">
              <a href="https://techtitudelabs.com" target="_blank" rel="noopener noreferrer" className="btn btn-ink">Visit techtitudelabs.com</a>
              <a href="https://wa.me/94740747677" target="_blank" rel="noopener noreferrer" className="btn btn-line">WhatsApp +94 74 074 7677</a>
              <a href="mailto:info@techtitudelabs.com" className="btn btn-line">info@techtitudelabs.com</a>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-3 md:flex">
        {showScrollTop && (
          <button type="button" onClick={handleScrollToTop} aria-label="Back to top" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white shadow-lg">
            <ChevronUp className="h-5 w-5" />
          </button>
        )}
        {waWidgetOpen && (
          <div className="animate-fade-scale w-72 rounded-2xl border border-line bg-white p-2 shadow-xl">
            <a href={buildWhatsAppUrl(orderWaNum, "Hello Hands Holding! I'd like to order electronics.")} target="_blank" rel="noopener noreferrer" className="block rounded-xl p-3 hover:bg-mist">
              <span className="block text-sm font-bold">Shop orders and delivery</span>
              <span className="block text-xs text-muted">Orders desk</span>
            </a>
            <a href={buildWhatsAppUrl(serviceWaNum, "Hello Hands Holding! I need help with AC or lift service.")} target="_blank" rel="noopener noreferrer" className="block rounded-xl p-3 hover:bg-mist">
              <span className="block text-sm font-bold">AC and lift service</span>
              <span className="block text-xs text-muted">{servicePhoneDisplay}</span>
            </a>
          </div>
        )}
        <button type="button" onClick={() => setWaWidgetOpen((v) => !v)} aria-label="Chat on WhatsApp" aria-expanded={waWidgetOpen} className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#0f7a3d] text-white shadow-lg hover:bg-[#0b6231]">
          <FaWhatsapp className="h-7 w-7" />
        </button>
      </div>

      <nav aria-label="Quick links" className={`fixed inset-x-0 bottom-0 z-40 grid h-16 border-t border-line bg-white md:hidden ${offersLive ? "grid-cols-5" : "grid-cols-4"}`}>
        {[
          { href: "/", label: "Home", Icon: Home },
          { href: "/shop", label: "Shop", Icon: Store },
          ...(offersLive ? [{ href: "/offers", label: "Offers", Icon: Gift }] : []),
          { href: "/services", label: "Services", Icon: Wrench },
        ].map(({ href, label, Icon }) => (
          <Link key={href} href={href} className={`flex flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive(href) ? "text-brand" : "text-muted"}`}>
            <Icon className="h-5 w-5" />{label}
          </Link>
        ))}
        <a href={buildWhatsAppUrl(orderWaNum, "Hello Hands Holding! I'd like to order.")} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#0f7a3d]">
          <FaWhatsapp className="h-5 w-5" />WhatsApp
        </a>
      </nav>

      <CartDrawer />
      <QuickViewModal />
      <ChristmasOfferPopup />
      <CookieConsentBanner />
    </div>
  );
}
