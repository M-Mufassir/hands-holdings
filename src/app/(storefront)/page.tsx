"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Maximize2, Pause, Play, X, Truck, ShieldCheck, Store, Wrench } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HeroVideoCanvas } from "@/components/storefront/HeroVideoCanvas";
import { BrandMarquee } from "@/components/storefront/BrandMarquee";
import { buildWhatsAppUrl } from "@/lib/utils";
import { getDescendantCategorySlugs } from "@/lib/category-tree";
import { resolveDepartmentTheme } from "@/lib/department-themes";
import { INITIAL_HOMEPAGE_DEPARTMENTS } from "@/lib/seed-data";
import { GalleryItem } from "@/lib/types";

const CLOUDINARY_FLAGSHIP_BANNER =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp";
const CLOUDINARY_NEW_ARRIVALS_BANNER =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/electrical-new-arrivals.webp";
const CLOUDINARY_OFFER_FALLBACK =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/christmas-holiday-offer.webp";
const CLOUDINARY_AC_SERVICE =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/ac-service-repair.webp";
const CLOUDINARY_ELEVATOR_SERVICE =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp";

export default function HomePage() {
  const {
    categories,
    products,
    siteContent,
    christmasPopup,
    setChristmasModalOpen,
    banners,
    gallery,
  } = useStore();

  const [videoPaused, setVideoPaused] = useState(false);
  // "featured" | "offers" | `badge:<badgeLabel>`
  const [productFilter, setProductFilter] = useState<string>("featured");
  const [galleryTab, setGalleryTab] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products]
  );

  const offersLive = Boolean(christmasPopup.enabled);

  const offerProducts = useMemo(
    () => (offersLive ? activeProducts.filter((p) => p.christmasDeal) : []),
    [activeProducts, offersLive]
  );

  // Active Product Design Badges configured in Admin → Products → Product Settings
  const configuredBadges = useMemo(() => {
    const raw = siteContent.productSettings?.badges || [];
    return raw.filter((b) => b.active);
  }, [siteContent.productSettings]);

  const getProductsForBadge = (badgeLabel: string) => {
    const target = badgeLabel.trim().toLowerCase();
    return activeProducts.filter((p) => {
      const b = (p.badge || "").trim().toLowerCase();
      if (!b) return false;
      if (b === target) return true;
      if (target === "new arrival" && b.includes("new")) return true;
      if (target === "best seller" && b.includes("best")) return true;
      if (target === "for orders" && b.includes("for order")) return true;
      if (target === "on request" && b.includes("request")) return true;
      if (target === "wholesale available" && b.includes("wholesale")) return true;
      return false;
    });
  };

  const effectiveProductFilter = useMemo(() => {
    if (productFilter === "offers" && (!offersLive || offerProducts.length === 0)) {
      return "featured";
    }
    if (productFilter.startsWith("badge:")) {
      const label = productFilter.slice(6);
      const exists = configuredBadges.some(
        (b) => b.label.toLowerCase() === label.toLowerCase()
      );
      if (!exists) return "featured";
    }
    return productFilter;
  }, [productFilter, offersLive, offerProducts.length, configuredBadges]);

  const displayedProducts = useMemo(() => {
    if (effectiveProductFilter === "offers") {
      return offerProducts.slice(0, 10);
    }
    if (effectiveProductFilter.startsWith("badge:")) {
      const badgeLabel = effectiveProductFilter.slice(6);
      const matched = getProductsForBadge(badgeLabel);
      return matched.slice(0, 10);
    }
    const topPriority = [
      "01209",
      "01208",
      "01257",
      "WL-DOC90",
      "WL-8000",
      "AC-12000",
      "SL-50W",
      "TL-5134",
      "01302",
      "01404",
      "FN-86484",
      "01618",
    ];
    const priorityItems = topPriority
      .map((code) => activeProducts.find((p) => p.itemCode === code))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const rest = activeProducts.filter(
      (p) => p.featured && !priorityItems.some((pi) => pi.id === p.id)
    );
    return [...priorityItems, ...rest].slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProducts, offerProducts, effectiveProductFilter]);

  // Admin-Controlled Vibrant Multi-Color Bento Departments (with aggregated child & sub-child SKUs + proper redirects)
  const bentoDepartments = useMemo(() => {
    const sourceCards =
      siteContent.homepageDepartments && siteContent.homepageDepartments.length > 0
        ? siteContent.homepageDepartments
        : INITIAL_HOMEPAGE_DEPARTMENTS;

    return [...sourceCards]
      .filter((d) => d.active !== false)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((dept) => {
        const theme = resolveDepartmentTheme(dept.colorTheme);
        const linkedCat = categories.find((c) => c.slug === dept.categorySlug);
        const slugSet = dept.categorySlug
          ? getDescendantCategorySlugs(categories, dept.categorySlug)
          : new Set<string>();
        const catProducts = dept.categorySlug
          ? activeProducts.filter((p) => slugSet.has(p.categorySlug))
          : activeProducts.slice(0, 3);
        const childCats = linkedCat
          ? categories.filter((c) => c.parentId === linkedCat.id).slice(0, 3)
          : [];
        const isWide = dept.size === "wide";
        const targetHref =
          (dept.redirectUrl || "").trim() ||
          (dept.categorySlug ? `/shop?category=${encodeURIComponent(dept.categorySlug)}` : "/shop");

        return {
          ...dept,
          theme,
          isWide,
          count: catProducts.length,
          previewProducts: catProducts.slice(0, 1),
          childCats,
          targetHref,
        };
      });
  }, [siteContent.homepageDepartments, categories, activeProducts]);

  const filteredGallery = useMemo(() => {
    const list =
      galleryTab === "All" ? gallery : gallery.filter((g) => g.category === galleryTab);
    return list.slice(0, 8);
  }, [gallery, galleryTab]);

  const activeMidBanners = useMemo(
    () => banners.filter((b) => b.active && b.position === "mid_page"),
    [banners]
  );

  const orderWaNum = siteContent.whatsappNumber || "94722022402";
  const serviceWaNum = siteContent.serviceWhatsappNumber || "94722042204";

  const tabs = [
    { key: "featured", label: "Featured" },
    ...(offersLive && offerProducts.length > 0 ? [{ key: "offers", label: "On offer" }] : []),
    ...configuredBadges
      .filter((b) => getProductsForBadge(b.label).length > 0)
      .map((b) => ({ key: `badge:${b.label}`, label: b.label })),
  ];
  const galleryTabs = ["All", ...Array.from(new Set(gallery.map((g) => g.category)))];
  const chip = (on: boolean) =>
    `shrink-0 cursor-pointer whitespace-nowrap rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold ${on ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`;
  const moreLink = "inline-flex shrink-0 items-center gap-1 text-sm font-bold text-cobalt hover:underline";

  return (
    <div>
      {/* Hero: store on the left, the two other reasons to visit on the right */}
      <section className="wrap grid gap-4 pt-4 lg:grid-cols-[2fr_1fr] lg:pt-6">
        <div className="grid overflow-hidden rounded-3xl bg-cobalt text-white md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <h1 className="text-[2rem] font-extrabold leading-[1.08] sm:text-[2.6rem] xl:text-5xl">
              {siteContent.heroTitle || "Precision Electronics,"} {siteContent.heroHighlight || "Robotics & Cooling Hub"}
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/85">{siteContent.heroSubtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-light">Shop all {activeProducts.length} products <ArrowRight className="h-4 w-4" /></Link>
              <a href={buildWhatsAppUrl(orderWaNum, "Hello Hands Holding! I'd like to order electronics products.")} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
                <FaWhatsapp className="h-4 w-4" /> Order on WhatsApp
              </a>
            </div>
          </div>
          <div className="relative min-h-56">
            <HeroVideoCanvas customVideoUrl={siteContent.heroVideo} posterUrl="/videos/hero-poster.webp" paused={videoPaused} />
            <button type="button" onClick={() => setVideoPaused((v) => !v)} aria-label={videoPaused ? "Play video" : "Pause video"} className="absolute bottom-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-ink">
              {videoPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Link href={offersLive ? "/offers" : "/shop?category=arduino-robotic-parts"} className="flex flex-col justify-center rounded-3xl bg-sun p-7">
            <h2 className="text-2xl font-extrabold leading-tight">
              {offersLive ? christmasPopup.highlightText || christmasPopup.title : "Arduino and robotics parts"}
            </h2>
            <p className="mt-2 text-sm font-medium">{offersLive ? christmasPopup.title : "Boards, sensors, motors and drivers for your next build."}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">{offersLive ? "See the offers" : "Browse parts"} <ArrowRight className="h-4 w-4" /></span>
          </Link>
          <Link href="/services" className="flex flex-col justify-center rounded-3xl bg-jade p-7 text-white">
            <h2 className="text-2xl font-extrabold leading-tight">AC service and lift support</h2>
            <p className="mt-2 text-sm text-white/90">Installation, gas refills and repairs from our Negombo team.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">Book a visit <ArrowRight className="h-4 w-4" /></span>
          </Link>
        </div>
      </section>

      <ul className="wrap mt-6 grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
        {[
          { Icon: Truck, t: "Island-wide delivery", d: "Cash on delivery around Negombo" },
          { Icon: ShieldCheck, t: "Warranty on products", d: "Listed on every item" },
          { Icon: Store, t: "Visit the showroom", d: "Mirigama Road, Negombo" },
          { Icon: Wrench, t: "Technical help", d: "Advice before and after you buy" },
        ].map(({ Icon, t, d }) => (
          <li key={t} className="flex items-start gap-3">
            <Icon className="h-6 w-6 shrink-0 text-brand" />
            <span><span className="block text-sm font-bold">{t}</span><span className="block text-xs text-muted">{d}</span></span>
          </li>
        ))}
      </ul>

      {/* Departments (colour and order are controlled from Admin) */}
      <section className="wrap section">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h-section">Shop by department</h2>
          <Link href="/shop" className={moreLink}>All products <ChevronRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {bentoDepartments.map((dept) => (
            <Link key={dept.id} href={dept.targetHref} className={`group flex flex-col rounded-2xl p-4 sm:p-5 ${dept.theme.cardBg}`}>
              <h3 className="text-base font-bold leading-snug sm:text-xl">{dept.title}</h3>
              <p className="mt-1 text-xs font-medium opacity-90">{dept.count} products</p>
              <div className="mt-4 flex items-end justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink">
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
                {dept.previewProducts[0] && (
                  <span className="h-20 w-20 rounded-xl bg-white p-2 sm:h-28 sm:w-28">
                    <img src={dept.previewProducts[0].images[0]} alt="" loading="lazy" className="h-full w-full object-contain" />
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="home-picked-section" className="bg-mist">
        <div className="wrap section">
          <div className="flex items-end justify-between gap-4">
            <h2 className="h-section">Popular right now</h2>
            <Link href="/shop" className={moreLink}>View all <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
            {tabs.map((t) => (
              <button key={t.key} type="button" aria-pressed={effectiveProductFilter === t.key} onClick={() => setProductFilter(t.key)} className={`${chip(effectiveProductFilter === t.key)} ${effectiveProductFilter === t.key ? "" : "bg-white"}`}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {offersLive && (
        <section className="wrap section !pb-0">
          <div className="grid items-center gap-6 rounded-3xl bg-tangerine p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">{christmasPopup.title} {christmasPopup.highlightText}</h2>
              <p className="mt-3 max-w-xl text-base font-medium">{christmasPopup.subtitle}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/offers" className="btn btn-ink">View {offerProducts.length} offer products</Link>
                <button type="button" onClick={() => setChristmasModalOpen(true)} className="btn btn-light">See the offer banner</button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {offerProducts.slice(0, 3).map((prod) => (
                <Link key={prod.id} href={`/shop/${prod.slug}`} className="rounded-2xl bg-white p-3">
                  <img src={prod.images[0]} alt={prod.name} loading="lazy" className="aspect-square w-full object-contain" />
                  <span className="mt-2 line-clamp-2 text-xs font-semibold">{prod.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services */}
      <section className="wrap section">
        <h2 className="h-section">Installation and repair services</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            { img: CLOUDINARY_AC_SERVICE, title: "Air conditioning", body: "SHARP split AC supply and installation, chemical washes, R32 and R410A gas refills, inverter PCB repairs.", href: "/services", cta: "Book AC service" },
            { img: CLOUDINARY_ELEVATOR_SERVICE, title: "Elevators and lifts", body: "Installation and maintenance for elevators, escalators, dumbwaiters and hydraulic platforms.", href: "/services?mode=elevators", cta: "See lift services" },
          ].map((svc) => (
            <article key={svc.title} className="flex flex-col overflow-hidden rounded-2xl border border-line">
              <img src={svc.img} alt="" loading="lazy" className="aspect-[16/9] w-full bg-mist object-cover" />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold">{svc.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{svc.body}</p>
                <div className="mt-auto flex flex-wrap gap-3 pt-5">
                  <Link href={svc.href} className="btn btn-ink">{svc.cta}</Link>
                  <a href={buildWhatsAppUrl(serviceWaNum, `Hello Hands Holding! I'd like help with ${svc.title.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                    <FaWhatsapp className="h-4 w-4 text-[#0f7a3d]" /> Ask on WhatsApp
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Showroom */}
      <section className="bg-mist">
        <div className="wrap section grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="h-section">{siteContent.shopIntroTitle}</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-muted">{siteContent.shopIntroBody}</p>
            <p className="mt-4 font-bold">{siteContent.pageCopy?.homeClosingLine || "Everything you need, all in one place."}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-brand">Get directions</Link>
              <Link href="/about" className="btn btn-line">About us</Link>
            </div>
          </div>
          <img src={CLOUDINARY_FLAGSHIP_BANNER} alt="Hands Holding showroom banner" loading="lazy" className="aspect-[16/10] w-full rounded-3xl bg-white object-cover" />
        </div>
      </section>

      {activeMidBanners.length > 0 && (
        <section className="wrap section !pb-0 grid gap-4 md:grid-cols-2">
          {activeMidBanners.map((banner) => (
            <Link key={banner.id} href={banner.ctaLink} className="grid grid-cols-[1.3fr_1fr] overflow-hidden rounded-2xl border border-line">
              <div className="flex flex-col p-5">
                <p className="text-xs font-bold text-brand">{banner.tag}</p>
                <h3 className="mt-1 text-lg font-bold leading-snug">{banner.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted">{banner.subtitle}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-cobalt">{banner.ctaText} <ArrowRight className="h-4 w-4" /></span>
              </div>
              <img src={banner.image} alt="" loading="lazy" className="h-full w-full bg-mist object-cover" />
            </Link>
          ))}
        </section>
      )}

      {/* Gallery */}
      {gallery.length > 0 && (
        <section className="wrap section">
          <div className="flex items-end justify-between gap-4">
            <h2 className="h-section">From the showroom</h2>
            <Link href="/gallery" className={moreLink}>All photos <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
            {galleryTabs.map((t) => (
              <button key={t} type="button" aria-pressed={galleryTab === t} onClick={() => setGalleryTab(t)} className={chip(galleryTab === t)}>{t}</button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {filteredGallery.map((item) => (
              <button key={item.id} type="button" onClick={() => setLightboxItem(item)} className="group cursor-pointer text-left">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
                  <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
                  <Maximize2 className="absolute right-3 top-3 h-8 w-8 rounded-full bg-white p-2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
                </span>
                <span className="mt-2 line-clamp-1 text-sm font-semibold">{item.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <BrandMarquee brands={siteContent.brandMarquee} />

      {lightboxItem && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/80 p-4" onClick={() => setLightboxItem(null)}>
          <figure role="dialog" aria-label={lightboxItem.title} className="animate-fade-scale relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setLightboxItem(null)} aria-label="Close" className="absolute right-3 top-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white shadow"><X className="h-5 w-5" /></button>
            <img src={lightboxItem.image} alt={lightboxItem.title} className="max-h-[70vh] w-full bg-mist object-contain" />
            <figcaption className="p-5">
              <h3 className="text-lg font-bold">{lightboxItem.title}</h3>
              <p className="mt-1 text-sm text-muted">{lightboxItem.caption}</p>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
