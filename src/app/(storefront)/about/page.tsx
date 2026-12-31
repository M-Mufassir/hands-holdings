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
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight">
                Negombo&apos;s Trusted Electronics, Robotics &amp; Cooling Hub.
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Headquartered at Deen Junction, Negombo,{" "}
                <strong className="text-white">Hands Holding</strong> is a premier Sri Lankan
                online &amp; retail electronics destination — supplying LED &amp; solar lighting,
                Arduino &amp; ESP32 robotics kits, precision welding tools, SHARP air conditioners,
                and 5,000+ genuine electronic parts island-wide, backed by certified AC and
                elevator technical servicing.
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

      {/* Dual Business Pillars */}
      <section className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <div className="techno-card rounded-2xl sm:rounded-3xl p-6 sm:p-9 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#d4181f]">
              <Cpu className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0d1117]">
              Pillar 1: Electronics, Lighting &amp; Robotics Retail
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Whether you are a student building an Arduino science exhibition project, an
              electrician wiring a commercial building, or an inverter repair technician sourcing
              TO-3 power transistors and 8000W spot welders, our Negombo Deen Junction showroom and
              online storefront deliver authentic parts at fair LKR pricing.
            </p>
            <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
              {[
                "Authorized stockist for AKRA, BIXTON, SHARP, AKKO STAR & PIPESTATION",
                "Dedicated school STEM & university Arduino robotics catalog",
                "Wholesale carton pricing for hardware shops & contractors",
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
              Alongside our online retail store, our Negombo technical division delivers certified
              residential &amp; commercial air conditioning servicing, gas refilling, inverter PCB
              repairs, and turnkey elevator, dumbwaiter, and car parking lift maintenance across
              Sri Lanka.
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
