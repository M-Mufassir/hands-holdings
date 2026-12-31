"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Save,
  Plus,
  Trash2,
  Eye,
  Image as ImageIcon,
  LayoutTemplate,
  Megaphone,
  Camera,
  ExternalLink,
  Upload,
  Film,
  Cpu,
  ShieldAlert,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  Link2,
  RotateCcw,
  Home,
  Store,
  Wrench,
  Building2,
  Phone,
  Globe,
  MapPin,
  Share2,
  Layers,
  ArrowRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { HorizontalScrollArea } from "@/components/ui/ScrollAffordances";
import { BrandMarquee, BrandLogoMark } from "@/components/storefront/BrandMarquee";
import {
  ADMIN_IMAGE_LIBRARY,
  INITIAL_HOMEPAGE_DEPARTMENTS,
  INITIAL_PAGE_COPY,
} from "@/lib/seed-data";
import { DEPARTMENT_THEME_LIST, resolveDepartmentTheme } from "@/lib/department-themes";
import { flattenCategoryTree, getAggregatedProductCount } from "@/lib/category-tree";
import {
  BrandIconKey,
  DepartmentColorTheme,
  GalleryItem,
  HomepageDepartmentCard,
  MarqueeBrand,
  PromoBanner,
} from "@/lib/types";

const BRAND_ICON_OPTIONS: { key: BrandIconKey; label: string }[] = [
  { key: "arduino", label: "Arduino / STEM" },
  { key: "esp32", label: "ESP32 / Wi-Fi SoC" },
  { key: "raspberry", label: "Raspberry Pi / Board" },
  { key: "chip", label: "Microchip / ST IC" },
  { key: "sharp", label: "SHARP / Cooling" },
  { key: "solar", label: "Solar / Green LED" },
  { key: "led", label: "LED Lighting" },
  { key: "fan", label: "Ceiling Fan / Motor" },
  { key: "welder", label: "Welding / Tools" },
  { key: "meter", label: "Multimeter / Test" },
  { key: "bolt", label: "Power Supply / Surge" },
  { key: "sensor", label: "Sensors & Robotics" },
];

type StudioPageKey = "home" | "shop" | "services" | "gallery" | "about" | "contact" | "global";
type HomeSectionKey = "hero" | "departments" | "brands" | "banners";

const STUDIO_PAGES: {
  key: StudioPageKey;
  label: string;
  liveHref: string;
  icon: React.ComponentType<{ className?: string }>;
  activeBg: string;
  badgeText: string;
}[] = [
  {
    key: "home",
    label: "Home Page",
    liveHref: "/",
    icon: Home,
    activeBg: "from-[#d4181f] to-[#b11218]",
    badgeText: "Hero · Depts · Brands · Banners",
  },
  {
    key: "shop",
    label: "Shop Page",
    liveHref: "/shop",
    icon: Store,
    activeBg: "from-indigo-600 to-violet-600",
    badgeText: "Catalog Header & Links",
  },
  {
    key: "services",
    label: "Services Page",
    liveHref: "/services",
    icon: Wrench,
    activeBg: "from-sky-600 to-cyan-600",
    badgeText: "AC & Elevator Copy",
  },
  {
    key: "gallery",
    label: "Gallery Page",
    liveHref: "/gallery",
    icon: Camera,
    activeBg: "from-violet-600 to-fuchsia-600",
    badgeText: "Heading & Photo Manager",
  },
  {
    key: "about",
    label: "About Us",
    liveHref: "/about",
    icon: Building2,
    activeBg: "from-emerald-600 to-teal-600",
    badgeText: "Company Story & Pillars",
  },
  {
    key: "contact",
    label: "Contact & Map",
    liveHref: "/contact",
    icon: Phone,
    activeBg: "from-amber-600 to-orange-600",
    badgeText: "Address, Phones & 3D GPS",
  },
  {
    key: "global",
    label: "Footer & Socials",
    liveHref: "/",
    icon: Globe,
    activeBg: "from-rose-600 to-pink-600",
    badgeText: "Brand Bio & Social Links",
  },
];

