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
import {
  NeonRibbonBackdrop,
  ScrollReveal,
  WatermarkDisplay,
} from "@/components/ui/MotionPrimitives";

export default function AboutPage() {
  const { siteContent } = useStore();

  return (
    <div>
      {/* Dark Obsidian × Hands Crimson Architectural Hero */}
      <section className="bg-techno-dark relative text-white overflow-hidden border-b border-white/10">
        <NeonRibbonBackdrop variant="crimson" particles={true} className="opacity-55" />
        <WatermarkDisplay
          text="OUR LEGACY"
          tone="dark"
          className="absolute -bottom-4 left-4 z-[2] text-[clamp(3.4rem,11vw,9rem)]"
        />

        <div className="pointer-events-none absolute inset-0 z-[1]">
          <div className="absolute inset-y-0 right-0 w-full lg:w-[58%] overflow-hidden">
            <img
              src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp"
              alt="Hands Holding Engineering & Electronics Excellence"
              className="h-full w-full object-cover object-center opacity-28 lg:opacity-38"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050608] via-[#050608]/80 to-[#050608]/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-transparent to-[#050608]/65" />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <HandsHoldingLogo variant="dark" />
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D91A1A]/50 bg-[#D91A1A]/15 px-3.5 py-1 text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#ff8b92] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff3b47] animate-pulse" />
                <span>{siteContent.pageCopy?.aboutBadge || "Your Safety, Our Priority"}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.06] tracking-tight">
                {siteContent.pageCopy?.aboutTitle || "Your One-Stop Electronics & Technology Hub."}{" "}
                <span className="hh-neon-text block text-2xl sm:text-4xl mt-1">
                  Built for Makers, Engineers &amp; Homes
                </span>
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                {siteContent.pageCopy?.aboutIntro ||
                  "Discover a complete range of quality products at Hands Holding. From electronic and electrical spare parts to modern lighting solutions, robotics, Arduino components, laptops and computer accessories, we bring everything you need under one roof."}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_12px_28px_-6px_rgba(217,26,26,0.65)] transition"
                >
                  <span>Explore Retail Store</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/18 bg-white/[0.06] hover:bg-white hover:text-[#08090c] px-6 py-3 text-xs sm:text-sm font-extrabold text-white backdrop-blur-md transition"
                >
                  <span>AC &amp; Lift Services</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="group relative overflow-hidden rounded-3xl border border-white/15 bg-[#0d0f15]/85 backdrop-blur-xl shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)] hover:border-[#D91A1A]/75 transition">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#ff2636] via-[#D91A1A] to-white/70"
                />
                <div className="relative p-3.5 sm:p-4 pb-0 overflow-hidden">
                  <img
                    src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
                    alt="Hands Holding Flagship Electronics & Robotics"
                    className="w-full h-auto rounded-2xl object-contain transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-3.5 bottom-0 h-10 bg-gradient-to-t from-[#0d0f15] to-transparent" />
                </div>
                <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between text-xs border-t border-white/10">
                  <span className="flex items-center gap-1.5 text-zinc-200 font-semibold">
                    <MapPin className="h-4 w-4 text-[#ff3b47] shrink-0" />
                    Deen Junction, Negombo
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#ff8b92]">
                    NEGOMBO • SRI LANKA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Carbon Metrics Band */}
      <section className="relative overflow-hidden bg-techno-stripes-light border-b border-white/10 py-8">
        <div className="mx-auto grid max-w-[1800px] lg:px-8 grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 px-4 sm:px-6">
          {[
            { num: "5,000+", label: "Active Electronic & Electrical SKUs" },
            { num: "Negombo", label: siteContent.address },
            { num: "25 Districts", label: "Island-Wide Express Courier Coverage" },
            { num: "Fast Support", label: "Dedicated Order & AC Service Hotlines" },
          ].map((m, idx) => (
            <ScrollReveal key={m.label} variant="zoom" delay={idx * 70}>
              <div className="techno-card relative h-full overflow-hidden rounded-2xl p-4 sm:p-5 text-center lg:text-left hover:-translate-y-1">
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#D91A1A] via-white/40 to-transparent" />
                <div className="font-display text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-white via-[#ffb4b8] to-[#D91A1A] bg-clip-text text-transparent">
                  {m.num}
                </div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-zinc-400">{m.label}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Official 5-Category Overview + Dual Business Pillars */}
      <section className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D91A1A]/45 bg-[#D91A1A]/14 px-3 py-0.5 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#ff7a82]">
                Our Product Categories
              </span>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-white">
                {siteContent.pageCopy?.aboutCategoriesBanner ||
                  "HANDS HOLDING — Everything You Need, All in One Place!"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ff6b72] hover:text-white self-start sm:self-auto transition"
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
              },
              {
                num: "02",
                icon: Zap,
                title: "Electrical Spare Parts",
                desc: "Electrical components, switches, cables and accessories.",
                href: "/shop?category=electrical-equipment",
              },
              {
                num: "03",
                icon: Lightbulb,
                title: "Lighting Accessories",
                desc: "LED lights, lighting components and lighting solutions.",
                href: "/shop?category=lighting-accessories",
              },
              {
                num: "04",
                icon: Sparkles,
                title: "Robotics & Arduino",
                desc: "Arduino boards, sensors, modules, robotics kits and DIY components.",
                href: "/shop?category=arduino-robotic-parts",
              },
              {
                num: "05",
                icon: Laptop,
                title: "Laptops & Computer Accessories",
                desc: "Laptops, computer parts, peripherals and accessories.",
                href: "/shop?category=laptops-accessories",
              },
            ].map((cat) => (
              <Link
                key={cat.num}
                href={cat.href}
                className="techno-card group flex flex-col justify-between rounded-2xl p-4 sm:p-5 transition hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D91A1A]/45 bg-[#D91A1A]/15 text-[#ff6b72] group-hover:bg-[#D91A1A] group-hover:text-white transition">
                      <cat.icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-extrabold text-zinc-600 group-hover:text-[#ff6b72] transition">
                      {cat.num}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-white group-hover:text-[#ff7a82] transition">
                    {cat.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{cat.desc}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-white/10 inline-flex items-center gap-1 text-[11px] font-bold text-zinc-300 group-hover:text-[#ff6b72]">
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
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D91A1A]/45 bg-[#D91A1A]/18 text-[#ff6b72]">
              <Cpu className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              Why Choose Hands Holding?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {siteContent.pageCopy?.aboutWhyChooseIntro ||
                "Whether you are a professional technician, contractor, student, or DIY hobbyist, our Negombo showroom and online catalog bring every genuine spare part, modern lighting solution, robotics component, and laptop accessory together under one roof."}
            </p>
            <ul className="space-y-2 pt-2 text-xs sm:text-sm text-zinc-200">
              {[
                "Wide range of products — electronic, electrical, lighting, robotics & laptops",
                "Quality products at competitive prices with genuine warranties",
                "Friendly customer service at our Negombo showroom & on WhatsApp",
                "Reliable solutions for professionals and hobbyists across Sri Lanka",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#ff4d58] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="techno-card rounded-2xl sm:rounded-3xl p-6 sm:p-9 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/18 bg-white/10 text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              Pillar 2: Certified AC &amp; Lift Technical Services
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {siteContent.pageCopy?.aboutTechPillarIntro ||
                "Alongside our online retail store, our Negombo technical division delivers certified residential & commercial air conditioning servicing, gas refilling, inverter PCB repairs, and turnkey elevator, dumbwaiter, and car parking lift maintenance across Sri Lanka."}
            </p>
            <ul className="space-y-2 pt-2 text-xs sm:text-sm text-zinc-200">
              {[
                "Rapid Negombo AC chemical wash, R32/R410A gas charging & SHARP installs",
                "Elevator, escalator & dumbwaiter servicing available via our Service Desk",
                "Dedicated Hotline (072 204 2204), Contact (031 22 85288) & instant WhatsApp ordering",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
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
              <v.icon className="h-6 w-6 text-[#ff4d58] mb-3" />
              <h3 className="font-display text-base font-bold text-white">{v.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>

        {/* Dark Illuminated Brands Ecosystem Showcase */}
        <ScrollReveal variant="zoom">
          <div className="bg-techno-dark relative overflow-hidden rounded-3xl border border-white/14 p-5 sm:p-8 lg:p-10 text-white shadow-2xl">
            <NeonRibbonBackdrop variant="crimson" particles={true} className="opacity-55" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D91A1A]/45 bg-[#D91A1A]/15 px-3 py-1 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#ff8b92]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff3b47] animate-pulse" />
                  <span>Authorized &amp; Stocked Hardware Ecosystem</span>
                </div>
                <h2 className="font-display text-xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Brands Stocked &amp; Supported by{" "}
                  <span className="hh-neon-text">{siteContent.storeName}</span>
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
                  Every board, module, luminaire, welder, and SHARP unit is sourced from verified
                  manufacturers and bench-tested at our Negombo Showroom. Click any brand to shop stock.
                </p>
              </div>

              <Link
                href="/shop"
                className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-white/16 bg-white/[0.06] hover:bg-[#D91A1A] hover:border-[#D91A1A] px-4 py-2.5 text-xs font-bold text-white transition self-start md:self-auto"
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
                    className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-white/12 hover:border-[#D91A1A]/75 bg-gradient-to-br from-[#161922] via-[#101218] to-[#0a0b0f] p-3 sm:p-4 transition-all duration-300 hover:-translate-y-1 shadow-lg flex items-center gap-3"
                  >
                    <div className="relative flex h-11 min-w-[54px] sm:h-12 sm:min-w-[64px] shrink-0 items-center justify-center rounded-xl bg-white px-2 py-1.5 shadow-inner transition-transform duration-300 group-hover:scale-105">
                      <BrandLogoMark
                        iconKey={brand.iconKey}
                        color={brand.accentColor || "#D91A1A"}
                        customUrl={brand.customIconUrl}
                        name={brand.name}
                        compact
                      />
                    </div>

                    <div className="relative min-w-0 flex-1">
                      <div className="font-display text-xs sm:text-sm font-extrabold text-white truncate group-hover:text-[#ff7a82] transition-colors">
                        {brand.name}
                      </div>
                      <div className="mt-0.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-zinc-400 truncate">
                        {brand.category}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#ff7a82] opacity-80 group-hover:opacity-100 transition">
                        <span>View Stock</span>
                        <ArrowRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
