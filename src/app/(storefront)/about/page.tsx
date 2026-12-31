"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Cpu,
  Building2,
  Award,
  Users,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Zap,
  Lightbulb,
  Laptop,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { BrandLogoMark } from "@/components/storefront/BrandMarquee";

export default function AboutPage() {
  const { siteContent } = useStore();

  return (
    <div>
      {/* Seamlessly Blended Dark Architectural Hero — Image Fades Naturally Into Background */}
      <section className="relative bg-[#0d1117] text-white overflow-hidden">
        {/* Blended Right-Side Visual Layer with Soft Edge Feathers (Zero Hard White Box!) */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-y-0 right-0 w-full lg:w-[58%] overflow-hidden">
            <img
              src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp"
              alt="Hands Holding Engineering & Electronics Excellence"
              className="h-full w-full object-cover object-center opacity-35 lg:opacity-50"
            />
            {/* Smooth multi-directional fade blending image edges seamlessly into #0d1117 */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d1117] via-[#0d1117]/70 to-[#0d1117]/15" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1117] via-transparent to-[#0d1117]/65" />
          </div>
          <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-[#d4181f]/18 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <HandsHoldingLogo variant="dark" />
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ff7a82]/35 bg-[#d4181f]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#ffb4b8]">
                <span>{siteContent.pageCopy?.aboutBadge || "Your Safety, Our Priority"}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight">
                {siteContent.pageCopy?.aboutTitle || "Your One-Stop Electronics & Technology Hub."}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {siteContent.pageCopy?.aboutIntro ||
                  "Discover a complete range of quality products at Hands Holding. From electronic and electrical spare parts to modern lighting solutions, robotics, Arduino components, laptops and computer accessories, we bring everything you need under one roof."}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-red-950/40 transition"
                >
                  <span>Explore Retail Store</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-6 py-3 text-xs sm:text-sm font-bold text-white backdrop-blur-md transition"
                >
                  <span>AC &amp; Lift Services</span>
                </Link>
              </div>
            </div>

            {/* Blended Dark Glass Showcase Feature Card (No Clipped White Box!) */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/12 bg-[#0b0f16]/75 backdrop-blur-md shadow-2xl">
                <div className="relative p-3 sm:p-4 pb-0">
                  <img
                    src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
                    alt="Hands Holding Flagship Electronics & Robotics"
                    className="w-full h-auto rounded-xl object-contain"
                  />
                  {/* Soft bottom gradient blending the artwork smoothly into the dark footer strip */}
                  <div className="pointer-events-none absolute inset-x-3 bottom-0 h-10 bg-gradient-to-t from-[#0b0f16] to-transparent" />
                </div>
                <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between text-xs border-t border-white/10">
                  <span className="flex items-center gap-1.5 text-slate-200 font-medium">
                    <MapPin className="h-4 w-4 text-[#d4181f] shrink-0" />
                    Deen Junction, Negombo
                  </span>
                  <span className="font-mono text-[11px] font-bold text-emerald-400">
                    NEGOMBO • SRI LANKA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="bg-techno-stripes-light border-b border-slate-300/85 py-8">
        <div className="mx-auto grid max-w-[1800px] lg:px-8 grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 px-4 sm:px-6">
          {[
            { num: "5,000+", label: "Active Electronic & Electrical SKUs" },
            { num: "Negombo", label: siteContent.address },
            { num: "25 Districts", label: "Island-Wide Express Courier Coverage" },
            { num: "Fast Support", label: "Dedicated Order & AC Service Hotlines" },
          ].map((m) => (
            <div key={m.label} className="techno-card rounded-2xl p-4 sm:p-5 text-center lg:text-left">
              <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0a0e16]">
                {m.num}
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600">{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Official Customer Product Categories + Technical Services */}
      <section className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        {/* Our Product Categories (Official 5-Category Overview) */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-red-100/90 border border-red-200 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4141b]">
                Our Product Categories
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-[#0d1117]">
                {siteContent.pageCopy?.aboutCategoriesBanner ||
                  "HANDS HOLDING — Everything You Need, All in One Place!"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#d4181f] hover:underline self-start sm:self-auto"
            >
              <span>Browse Full Store</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {[
              {
                num: "01",
                icon: Cpu,
                title: "Electronic Spare Parts",
                desc: "Components, ICs, circuit boards and electronic accessories.",
                href: "/shop?category=electronics-spares",
                accent: "text-[#d4181f] bg-red-50 border-red-200",
              },
              {
                num: "02",
                icon: Zap,
                title: "Electrical Spare Parts",
                desc: "Electrical components, switches, cables and accessories.",
                href: "/shop?category=electrical-equipment",
                accent: "text-amber-700 bg-amber-50 border-amber-200",
              },
              {
                num: "03",
                icon: Lightbulb,
                title: "Lighting Accessories",
                desc: "LED lights, lighting components and lighting solutions.",
                href: "/shop?category=lighting-accessories",
                accent: "text-sky-700 bg-sky-50 border-sky-200",
              },
              {
                num: "04",
                icon: Sparkles,
                title: "Robotics & Arduino",
                desc: "Arduino boards, sensors, modules, robotics kits and DIY components.",
                href: "/shop?category=arduino-robotic-parts",
                accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
              },
              {
                num: "05",
                icon: Laptop,
                title: "Laptops & Computer Accessories",
                desc: "Laptops, computer parts, peripherals and accessories.",
                href: "/shop?category=laptops-accessories",
                accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
              },
            ].map((cat) => (
              <Link
                key={cat.num}
                href={cat.href}
                className="techno-card group flex flex-col justify-between rounded-2xl p-4 sm:p-5 transition hover:-translate-y-1 hover:border-[#d4181f]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border ${cat.accent}`}
                    >
                      <cat.icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-extrabold text-slate-300 group-hover:text-[#d4181f] transition">
                      {cat.num}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-[#0d1117] group-hover:text-[#d4181f] transition">
                    {cat.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{cat.desc}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 group-hover:text-[#d4181f]">
                  <span>Shop Category</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Dual Business Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <div className="techno-card rounded-2xl sm:rounded-3xl p-6 sm:p-9 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#d4181f]">
              <Cpu className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0d1117]">
              Why Choose Hands Holding?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {siteContent.pageCopy?.aboutWhyChooseIntro ||
                "Whether you are a professional technician, contractor, student, or DIY hobbyist, our Negombo showroom and online catalog bring every genuine spare part, modern lighting solution, robotics component, and laptop accessory together under one roof."}
            </p>
            <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
              {[
                "Wide range of products — electronic, electrical, lighting, robotics & laptops",
                "Quality products at competitive prices with genuine warranties",
                "Friendly customer service at our Negombo showroom & on WhatsApp",
                "Reliable solutions for professionals and hobbyists across Sri Lanka",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#d4181f] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="techno-card rounded-2xl sm:rounded-3xl p-6 sm:p-9 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0d1117] text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0d1117]">
              Pillar 2: Certified AC &amp; Lift Technical Services
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {siteContent.pageCopy?.aboutTechPillarIntro ||
                "Alongside our online retail store, our Negombo technical division delivers certified residential & commercial air conditioning servicing, gas refilling, inverter PCB repairs, and turnkey elevator, dumbwaiter, and car parking lift maintenance across Sri Lanka."}
            </p>
            <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
              {[
                "Rapid Negombo AC chemical wash, R32/R410A gas charging & SHARP installs",
                "Elevator, escalator & dumbwaiter servicing available via our Service Desk",
                "Dedicated Hotline (072 204 2204), Contact (031 22 85288) & instant WhatsApp ordering",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Core Values & Brands */}
      <section className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 pb-14 sm:pb-16 space-y-10 sm:space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {[
            {
              icon: ShieldCheck,
              title: "Your Safety Our Priority",
              desc: "Every component, electrical breaker, AC installation, and passenger elevator is vetted for zero-compromise operational safety.",
            },
            {
              icon: Award,
              title: "Genuine Warranties Only",
              desc: "We stand behind every LED bulb, solar light, welding unit, and SHARP AC with transparent replacement and repair warranties.",
            },
            {
              icon: Users,
              title: "Technical Advice First",
              desc: "Our counter and WhatsApp engineers help you pick the exact transistor, cable gauge, or BTU capacity before you spend a rupee.",
            },
          ].map((v) => (
            <div key={v.title} className="techno-card rounded-2xl p-5 sm:p-6">
              <v.icon className="h-6 w-6 text-[#d4181f] mb-3" />
              <h3 className="font-display text-base font-bold text-[#0d1117]">{v.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>

        {/* Modern Illuminated Dark-Techno Brands Ecosystem Showcase (Synced Live With Admin Brands) */}
        <div className="bg-techno-dark relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-700/80 p-5 sm:p-8 lg:p-10 text-white shadow-2xl">
          {/* Ambient Glow Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[#d4181f]/18 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-sky-500/12 blur-[100px]"
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ff7a82]/35 bg-[#d4181f]/15 px-3 py-1 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#ffb4b8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d54] animate-pulse" />
                <span>Authorized &amp; Stocked Hardware Ecosystem</span>
              </div>
              <h2 className="font-display text-xl sm:text-3xl font-extrabold tracking-tight text-white">
                Brands Stocked &amp; Supported by{" "}
                <span className="bg-gradient-to-r from-[#ff5e66] via-[#ffb4b8] to-white bg-clip-text text-transparent">
                  {siteContent.storeName}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                Every board, module, luminaire, welder, and SHARP unit is sourced from verified
                manufacturers and bench-tested at our Negombo Showroom. Click any brand to shop stock.
              </p>
            </div>

            <Link
              href="/shop"
              className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 hover:bg-[#d4181f] hover:border-[#d4181f] px-4 py-2.5 text-xs font-bold text-white transition self-start md:self-auto"
            >
              <span>Explore Full Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {(siteContent.brandMarquee || [])
              .filter((b) => b.active)
              .map((brand) => (
                <Link
                  key={brand.id}
                  href={`/shop?q=${encodeURIComponent(brand.name)}`}
                  className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-white/10 hover:border-[#ff7a82]/55 bg-gradient-to-br from-white/[0.06] via-[#0e1525]/92 to-[#090d14]/95 p-3 sm:p-4 transition-all duration-300 hover:-translate-y-1 shadow-lg shadow-black/30 flex items-center gap-3"
                >
                  {/* Brand Ambient Accent Glow on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 -bottom-6 h-20 w-20 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
                    style={{ backgroundColor: brand.accentColor || "#d4181f" }}
                  />

                  <div
                    className="relative flex h-12 min-w-[56px] sm:h-14 sm:min-w-[68px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0b101b] px-2.5 py-2 shadow-inner transition-transform duration-300 group-hover:scale-105"
                    style={{
                      boxShadow: `0 0 22px -6px ${brand.accentColor || "#d4181f"}77`,
                    }}
                  >
                    <BrandLogoMark
                      iconKey={brand.iconKey}
                      color={brand.accentColor || "#d4181f"}
                      customUrl={brand.customIconUrl}
                      name={brand.name}
                      compact
                    />
                  </div>

                  <div className="relative min-w-0 flex-1">
                    <div className="font-display text-xs sm:text-sm font-extrabold text-white truncate group-hover:text-[#ffd6d8] transition-colors">
                      {brand.name}
                    </div>
                    <div className="mt-0.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                      {brand.category}
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#ff8b92] opacity-80 group-hover:opacity-100 transition">
                      <span>View Stock</span>
                      <ArrowRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