function AdminContentStudioInner() {
  const searchParams = useSearchParams();
  const confirm = useConfirm();
  const {
    hydrated,
    isSuperAdmin,
    siteContent,
    updateSiteContent,
    categories,
    products,
    banners,
    addBanner,
    updateBanner,
    deleteBanner,
    gallery,
    addGalleryItem,
    deleteGalleryItem,
    uploadMedia,
  } = useStore();

  const [selectedPage, setSelectedPage] = useState<StudioPageKey>("home");
  const [tab, setTab] = useState<HomeSectionKey | "gallery">("hero");
  const [contentForm, setContentForm] = useState(siteContent);
  const [pageCopyForm, setPageCopyForm] = useState(siteContent.pageCopy || INITIAL_PAGE_COPY);
  const [brandsDraft, setBrandsDraft] = useState<MarqueeBrand[]>(siteContent.brandMarquee || []);
  const [departmentsDraft, setDepartmentsDraft] = useState<HomepageDepartmentCard[]>(
    siteContent.homepageDepartments || INITIAL_HOMEPAGE_DEPARTMENTS
  );

  // Sync URL query params (?page=about, ?page=home&section=banners, etc.) for direct Admin Guide routing
  useEffect(() => {
    const p = searchParams.get("page") as StudioPageKey | null;
    const sec = searchParams.get("section");
    if (p && STUDIO_PAGES.some((sp) => sp.key === p)) {
      setSelectedPage(p);
      if (p === "gallery") {
        setTab("gallery");
      } else if (p === "home") {
        if (sec === "hero" || sec === "departments" || sec === "brands" || sec === "banners") {
          setTab(sec);
        } else {
          setTab("hero");
        }
      }
    } else if (sec === "hero" || sec === "departments" || sec === "brands" || sec === "banners") {
      setSelectedPage("home");
      setTab(sec);
    } else if (sec === "gallery") {
      setSelectedPage("gallery");
      setTab("gallery");
    }
  }, [searchParams]);
  const [newDept, setNewDept] = useState<{
    categorySlug: string;
    title: string;
    shortTag: string;
    description: string;
    colorTheme: DepartmentColorTheme;
    size: "wide" | "compact";
    redirectUrl: string;
  }>({
    categorySlug: "",
    title: "",
    shortTag: "",
    description: "",
    colorTheme: "crimson-ember",
    size: "wide",
    redirectUrl: "/shop",
  });
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingBrandIcon, setUploadingBrandIcon] = useState(false);
  const [uploadingRowBrandId, setUploadingRowBrandId] = useState<string | null>(null);

  const [newBrand, setNewBrand] = useState<Omit<MarqueeBrand, "id">>({
    name: "",
    category: "Electronics",
    iconKey: "chip",
    customIconUrl: "",
    accentColor: "#00979D",
    active: true,
  });

  useEffect(() => {
    if (hydrated) {
      setContentForm(siteContent);
      setPageCopyForm({ ...INITIAL_PAGE_COPY, ...(siteContent.pageCopy || {}) });
      setBrandsDraft(siteContent.brandMarquee || []);
      setDepartmentsDraft(
        siteContent.homepageDepartments && siteContent.homepageDepartments.length > 0
          ? siteContent.homepageDepartments
          : INITIAL_HOMEPAGE_DEPARTMENTS
      );
    }
  }, [hydrated, siteContent]);

  const flatCategories = flattenCategoryTree(categories);
  const activeProducts = products.filter((p) => p.status === "active");

  const handleSaveDepartments = () => {
    const normalized = departmentsDraft.map((d, idx) => ({
      ...d,
      sortOrder: idx,
      redirectUrl:
        d.redirectUrl.trim() ||
        (d.categorySlug ? `/shop?category=${d.categorySlug}` : "/shop"),
    }));
    updateSiteContent({ homepageDepartments: normalized });
  };

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    const linkedCat = categories.find((c) => c.slug === newDept.categorySlug);
    const title = newDept.title.trim() || linkedCat?.name || "";
    if (!title) return;
    const item: HomepageDepartmentCard = {
      id: `dept-${Date.now()}`,
      categorySlug: newDept.categorySlug || linkedCat?.slug || "",
      title,
      shortTag: newDept.shortTag.trim() || linkedCat?.shortTag || "Department",
      description:
        newDept.description.trim() ||
        linkedCat?.description ||
        `Browse genuine ${title} products at Hands Holding Negombo.`,
      colorTheme: newDept.colorTheme,
      size: newDept.size,
      redirectUrl:
        newDept.redirectUrl.trim() ||
        (newDept.categorySlug ? `/shop?category=${newDept.categorySlug}` : "/shop"),
      active: true,
      sortOrder: departmentsDraft.length,
    };
    setDepartmentsDraft((prev) => [...prev, item]);
    setNewDept({
      categorySlug: "",
      title: "",
      shortTag: "",
      description: "",
      colorTheme:
        DEPARTMENT_THEME_LIST[(departmentsDraft.length + 1) % DEPARTMENT_THEME_LIST.length].key,
      size: "compact",
      redirectUrl: "/shop",
    });
  };

  const moveDepartment = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= departmentsDraft.length) return;
    const arr = [...departmentsDraft];
    const [picked] = arr.splice(idx, 1);
    arr.splice(nextIdx, 0, picked);
    setDepartmentsDraft(arr.map((d, i) => ({ ...d, sortOrder: i })));
  };

  const [newBanner, setNewBanner] = useState<{
    tag: string;
    title: string;
    subtitle: string;
    ctaText: string;
    ctaLink: string;
    image: string;
    position: PromoBanner["position"];
  }>({
    tag: "FEATURED PROMO",
    title: "",
    subtitle: "",
    ctaText: "Explore Now",
    ctaLink: "/shop",
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/electrical-new-arrivals.webp",
    position: "mid_page",
  });

  const [newGallery, setNewGallery] = useState<{
    title: string;
    category: GalleryItem["category"];
    caption: string;
    image: string;
  }>({
    title: "",
    category: "Showroom & Arrivals",
    caption: "",
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp",
  });

  const midBanners = banners.filter((b) => b.position === "mid_page");

  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent({
      announcementEnabled: contentForm.announcementEnabled,
      announcementText: contentForm.announcementText,
      announcementCta: contentForm.announcementCta,
      announcementLink: contentForm.announcementLink,
      heroBadge: contentForm.heroBadge,
      heroTitle: contentForm.heroTitle,
      heroHighlight: contentForm.heroHighlight,
      heroSubtitle: contentForm.heroSubtitle,
      heroPrimaryCta: contentForm.heroPrimaryCta,
      heroSecondaryCta: contentForm.heroSecondaryCta,
      heroVideo: contentForm.heroVideo,
      shopIntroTitle: contentForm.shopIntroTitle,
      shopIntroBody: contentForm.shopIntroBody,
      pageCopy: pageCopyForm,
    });
  };

  const handleSavePageCopyOnly = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent({ pageCopy: pageCopyForm });
  };

  const handleSaveContactPage = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent({
      pageCopy: pageCopyForm,
      address: contentForm.address,
      openingHours: contentForm.openingHours,
      servicePhone: contentForm.servicePhone,
      secondaryPhone: contentForm.secondaryPhone,
      salesEmail: contentForm.salesEmail,
      email: contentForm.salesEmail || contentForm.email,
      mapCoords: contentForm.mapCoords,
    });
  };

  const handleSaveGlobalFooter = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent({
      storeName: contentForm.storeName,
      tagline: contentForm.tagline,
      footerAbout: contentForm.footerAbout,
      socialLinks: contentForm.socialLinks,
    });
  };

  const currentPageMeta =
    STUDIO_PAGES.find((p) => p.key === selectedPage) || STUDIO_PAGES[0];

  const handleSaveBrands = () => {
    updateSiteContent({ brandMarquee: brandsDraft });
  };

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrand.name.trim()) return;
    const item: MarqueeBrand = {
      id: `br-${Date.now()}`,
      name: newBrand.name.trim(),
      category: newBrand.category.trim() || "Electronics",
      iconKey: newBrand.iconKey,
      customIconUrl: newBrand.customIconUrl || undefined,
      accentColor: newBrand.accentColor || "#d4181f",
      active: true,
    };
    setBrandsDraft((prev) => [...prev, item]);
    setNewBrand({
      name: "",
      category: "Electronics",
      iconKey: "chip",
      customIconUrl: "",
      accentColor: "#00979D",
      active: true,
    });
  };

  const moveBrand = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= brandsDraft.length) return;
    const arr = [...brandsDraft];
    const [picked] = arr.splice(idx, 1);
    arr.splice(nextIdx, 0, picked);
    setBrandsDraft(arr);
  };

  const handleBrandIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBrandIcon(true);
    const res = await uploadMedia(file, "brands");
    if (res?.url) {
      setNewBrand((prev) => ({ ...prev, customIconUrl: res.url }));
    }
    setUploadingBrandIcon(false);
    e.target.value = "";
  };

  const handleExistingBrandLogoUpload = async (
    brandId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingRowBrandId(brandId);
    const res = await uploadMedia(file, "brands");
    if (res?.url) {
      setBrandsDraft((prev) =>
        prev.map((item) =>
          item.id === brandId ? { ...item, customIconUrl: res.url } : item
        )
      );
    }
    setUploadingRowBrandId(null);
    e.target.value = "";
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    const res = await uploadMedia(file, "videos");
    if (res?.url) {
      setContentForm((prev) => ({ ...prev, heroVideo: res.url }));
    }
    setUploadingVideo(false);
    e.target.value = "";
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    const res = await uploadMedia(file, "banners");
    if (res?.url) {
      setNewBanner((prev) => ({ ...prev, image: res.url }));
    }
    setUploadingBanner(false);
    e.target.value = "";
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGallery(true);
    const res = await uploadMedia(file, "gallery");
    if (res?.url) {
      setNewGallery((prev) => ({ ...prev, image: res.url }));
    }
    setUploadingGallery(false);
    e.target.value = "";
  };

  const handleAddBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBanner.title.trim()) return;
    addBanner({
      ...newBanner,
      position: "mid_page",
      active: true,
    });
    setNewBanner({
      tag: "FEATURED PROMO",
      title: "",
      subtitle: "",
      ctaText: "Explore Now",
      ctaLink: "/shop",
      image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/electrical-new-arrivals.webp",
      position: "mid_page",
    });
  };

  const handleAddGallery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGallery.title.trim()) return;
    addGalleryItem(newGallery);
    setNewGallery({
      title: "",
      category: "Showroom & Arrivals",
      caption: "",
      image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp",
    });
  };

  return (
    <div className="space-y-6">
      {/* Executive Color-Rich Page-by-Page Studio Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0d1324] via-[#1c1a3d] to-[#4d1122] p-5 sm:p-6 text-white shadow-xl border border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/35 bg-indigo-500/20 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-indigo-200">
              <Layers className="h-3 w-3" />
              <span>Page-by-Page Content Studio</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Edit Website Content Page by Page
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Select any page below — Home, Shop, Services, Gallery, About Us, Contact, or
              Footer/Socials — to update its text, media, banners, and sections cleanly.
            </p>
          </div>
          <Link
            href={currentPageMeta.liveHref}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-md transition self-start sm:self-auto shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Live {currentPageMeta.label}</span>
          </Link>
        </div>
      </div>

      {/* Role Approval Notice */}
      {!isSuperAdmin && selectedPage !== "gallery" && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/95 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950 shadow-xs">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Approval Required (Admin Role):</strong> Page copy, Hero, Departments, Brands,
              and Promo Banner edits are queued for <strong>Super Admin Approval</strong> before
              going live. (Gallery photo uploads publish immediately.)
            </span>
          </div>
          <Link
            href="/admin/approvals"
            className="shrink-0 rounded-xl bg-amber-900 hover:bg-amber-950 px-3 py-1.5 text-[11px] font-bold text-white transition"
          >
            View Approvals →
          </Link>
        </div>
      )}

      {/* PAGE-BY-PAGE SELECTOR DOCK (With Smart Left/Right Scroll Arrows) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-2.5 shadow-md">
        <HorizontalScrollArea
          theme="light"
          showSwipeHint
          ariaLabel="Website pages"
          trackClassName="flex items-center gap-2 py-0.5"
        >
          {STUDIO_PAGES.map((pg) => {
            const active = selectedPage === pg.key;
            return (
              <button
                key={pg.key}
                type="button"
                onClick={() => {
                  setSelectedPage(pg.key);
                  if (pg.key === "gallery") setTab("gallery");
                  else if (pg.key === "home" && tab === "gallery") setTab("hero");
                }}
                className={`shrink-0 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? `border-transparent bg-gradient-to-r ${pg.activeBg} text-white shadow-md`
                    : "border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    active ? "bg-white/20 text-white" : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  <pg.icon className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <div className="font-display text-xs font-extrabold whitespace-nowrap">
                    {pg.label}
                  </div>
                  <div
                    className={`text-[10px] font-medium whitespace-nowrap ${
                      active ? "text-white/80" : "text-slate-500"
                    }`}
                  >
                    {pg.badgeText}
                  </div>
                </div>
              </button>
            );
          })}
        </HorizontalScrollArea>
      </div>

      {/* HOME PAGE SUB-SECTION TABS */}
      {selectedPage === "home" && (
        <div className="rounded-xl border border-rose-200/80 bg-gradient-to-r from-rose-50/70 via-white to-indigo-50/50 p-2">
          <HorizontalScrollArea
            theme="light"
            ariaLabel="Home page sections"
            trackClassName="flex items-center gap-1.5"
          >
            {[
              { k: "hero", label: "Hero Video, Announcement & Intro", icon: LayoutTemplate },
              {
                k: "departments",
                label: `Colored Departments (${departmentsDraft.filter((d) => d.active).length}/${departmentsDraft.length})`,
                icon: LayoutGrid,
              },
              { k: "brands", label: `Electronics Brands (${brandsDraft.length})`, icon: Cpu },
              { k: "banners", label: `Promo Banners (${midBanners.length})`, icon: Megaphone },
            ].map((t) => (
              <button
                key={t.k}
                type="button"
                onClick={() => setTab(t.k as HomeSectionKey)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  tab === t.k
                    ? "bg-[#0d1324] text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            ))}
          </HorizontalScrollArea>
        </div>
      )}

      {/* === PAGE: SHOP PAGE EDITOR === */}
      {selectedPage === "shop" && (
        <form onSubmit={handleSavePageCopyOnly} className="grid grid-cols-1 desk:grid-cols-12 gap-5">
          <div className="desk:col-span-7 rounded-2xl border border-indigo-200/80 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0f172a]">
                  Shop Page Hero Banner Copy (/shop)
                </h2>
                <p className="text-xs text-slate-500">
                  Displayed at the top of your main retail &amp; wholesale catalog.
                </p>
              </div>
              <Link
                href="/shop"
                target="_blank"
                className="text-xs font-bold text-indigo-700 hover:underline inline-flex items-center gap-1"
              >
                <span>View /shop</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Eyebrow Badge</label>
              <input
                type="text"
                value={pageCopyForm.shopBadge}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, shopBadge: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Shop Main Heading</label>
              <input
                type="text"
                value={pageCopyForm.shopTitle}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, shopTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Shop Subtitle Description</label>
              <textarea
                rows={3}
                value={pageCopyForm.shopSubtitle}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, shopSubtitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{isSuperAdmin ? "Save Shop Page Copy" : "Submit for Approval"}</span>
              </button>
            </div>
          </div>

          <div className="desk:col-span-5 space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-slate-50 p-5 shadow-md space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#0f172a]">
                Related Shop Management Controls
              </h3>
              <p className="text-xs text-slate-600">
                Manage products, 3-level categories, icons, and delivery charges from their dedicated
                workspaces:
              </p>
              <div className="space-y-2">
                {[
                  { label: `Manage Products (${products.length} SKUs)`, href: "/admin/products" },
                  {
                    label: `Manage Categories & Icons (${categories.length} Categories)`,
                    href: "/admin/products?tab=categories",
                  },
                  {
                    label: "Product Design Badges & Price on Request Defaults",
                    href: "/admin/products?tab=settings",
                  },
                  {
                    label: "Update Delivery Charges & Bank Details",
                    href: "/admin/settings?section=delivery",
                  },
                ].map((lnk) => (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    className="flex items-center justify-between rounded-xl border border-indigo-200/80 bg-white hover:border-[#d4181f] px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:text-[#d4181f] transition"
                  >
                    <span>{lnk.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* === PAGE: SERVICES PAGE EDITOR === */}
      {selectedPage === "services" && (
        <form onSubmit={handleSavePageCopyOnly} className="grid grid-cols-1 desk:grid-cols-12 gap-5">
          <div className="desk:col-span-8 rounded-2xl border border-sky-200/80 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0f172a]">
                  Services Page Content (/services)
                </h2>
                <p className="text-xs text-slate-500">
                  Update AC Servicing &amp; Elevator/Lift section headlines and descriptions.
                </p>
              </div>
              <Link
                href="/services"
                target="_blank"
                className="text-xs font-bold text-sky-700 hover:underline inline-flex items-center gap-1"
              >
                <span>View /services</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Top Location Badge Label</label>
                <input
                  type="text"
                  value={pageCopyForm.servicesBadge}
                  onChange={(e) =>
                    setPageCopyForm({ ...pageCopyForm, servicesBadge: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">AC Services Hero Heading</label>
                <input
                  type="text"
                  value={pageCopyForm.servicesTitle}
                  onChange={(e) =>
                    setPageCopyForm({ ...pageCopyForm, servicesTitle: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">
                AC &amp; Electrical Services Intro Paragraph
              </label>
              <textarea
                rows={3}
                value={pageCopyForm.servicesAcIntro}
                onChange={(e) =>
                  setPageCopyForm({ ...pageCopyForm, servicesAcIntro: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">
                Elevator &amp; Lift Division Intro Paragraph (Toggle View)
              </label>
              <textarea
                rows={3}
                value={pageCopyForm.servicesElevatorIntro}
                onChange={(e) =>
                  setPageCopyForm({ ...pageCopyForm, servicesElevatorIntro: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 hover:brightness-110 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{isSuperAdmin ? "Save Services Page Copy" : "Submit for Approval"}</span>
              </button>
            </div>
          </div>

          <div className="desk:col-span-4 rounded-2xl border border-sky-200/70 bg-gradient-to-br from-sky-50 via-white to-slate-50 p-5 shadow-md space-y-3 self-start">
            <h3 className="font-display text-sm font-extrabold text-[#0f172a]">
              Service Hotline &amp; Requests
            </h3>
            <p className="text-xs text-slate-600">
              All AC &amp; Lift quote forms route to Service Requests and WhatsApp Hotline (
              <strong>{contentForm.servicePhone || "072 204 2204"}</strong>).
            </p>
            <Link
              href="/admin/inquiries"
              className="flex items-center justify-between rounded-xl border border-sky-200 bg-white hover:border-[#d4181f] px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:text-[#d4181f] transition"
            >
              <span>Open Service Requests Queue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </form>
      )}

      {/* === PAGE: ABOUT US PAGE EDITOR === */}
      {selectedPage === "about" && (
        <form onSubmit={handleSavePageCopyOnly} className="max-w-4xl rounded-2xl border border-emerald-200/80 bg-white/95 p-5 sm:p-6 space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0f172a]">
                About Us Page Content (/about)
              </h2>
              <p className="text-xs text-slate-500">
                Edit your company tagline badge, flagship headline, official story, and closing banner.
              </p>
            </div>
            <Link
              href="/about"
              target="_blank"
              className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
            >
              <span>View /about</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700">Hero Tagline Badge</label>
              <input
                type="text"
                value={pageCopyForm.aboutBadge}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, aboutBadge: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Categories Section Banner</label>
              <input
                type="text"
                value={pageCopyForm.aboutCategoriesBanner}
                onChange={(e) =>
                  setPageCopyForm({ ...pageCopyForm, aboutCategoriesBanner: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700">About Hero Main Heading</label>
            <input
              type="text"
              value={pageCopyForm.aboutTitle}
              onChange={(e) => setPageCopyForm({ ...pageCopyForm, aboutTitle: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700">Official Company Overview Paragraph</label>
            <textarea
              rows={3}
              value={pageCopyForm.aboutIntro}
              onChange={(e) => setPageCopyForm({ ...pageCopyForm, aboutIntro: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700">
                Pillar 1 — Why Choose Hands Holding Intro
              </label>
              <textarea
                rows={3}
                value={pageCopyForm.aboutWhyChooseIntro}
                onChange={(e) =>
                  setPageCopyForm({ ...pageCopyForm, aboutWhyChooseIntro: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">
                Pillar 2 — Certified Technical Services Intro
              </label>
              <textarea
                rows={3}
                value={pageCopyForm.aboutTechPillarIntro}
                onChange={(e) =>
                  setPageCopyForm({ ...pageCopyForm, aboutTechPillarIntro: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isSuperAdmin ? "Save About Us Page Copy" : "Submit for Approval"}</span>
            </button>
          </div>
        </form>
      )}

      {/* === PAGE: CONTACT & 3D MAP PAGE EDITOR === */}
      {selectedPage === "contact" && (
        <form onSubmit={handleSaveContactPage} className="max-w-4xl rounded-2xl border border-amber-200/80 bg-white/95 p-5 sm:p-6 space-y-5 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0f172a]">
                Contact Page &amp; 3D Showroom Map (/contact)
              </h2>
              <p className="text-xs text-slate-500">
                Edit contact headings, showroom address, opening hours, public numbers, and 3D map pin.
              </p>
            </div>
            <Link
              href="/contact"
              target="_blank"
              className="text-xs font-bold text-amber-700 hover:underline inline-flex items-center gap-1"
            >
              <span>View /contact</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700">Top Eyebrow Badge</label>
              <input
                type="text"
                value={pageCopyForm.contactBadge}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, contactBadge: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Contact Page Headline</label>
              <input
                type="text"
                value={pageCopyForm.contactTitle}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, contactTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Contact Intro Subtitle</label>
              <textarea
                rows={2}
                value={pageCopyForm.contactSubtitle}
                onChange={(e) =>
                  setPageCopyForm({ ...pageCopyForm, contactSubtitle: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Showroom Address</label>
              <input
                type="text"
                value={contentForm.address}
                onChange={(e) => setContentForm({ ...contentForm, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Public Hotline Number</label>
              <input
                type="text"
                value={contentForm.servicePhone}
                onChange={(e) => setContentForm({ ...contentForm, servicePhone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Public Contact Number</label>
              <input
                type="text"
                value={contentForm.secondaryPhone}
                onChange={(e) => setContentForm({ ...contentForm, secondaryPhone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Official Email</label>
              <input
                type="email"
                value={contentForm.salesEmail || contentForm.email}
                onChange={(e) =>
                  setContentForm({ ...contentForm, salesEmail: e.target.value, email: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Opening Hours</label>
              <input
                type="text"
                value={contentForm.openingHours}
                onChange={(e) => setContentForm({ ...contentForm, openingHours: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
              <MapPin className="h-4 w-4 text-[#d4181f]" />
              <span>3D Interactive Map Pin Coordinates</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700">Latitude</label>
                <input
                  type="number"
                  step="0.0000001"
                  value={contentForm.mapCoords?.lat ?? 7.2171623}
                  onChange={(e) =>
                    setContentForm({
                      ...contentForm,
                      mapCoords: { ...contentForm.mapCoords, lat: parseFloat(e.target.value) || 0 },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700">Longitude</label>
                <input
                  type="number"
                  step="0.0000001"
                  value={contentForm.mapCoords?.lng ?? 79.8534039}
                  onChange={(e) =>
                    setContentForm({
                      ...contentForm,
                      mapCoords: { ...contentForm.mapCoords, lng: parseFloat(e.target.value) || 0 },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700">Google Plus Code</label>
                <input
                  type="text"
                  value={contentForm.mapCoords?.plusCode || "6V83+V9 Negombo"}
                  onChange={(e) =>
                    setContentForm({
                      ...contentForm,
                      mapCoords: { ...contentForm.mapCoords, plusCode: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:brightness-110 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isSuperAdmin ? "Save Contact & Map Page" : "Submit for Approval"}</span>
            </button>
          </div>
        </form>
      )}

      {/* === PAGE: GLOBAL HEADER, FOOTER & SOCIAL CHANNELS === */}
      {selectedPage === "global" && (
        <form onSubmit={handleSaveGlobalFooter} className="max-w-4xl rounded-2xl border border-rose-200/80 bg-white/95 p-5 sm:p-6 space-y-5 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0f172a]">
                Global Header, Footer Bio &amp; Social Media Links
              </h2>
              <p className="text-xs text-slate-500">
                Synced live across the top bar, footer directory, and social cards on every page.
              </p>
            </div>
            <Link
              href="/admin/settings?section=identity"
              className="rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 text-xs font-bold text-[#d4181f] transition"
            >
              Change Brand Logo →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700">Brand Name</label>
              <input
                type="text"
                value={contentForm.storeName}
                onChange={(e) => setContentForm({ ...contentForm, storeName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Brand Tagline</label>
              <input
                type="text"
                value={contentForm.tagline}
                onChange={(e) => setContentForm({ ...contentForm, tagline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Footer Description Bio</label>
              <textarea
                rows={3}
                value={contentForm.footerAbout || ""}
                onChange={(e) => setContentForm({ ...contentForm, footerAbout: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs leading-relaxed"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
              <Share2 className="h-4 w-4 text-[#d4181f]" />
              <span>Footer Social Cards (Facebook, Instagram, TikTok, WhatsApp)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600">Social Strip Heading</label>
                <input
                  type="text"
                  value={contentForm.socialLinks?.heading || ""}
                  onChange={(e) =>
                    setContentForm({
                      ...contentForm,
                      socialLinks: { ...contentForm.socialLinks, heading: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600">Social Strip Subtitle</label>
                <input
                  type="text"
                  value={contentForm.socialLinks?.subheading || ""}
                  onChange={(e) =>
                    setContentForm({
                      ...contentForm,
                      socialLinks: { ...contentForm.socialLinks, subheading: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              {(["facebook", "instagram", "tiktok"] as const).map((plat) => {
                const ch = contentForm.socialLinks?.[plat];
                if (!ch) return null;
                return (
                  <div key={plat} className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase text-slate-900">{plat}</span>
                      <label className="inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ch.enabled}
                          onChange={(e) =>
                            setContentForm({
                              ...contentForm,
                              socialLinks: {
                                ...contentForm.socialLinks,
                                [plat]: { ...ch, enabled: e.target.checked },
                              },
                            })
                          }
                          className="accent-[#d4181f]"
                        />
                        <span>Show</span>
                      </label>
                    </div>
                    <input
                      type="url"
                      value={ch.url}
                      onChange={(e) =>
                        setContentForm({
                          ...contentForm,
                          socialLinks: {
                            ...contentForm.socialLinks,
                            [plat]: { ...ch, url: e.target.value },
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-[11px]"
                    />
                    <input
                      type="text"
                      value={ch.handle}
                      onChange={(e) =>
                        setContentForm({
                          ...contentForm,
                          socialLinks: {
                            ...contentForm.socialLinks,
                            [plat]: { ...ch, handle: e.target.value },
                          },
                        })
                      }
                      placeholder="@handsholding.lk"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-[11px]"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#d4181f] to-rose-600 hover:brightness-110 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isSuperAdmin ? "Save Footer & Socials Live" : "Submit for Approval"}</span>
            </button>
          </div>
        </form>
      )}

      {/* === GALLERY PAGE HERO COPY (Shown Above Gallery Photo Manager When Gallery Page Selected) === */}
      {selectedPage === "gallery" && (
        <form
          onSubmit={handleSavePageCopyOnly}
          className="rounded-2xl border border-violet-200/80 bg-white/95 p-5 space-y-4 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#0f172a]">
                Gallery Page Header Copy (/gallery)
              </h2>
              <p className="text-xs text-slate-500">
                Customize the top headline above your Gallery photos below.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isSuperAdmin ? "Save Gallery Copy" : "Submit Copy for Approval"}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700">Top Badge</label>
              <input
                type="text"
                value={pageCopyForm.galleryBadge}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, galleryBadge: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Gallery Main Heading</label>
              <input
                type="text"
                value={pageCopyForm.galleryTitle}
                onChange={(e) => setPageCopyForm({ ...pageCopyForm, galleryTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Gallery Subtitle</label>
              <input
                type="text"
                value={pageCopyForm.gallerySubtitle}
                onChange={(e) =>
                  setPageCopyForm({ ...pageCopyForm, gallerySubtitle: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 1: HERO VIDEO & ANNOUNCEMENT (Shown under Home Page) */}
      {selectedPage === "home" && tab === "hero" && (
        <form onSubmit={handleSaveHero} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
                    Top Announcement Bar
                  </h2>
                  <p className="text-xs text-[#616161]">
                    Displayed with high-visibility Order &amp; Service hotlines across every page.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={contentForm.announcementEnabled}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, announcementEnabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#1a1a1a]"
                  />
                  <span>Visible</span>
                </label>
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030]">Announcement Copy</label>
                <input
                  type="text"
                  value={contentForm.announcementText}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, announcementText: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">CTA Button Text</label>
                <input
                  type="text"
                  value={contentForm.announcementCta}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, announcementCta: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4">
              <h2 className="font-display text-sm font-bold text-[#1a1a1a] flex items-center gap-2">
                <Film className="h-4 w-4 text-[#d4181f]" />
                <span>Home Hero Video &amp; Bottom Headings</span>
              </h2>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#303030]">
                    Background Video Path / Upload (Auto-Optimized Faststart MP4)
                  </label>
                  <label className="inline-flex items-center gap-1 rounded-md bg-[#1a1a1a] hover:bg-[#d4181f] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer transition">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingVideo ? "Optimizing Video..." : "Upload Video"}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      disabled={uploadingVideo}
                      onChange={handleVideoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={contentForm.heroVideo || "https://res.cloudinary.com/nvdnbtud/video/upload/v1798530864/hands-holding/seed/videos/hero-bg-mp4.mp4"}
                  onChange={(e) => setContentForm({ ...contentForm, heroVideo: e.target.value })}
                  className="w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Top Location Badge</label>
                <input
                  type="text"
                  value={contentForm.heroBadge}
                  onChange={(e) => setContentForm({ ...contentForm, heroBadge: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#303030]">Headline Line 1</label>
                  <input
                    type="text"
                    value={contentForm.heroTitle}
                    onChange={(e) => setContentForm({ ...contentForm, heroTitle: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#303030]">
                    Highlighted Accent Text
                  </label>
                  <input
                    type="text"
                    value={contentForm.heroHighlight}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, heroHighlight: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Hero Subtitle</label>
                <textarea
                  rows={3}
                  value={contentForm.heroSubtitle}
                  onChange={(e) => setContentForm({ ...contentForm, heroSubtitle: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#303030]">Primary CTA</label>
                  <input
                    type="text"
                    value={contentForm.heroPrimaryCta}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, heroPrimaryCta: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#303030]">Secondary CTA</label>
                  <input
                    type="text"
                    value={contentForm.heroSecondaryCta}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, heroSecondaryCta: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-3.5">
              <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
                Shop Introduction Block
              </h2>
              <div>
                <label className="text-xs font-bold text-[#303030]">Section Title</label>
                <input
                  type="text"
                  value={contentForm.shopIntroTitle}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, shopIntroTitle: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Description</label>
                <textarea
                  rows={3}
                  value={contentForm.shopIntroBody}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, shopIntroBody: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">
                  Showroom Closing Highlight Banner
                </label>
                <input
                  type="text"
                  value={pageCopyForm.homeClosingLine}
                  onChange={(e) =>
                    setPageCopyForm({ ...pageCopyForm, homeClosingLine: e.target.value })
                  }
                  placeholder="HANDS HOLDING — Everything You Need, All in One Place!"
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 sticky top-20">
              <h2 className="font-display text-sm font-bold text-[#1a1a1a] flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#d4181f]" />
                <span>Live Hero Video Canvas Preview</span>
              </h2>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#090c11] text-white border border-slate-800 flex flex-col justify-end">
                <video
                  src={contentForm.heroVideo || "https://res.cloudinary.com/nvdnbtud/video/upload/v1798530864/hands-holding/seed/videos/hero-bg-mp4.mp4"}
                  poster="/videos/hero-poster.webp"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#080b10]/95 via-[#080b10]/45 to-transparent" />
                <div className="relative z-10 p-5 space-y-2">
                  <span className="inline-block rounded-full bg-black/45 border border-white/15 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-200">
                    {contentForm.heroBadge}
                  </span>
                  <div className="font-display text-xl font-extrabold leading-tight">
                    {contentForm.heroTitle}{" "}
                    <span className="text-red-400">{contentForm.heroHighlight}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 line-clamp-2">
                    {contentForm.heroSubtitle}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <span className="rounded-lg bg-[#d4181f] px-3 py-1.5 text-[11px] font-bold text-white">
                      {contentForm.heroPrimaryCta}
                    </span>
                    <span className="rounded-lg bg-white/15 px-3 py-1.5 text-[11px] font-bold text-white">
                      {contentForm.heroSecondaryCta}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] py-3 text-xs font-bold text-white transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>
                  {isSuperAdmin
                    ? "Save & Publish Storefront Content"
                    : "Submit Content Changes for Approval"}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: EDITABLE SCROLLING ELECTRONICS BRANDS MARQUEE */}
      {selectedPage === "home" && tab === "brands" && (
        <div className="space-y-5">
          {/* Live Real-Time Marquee Preview Inside Admin Portal */}
          <div className="overflow-hidden rounded-xl border border-[#dcdcdc] bg-[#090d16] shadow-xs">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-300">
              <span>Live Storefront Marquee Preview ({brandsDraft.filter((b) => b.active).length} Visible Logos)</span>
              <span className="font-mono text-[10px] text-emerald-400">Cutout Logos Active</span>
            </div>
            <BrandMarquee brands={brandsDraft} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
                  Homepage Scrolling Electronics Brands ({brandsDraft.filter((b) => b.active).length} Active)
                </h2>
                <p className="text-xs text-[#616161]">
                  Upload transparent cutout logos, reorder, toggle visibility, or remove brands shown in the homepage marquee.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveBrands}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSuperAdmin ? "Publish Brands" : "Submit for Approval"}</span>
              </button>
            </div>

            <div className="space-y-2">
              {brandsDraft.map((br, idx) => (
                <div
                  key={br.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-xl border border-[#e3e3e3] bg-white px-4 py-3 shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-11 w-24 rounded-lg border border-slate-700/80 bg-[#0d1422] flex items-center justify-center px-2 shrink-0 overflow-hidden"
                      style={{ boxShadow: `0 0 18px -6px ${br.accentColor || "#0d1117"}` }}
                    >
                      <BrandLogoMark
                        iconKey={br.iconKey}
                        color={br.accentColor || "#d4181f"}
                        customUrl={br.customIconUrl}
                        name={br.name}
                        compact={true}
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-[#1a1a1a] truncate">
                        {br.name}
                      </div>
                      <div className="text-[11px] text-[#616161] flex items-center gap-1.5 flex-wrap">
                        <span>{br.category}</span>
                        <span>•</span>
                        <span className={br.customIconUrl ? "text-emerald-700 font-semibold" : "font-mono"}>
                          {br.customIconUrl ? "Cutout Logo" : `SVG: ${br.iconKey}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <label
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-[#1a1a1a] cursor-pointer"
                      title="Upload custom transparent cutout logo image"
                    >
                      <Upload className="h-3 w-3" />
                      <span>{uploadingRowBrandId === br.id ? "Uploading..." : "Logo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingRowBrandId === br.id}
                        onChange={(e) => handleExistingBrandLogoUpload(br.id, e)}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => moveBrand(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBrand(idx, 1)}
                      disabled={idx === brandsDraft.length - 1}
                      className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBrandsDraft((prev) =>
                          prev.map((item) =>
                            item.id === br.id ? { ...item, active: !item.active } : item
                          )
                        )
                      }
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer ${
                        br.active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {br.active ? "Visible" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBrandsDraft((prev) => prev.filter((item) => item.id !== br.id))
                      }
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddBrand}
            className="lg:col-span-5 rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-3.5 h-fit sticky top-20"
          >
            <h2 className="font-display text-sm font-bold text-[#1a1a1a] flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#d4181f]" />
              <span>Add Electronics Brand to Marquee</span>
            </h2>
            <div>
              <label className="text-xs font-bold text-[#303030]">Brand Name *</label>
              <input
                required
                type="text"
                value={newBrand.name}
                onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                placeholder="e.g. Espressif ESP32 / Fluke / Omron"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Category Tag</label>
              <input
                type="text"
                value={newBrand.category}
                onChange={(e) => setNewBrand({ ...newBrand, category: e.target.value })}
                placeholder="e.g. Wi-Fi & IoT / Microcontrollers"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#303030]">Built-in Tech Icon</label>
                <select
                  value={newBrand.iconKey}
                  onChange={(e) =>
                    setNewBrand({ ...newBrand, iconKey: e.target.value as BrandIconKey })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                >
                  {BRAND_ICON_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Accent Color</label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={newBrand.accentColor}
                    onChange={(e) => setNewBrand({ ...newBrand, accentColor: e.target.value })}
                    className="h-9 w-12 rounded border border-[#d4d4d4] p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={newBrand.accentColor}
                    onChange={(e) => setNewBrand({ ...newBrand, accentColor: e.target.value })}
                    className="flex-1 rounded-lg border border-[#d4d4d4] px-2.5 py-2 font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#303030]">
                  Or Upload Custom Brand Logo (Optional)
                </label>
                <label className="inline-flex items-center gap-1 rounded-md bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#1a1a1a] cursor-pointer">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingBrandIcon ? "Uploading..." : "Upload Icon"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingBrandIcon}
                    onChange={handleBrandIconUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {newBrand.customIconUrl && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                  <img
                    src={newBrand.customIconUrl}
                    alt="Uploaded icon"
                    className="h-8 w-8 rounded object-contain bg-white p-0.5"
                  />
                  <span className="font-mono text-[10px] text-slate-500 truncate flex-1">
                    {newBrand.customIconUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNewBrand({ ...newBrand, customIconUrl: "" })}
                    className="text-[11px] font-bold text-red-600 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-2.5 text-xs font-bold text-white transition cursor-pointer"
            >
              + Add to List (Click &ldquo;{isSuperAdmin ? "Publish Brands" : "Submit for Approval"}&rdquo; to Save)
            </button>
          </form>
          </div>
        </div>
      )}

      {/* TAB 3: PROMOTIONAL BANNERS */}
      {selectedPage === "home" && tab === "banners" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {midBanners.map((ban) => (
              <div
                key={ban.id}
                className="flex flex-col sm:flex-row gap-4 rounded-xl border border-[#e3e3e3] bg-white p-3.5 shadow-2xs"
              >
                <img
                  src={ban.image}
                  alt={ban.title}
                  className="h-24 w-full sm:w-36 rounded-lg object-cover bg-slate-100 shrink-0"
                />
                <div className="flex-1 space-y-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4181f]">
                      {ban.tag}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateBanner(ban.id, { active: !ban.active })}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase cursor-pointer ${
                          ban.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {ban.active ? "Active" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await confirm({
                            title: `Delete Banner "${ban.title}"?`,
                            description: isSuperAdmin
                              ? "This removes the promotional banner immediately from the live storefront and cleans up its Cloudinary image."
                              : "This submits a banner removal request for Super Admin Approval.",
                            confirmLabel: isSuperAdmin ? "Delete Banner" : "Request Deletion",
                            variant: "danger",
                          });
                          if (ok.confirmed) deleteBanner(ban.id);
                        }}
                        className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#1a1a1a]">{ban.title}</h3>
                  <p className="text-xs text-[#616161] line-clamp-1">{ban.subtitle}</p>
                  <div className="text-[11px] font-mono text-slate-400">
                    CTA: &ldquo;{ban.ctaText}&rdquo; → {ban.ctaLink}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddBanner}
            className="lg:col-span-5 rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-3.5 h-fit sticky top-20"
          >
            <h2 className="font-display text-sm font-bold text-[#1a1a1a] flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#d4181f]" />
              <span>Upload / Add Promotional Banner</span>
            </h2>
            <div>
              <label className="text-xs font-bold text-[#303030]">Tagline Label</label>
              <input
                type="text"
                value={newBanner.tag}
                onChange={(e) => setNewBanner({ ...newBanner, tag: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Banner Title *</label>
              <input
                required
                type="text"
                value={newBanner.title}
                onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                placeholder="e.g. Solar Lighting Special Clearance"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Description</label>
              <textarea
                rows={2}
                value={newBanner.subtitle}
                onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#303030]">Button Text</label>
                <input
                  type="text"
                  value={newBanner.ctaText}
                  onChange={(e) => setNewBanner({ ...newBanner, ctaText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#303030]">Destination</label>
                <select
                  value={newBanner.ctaLink}
                  onChange={(e) => setNewBanner({ ...newBanner, ctaLink: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                >
                  <option value="/shop">Shop Catalog</option>
                  <option value="/offers">Special Offers</option>
                  <option value="/services">AC &amp; Lift Services</option>
                  <option value="/contact">Contact Showroom</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#303030]">Banner Image</label>
                <label className="inline-flex items-center gap-1 rounded-md bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#1a1a1a] cursor-pointer">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingBanner ? "Optimizing..." : "Upload WebP"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingBanner}
                    onChange={handleBannerUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <select
                value={newBanner.image}
                onChange={(e) => setNewBanner({ ...newBanner, image: e.target.value })}
                className="w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
              >
                {ADMIN_IMAGE_LIBRARY.map((i) => (
                  <option key={i.url} value={i.url}>
                    {i.label}
                  </option>
                ))}
              </select>
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900 h-28 flex items-center justify-center">
                <img
                  src={newBanner.image}
                  alt="Selected banner"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] py-2.5 text-xs font-bold text-white transition cursor-pointer"
            >
              {isSuperAdmin ? "Publish Banner Live" : "Submit Banner for Approval"}
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: GALLERY MANAGER */}
      {selectedPage === "gallery" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-[#e3e3e3] bg-white shadow-2xs"
              >
                <div className="relative aspect-[16/10] bg-slate-100">
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: `Delete Gallery Photo "${item.title}"?`,
                        description:
                          "This permanently removes this photo from the storefront Gallery and cleans up its uploaded Cloudinary image if present.",
                        confirmLabel: "Delete Photo",
                        variant: "danger",
                      });
                      if (ok.confirmed) deleteGalleryItem(item.id);
                    }}
                    className="absolute right-2 top-2 rounded-lg bg-black/65 hover:bg-red-600 p-1.5 text-white cursor-pointer"
                    title="Delete photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="p-3">
                  <div className="text-[10px] font-bold uppercase text-[#d4181f]">
                    {item.category}
                  </div>
                  <div className="text-xs font-bold text-[#1a1a1a] truncate mt-0.5">
                    {item.title}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddGallery}
            className="lg:col-span-4 rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-3.5 h-fit"
          >
            <h2 className="font-display text-sm font-bold text-[#1a1a1a] flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#d4181f]" />
              <span>Add Gallery Showcase Item</span>
            </h2>
            <div>
              <label className="text-xs font-bold text-[#303030]">Photo Title *</label>
              <input
                required
                type="text"
                value={newGallery.title}
                onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                placeholder="e.g. Negombo Showroom Robotics Counter"
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Category</label>
              <select
                value={newGallery.category}
                onChange={(e) =>
                  setNewGallery({
                    ...newGallery,
                    category: e.target.value as GalleryItem["category"],
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
              >
                <option value="Showroom & Arrivals">Showroom &amp; Arrivals</option>
                <option value="Lighting & Cooling">Lighting &amp; Cooling</option>
                <option value="Tools & Robotics">Tools &amp; Robotics</option>
                <option value="Engineering & AC">Engineering &amp; AC</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#303030]">Caption</label>
              <textarea
                rows={2}
                value={newGallery.caption}
                onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#303030]">Select or Upload Image</label>
                <label className="inline-flex items-center gap-1 rounded-md bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#1a1a1a] cursor-pointer">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingGallery ? "Optimizing..." : "Upload WebP"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingGallery}
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <select
                value={newGallery.image}
                onChange={(e) => setNewGallery({ ...newGallery, image: e.target.value })}
                className="w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
              >
                {ADMIN_IMAGE_LIBRARY.map((i) => (
                  <option key={i.url} value={i.url}>
                    {i.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] py-2.5 text-xs font-bold text-white transition cursor-pointer"
            >
              Publish to Gallery
            </button>
          </form>
        </div>
      )}

      {/* TAB: HOMEPAGE RETAIL & WHOLESALE DEPARTMENTS FULL CONTROL */}
      {selectedPage === "home" && tab === "departments" && (
        <div className="space-y-6">
          {/* Top Save Bar + Live Visual Color Preview */}
          <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#1a1a1a]">
                  Retail &amp; Wholesale Departments — Homepage Bento Control
                </h2>
                <p className="text-xs text-[#616161] mt-0.5">
                  Control every homepage department card: linked category (auto-includes all child
                  sub-categories), color palette, card size, redirect link, descriptions &amp; display
                  order.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setDepartmentsDraft(INITIAL_HOMEPAGE_DEPARTMENTS)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-[#303030] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Defaults</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveDepartments}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>
                    {isSuperAdmin ? "Save Departments Live" : "Submit Departments for Approval"}
                  </span>
                </button>
              </div>
            </div>

            {/* Live Compact Bento Color Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-3">
              <div className="mb-2 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <span>Live Homepage Color &amp; Layout Preview</span>
                <span>{departmentsDraft.filter((d) => d.active).length} Active Cards</span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-12 gap-2">
                {departmentsDraft
                  .filter((d) => d.active)
                  .map((dept) => {
                    const theme = resolveDepartmentTheme(dept.colorTheme);
                    const skuCount = dept.categorySlug
                      ? getAggregatedProductCount(categories, activeProducts, dept.categorySlug)
                      : 0;
                    return (
                      <div
                        key={dept.id}
                        className={`${
                          dept.size === "wide" ? "col-span-2 lg:col-span-4" : "col-span-1 lg:col-span-2"
                        } ${theme.cardBg} ${theme.borderClass} relative overflow-hidden rounded-lg border p-2.5 text-white`}
                      >
                        <div className={`h-0.5 w-full bg-gradient-to-r ${theme.topAccentBar} mb-1.5`} />
                        <div className="flex items-center justify-between gap-1">
                          <span className={`rounded px-1.5 py-0.5 text-[8px] font-extrabold uppercase ${theme.badgeClass} truncate`}>
                            {dept.shortTag}
                          </span>
                          <span className="font-mono text-[9px] text-white/75 shrink-0">
                            {skuCount} SKUs
                          </span>
                        </div>
                        <div className="mt-1.5 font-display text-[11px] font-extrabold leading-tight truncate">
                          {dept.title}
                        </div>
                        <div className="mt-0.5 font-mono text-[9px] text-white/60 truncate">
                          → {dept.redirectUrl || `/shop?category=${dept.categorySlug}`}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Existing Department Cards Editor */}
            <div className="lg:col-span-8 space-y-3">
              {departmentsDraft.map((dept, idx) => {
                const theme = resolveDepartmentTheme(dept.colorTheme);
                const skuCount = dept.categorySlug
                  ? getAggregatedProductCount(categories, activeProducts, dept.categorySlug)
                  : 0;

                return (
                  <div
                    key={dept.id}
                    className={`rounded-xl border bg-white p-4 space-y-3.5 transition ${
                      dept.active ? "border-[#e3e3e3]" : "border-dashed border-slate-300 opacity-70"
                    }`}
                  >
                    {/* Card Row Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-6 w-6 rounded-lg border border-black/10 shrink-0 shadow-xs"
                          style={{ background: theme.swatch }}
                          title={theme.label}
                        />
                        <div className="min-w-0">
                          <div className="font-display text-sm font-extrabold text-[#1a1a1a] truncate">
                            {idx + 1}. {dept.title || "Untitled Department"}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {skuCount} live products matched • Theme: <strong>{theme.label}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveDepartment(idx, -1)}
                          disabled={idx === 0}
                          title="Move Up"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#dcdcdc] text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDepartment(idx, 1)}
                          disabled={idx === departmentsDraft.length - 1}
                          title="Move Down"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#dcdcdc] text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDepartmentsDraft((prev) =>
                              prev.map((item) =>
                                item.id === dept.id ? { ...item, active: !item.active } : item
                              )
                            )
                          }
                          className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                            dept.active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {dept.active ? "Visible" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await confirm({
                              title: "Remove Department Card?",
                              description: `Remove "${dept.title}" from the homepage Retail & Wholesale Departments grid? (Your categories and products will not be deleted.)`,
                              confirmLabel: "Remove Card",
                              variant: "danger",
                            });
                            if (!res.confirmed) return;
                            setDepartmentsDraft((prev) =>
                              prev
                                .filter((item) => item.id !== dept.id)
                                .map((item, i) => ({ ...item, sortOrder: i }))
                            );
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Remove Department Card"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Editable Fields Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-[#303030]">
                          Department Title
                        </label>
                        <input
                          type="text"
                          value={dept.title}
                          onChange={(e) =>
                            setDepartmentsDraft((prev) =>
                              prev.map((item) =>
                                item.id === dept.id ? { ...item, title: e.target.value } : item
                              )
                            )
                          }
                          className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-[#303030]">
                          Badge Short Tag
                        </label>
                        <input
                          type="text"
                          value={dept.shortTag}
                          onChange={(e) =>
                            setDepartmentsDraft((prev) =>
                              prev.map((item) =>
                                item.id === dept.id ? { ...item, shortTag: e.target.value } : item
                              )
                            )
                          }
                          className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-[#303030]">
                          Linked Catalog Category (Auto-Pulls Mini Products)
                        </label>
                        <select
                          value={dept.categorySlug}
                          onChange={(e) => {
                            const nextSlug = e.target.value;
                            const wasAutoRedirect =
                              !dept.redirectUrl ||
                              dept.redirectUrl.startsWith("/shop?category=");
                            setDepartmentsDraft((prev) =>
                              prev.map((item) =>
                                item.id === dept.id
                                  ? {
                                      ...item,
                                      categorySlug: nextSlug,
                                      redirectUrl: wasAutoRedirect
                                        ? nextSlug
                                          ? `/shop?category=${nextSlug}`
                                          : "/shop"
                                        : item.redirectUrl,
                                    }
                                  : item
                              )
                            );
                          }}
                          className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">— No Category (Custom Link Only) —</option>
                          {flatCategories.map((c) => (
                            <option key={c.id} value={c.slug}>
                              {c.indentLabel} ({getAggregatedProductCount(categories, activeProducts, c.slug)} SKUs)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-[#303030] flex items-center justify-between">
                          <span className="inline-flex items-center gap-1">
                            <Link2 className="h-3 w-3 text-[#d4181f]" />
                            Redirect URL
                          </span>
                          {dept.categorySlug && (
                            <button
                              type="button"
                              onClick={() =>
                                setDepartmentsDraft((prev) =>
                                  prev.map((item) =>
                                    item.id === dept.id
                                      ? {
                                          ...item,
                                          redirectUrl: `/shop?category=${dept.categorySlug}`,
                                        }
                                      : item
                                  )
                                )
                              }
                              className="text-[10px] font-bold text-[#d4181f] hover:underline cursor-pointer"
                            >
                              Sync Category Link
                            </button>
                          )}
                        </label>
                        <input
                          type="text"
                          value={dept.redirectUrl}
                          onChange={(e) =>
                            setDepartmentsDraft((prev) =>
                              prev.map((item) =>
                                item.id === dept.id
                                  ? { ...item, redirectUrl: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="/shop?category=arduino-boards"
                          className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-1.5 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-[#303030]">
                        Hover / Tap Drawer Description
                      </label>
                      <textarea
                        rows={2}
                        value={dept.description}
                        onChange={(e) =>
                          setDepartmentsDraft((prev) =>
                            prev.map((item) =>
                              item.id === dept.id ? { ...item, description: e.target.value } : item
                            )
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    {/* Color Theme Swatch Picker + Bento Card Width Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Card Color Theme
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {DEPARTMENT_THEME_LIST.map((opt) => {
                            const selected = dept.colorTheme === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() =>
                                  setDepartmentsDraft((prev) =>
                                    prev.map((item) =>
                                      item.id === dept.id
                                        ? { ...item, colorTheme: opt.key }
                                        : item
                                    )
                                  )
                                }
                                title={opt.label}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-bold transition cursor-pointer ${
                                  selected
                                    ? "border-[#0a0e16] bg-[#0a0e16] text-white shadow-xs"
                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                                }`}
                              >
                                <span
                                  className="h-3 w-3 rounded-full border border-white/40 shrink-0"
                                  style={{ background: opt.swatch }}
                                />
                                <span className="hidden xl:inline">{opt.label.split(" ")[0]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="shrink-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Bento Card Size
                        </div>
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                          {(["wide", "compact"] as const).map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                setDepartmentsDraft((prev) =>
                                  prev.map((item) =>
                                    item.id === dept.id ? { ...item, size: sz } : item
                                  )
                                )
                              }
                              className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                                dept.size === sz
                                  ? "bg-[#1a1a1a] text-white shadow-2xs"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              {sz === "wide" ? "Wide (3 Items)" : "Compact (2 Items)"}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add New Department Card Form */}
            <form
              onSubmit={handleAddDepartment}
              className="lg:col-span-4 rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-3.5 sticky top-6"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#d4181f]" />
                <h3 className="font-display text-sm font-extrabold text-[#1a1a1a]">
                  Add Department Card
                </h3>
              </div>
              <p className="text-[11px] text-slate-500">
                Pick any parent or child category from your catalog to auto-fill title, description,
                and verified redirect URL.
              </p>

              <div>
                <label className="text-xs font-bold text-[#303030]">Pick Category</label>
                <select
                  value={newDept.categorySlug}
                  onChange={(e) => {
                    const slug = e.target.value;
                    const found = categories.find((c) => c.slug === slug);
                    setNewDept((prev) => ({
                      ...prev,
                      categorySlug: slug,
                      title: found ? found.name : prev.title,
                      shortTag: found ? found.shortTag : prev.shortTag,
                      description: found ? found.description : prev.description,
                      redirectUrl: slug ? `/shop?category=${slug}` : "/shop",
                    }));
                  }}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">— Select Category (Optional) —</option>
                  {flatCategories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.indentLabel} ({getAggregatedProductCount(categories, activeProducts, c.slug)} SKUs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030]">Department Title *</label>
                <input
                  required
                  type="text"
                  value={newDept.title}
                  onChange={(e) => setNewDept({ ...newDept, title: e.target.value })}
                  placeholder="e.g. Robotics & Microcontrollers"
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-bold text-[#303030]">Badge Tag</label>
                  <input
                    type="text"
                    value={newDept.shortTag}
                    onChange={(e) => setNewDept({ ...newDept, shortTag: e.target.value })}
                    placeholder="Robotics"
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#303030]">Card Size</label>
                  <select
                    value={newDept.size}
                    onChange={(e) =>
                      setNewDept({ ...newDept, size: e.target.value as "wide" | "compact" })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="wide">Wide (3 previews)</option>
                    <option value="compact">Compact (2 previews)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030]">Redirect URL *</label>
                <input
                  required
                  type="text"
                  value={newDept.redirectUrl}
                  onChange={(e) => setNewDept({ ...newDept, redirectUrl: e.target.value })}
                  placeholder="/shop?category=robotics-electronics"
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030]">Drawer Description</label>
                <textarea
                  rows={2}
                  value={newDept.description}
                  onChange={(e) => setNewDept({ ...newDept, description: e.target.value })}
                  placeholder="Short explanation revealed on hover / tap..."
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030] block mb-1.5">
                  Color Combination
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {DEPARTMENT_THEME_LIST.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setNewDept({ ...newDept, colorTheme: opt.key })}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        newDept.colorTheme === opt.key
                          ? "border-[#0a0e16] bg-[#0a0e16] text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/40 shrink-0"
                        style={{ background: opt.swatch }}
                      />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#d4181f] hover:bg-[#b11218] py-2.5 text-xs font-bold text-white shadow-sm transition cursor-pointer"
              >
                + Add Card to Draft List
              </button>
              <p className="text-[10px] text-center text-slate-500">
                Click <strong>Save Departments Live</strong> above when finished.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminContentPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs font-semibold text-slate-500">
          Loading Page Content Studio...
        </div>
      }
    >
      <AdminContentStudioInner />
    </Suspense>
  );
}
