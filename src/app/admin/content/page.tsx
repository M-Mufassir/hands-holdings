"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ADMIN_IMAGE_LIBRARY } from "@/lib/seed-data";
import { GalleryItem, PromoBanner } from "@/lib/types";

export default function AdminContentPage() {
  const {
    hydrated,
    siteContent,
    updateSiteContent,
    banners,
    addBanner,
    updateBanner,
    deleteBanner,
    gallery,
    addGalleryItem,
    deleteGalleryItem,
    uploadMedia,
  } = useStore();

  const [tab, setTab] = useState<"hero" | "banners" | "gallery">("hero");
  const [contentForm, setContentForm] = useState(siteContent);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  useEffect(() => {
    if (hydrated) {
      setContentForm(siteContent);
    }
  }, [hydrated, siteContent]);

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
    image: "/images/banners/electrical-new-arrivals.webp",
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
    image: "/images/banners/hands-holding-flagship.webp",
  });

  const midBanners = banners.filter((b) => b.position === "mid_page");

  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent(contentForm);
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
      image: "/images/banners/electrical-new-arrivals.webp",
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
      image: "/images/banners/hands-holding-flagship.webp",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Storefront Content, Video Hero &amp; Banners
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Customize the background video hero headings, announcement bar, promotional banners, and
            gallery photos.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a] self-start"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Preview Live Storefront</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#dcdcdc] pb-3">
        {[
          { k: "hero", label: "Hero Video & Announcement", icon: LayoutTemplate },
          { k: "banners", label: `Promo Banners (${midBanners.length})`, icon: Megaphone },
          { k: "gallery", label: `Gallery Manager (${gallery.length})`, icon: Camera },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(t.k as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer ${
              tab === t.k
                ? "bg-[#1a1a1a] text-white"
                : "bg-white border border-[#dcdcdc] text-[#4a4a4a] hover:bg-slate-50"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: HERO VIDEO & ANNOUNCEMENT */}
      {tab === "hero" && (
        <form onSubmit={handleSaveHero} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-5">
            {/* Announcement Bar */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
                    Top Announcement Bar
                  </h2>
                  <p className="text-xs text-[#616161]">
                    Displayed across the top of every storefront page.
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

            {/* Hero Copy & Video Source */}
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
                  value={contentForm.heroVideo || "/videos/hero-bg.mp4"}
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

            {/* Showroom Story */}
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
            </div>
          </div>

          {/* Right: Live Background Video Hero Preview */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 space-y-4 sticky top-20">
              <h2 className="font-display text-sm font-bold text-[#1a1a1a] flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#d4181f]" />
                <span>Live Hero Video Canvas Preview</span>
              </h2>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#090c11] text-white border border-slate-800 flex flex-col justify-end">
                <video
                  src={contentForm.heroVideo || "/videos/hero-bg.mp4"}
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
                <span>Save &amp; Publish Storefront Content</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: PROMOTIONAL BANNERS */}
      {tab === "banners" && (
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
                        onClick={() => deleteBanner(ban.id)}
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
                placeholder="e.g. Solar Lighting Festive Clearance"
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
                  <option value="/services">Engineering Services</option>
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
              Publish Banner Live
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: GALLERY MANAGER */}
      {tab === "gallery" && (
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
                    onClick={() => deleteGalleryItem(item.id)}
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
                placeholder="e.g. Negombo Hotel Elevator Handover"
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
    </div>
  );
}
