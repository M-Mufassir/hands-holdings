"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Globe2,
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

export default function AboutPage() {
  const { siteContent } = useStore();

  return (
    <div>
      {/* Dark Brand Hero */}
      <section className="relative bg-[#0d1117] text-white overflow-hidden">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#d4181f]/20 blur-[110px]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <HandsHoldingLogo variant="dark" />
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
                Two Core Pillars. One Uncompromising Standard of Safety.
              </h1>
              <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
                Headquartered at Deen Junction, Negombo, <strong className="text-white">Hands Holding</strong>{" "}
                has grown into a dual-division leader uniting Sri Lanka&apos;s trusted wholesale &amp;
                retail electronics hub with an international commercial engineering team delivering
                elevators, escalators, parking lifts, and HVAC systems across Sri Lanka, Maldives,
                and the U.A.E.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-3 text-sm font-bold text-white transition"
                >
                  <span>Explore Retail Store</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-6 py-3 text-sm font-bold text-white transition"
                >
                  <span>Engineering Services</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl">
                <img
                  src="/images/banners/electrical-new-arrivals.webp"
                  alt="Hands Holding Flagship Electronics & Electrical Showroom"
                  className="w-full h-72 object-cover"
                />
                <div className="p-5 flex items-center justify-between text-xs border-t border-white/10">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <MapPin className="h-4 w-4 text-[#d4181f]" />
                    Deen Junction, Negombo
                  </span>
                  <span className="font-mono font-bold text-emerald-400">EST. SRI LANKA</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="bg-white border-b border-slate-200">
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4 gap-6 px-4 sm:px-6 py-10">
          {[
            { num: "5,000+", label: "Active Electronic & Electrical SKUs" },
            { num: "3 Nations", label: "Operations in Sri Lanka, Maldives & U.A.E" },
            { num: "25 Districts", label: "Island-Wide Express Courier Coverage" },
            { num: "24/7", label: "Elevator & AC Technical Support Response" },
          ].map((m) => (
            <div key={m.label} className="text-center lg:text-left">
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#0d1117]">
                {m.num}
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-slate-500">{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Business Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#d4181f]">
              <Cpu className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#0d1117]">
              Pillar 1: Electronics, Lighting &amp; Robotics Retail
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Whether you are a student building an Arduino science exhibition project, an
              electrician wiring a commercial building, or an inverter repair technician sourcing
              TO-3 power transistors and 8000W spot welders, our Negombo Deen Junction showroom and
              online storefront deliver authentic parts at fair LKR pricing.
            </p>
            <ul className="space-y-2 pt-2 text-sm text-slate-700">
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

          <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0d1117] text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#0d1117]">
              Pillar 2: Commercial Vertical Transport &amp; HVAC
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our B2B engineering team designs, installs, modernizes, and services passenger
              elevators, escalators, travelators, resort dumbwaiters, automated car parking lifts,
              hydraulic platforms, and commercial air conditioning across Sri Lanka, the Maldives,
              and the U.A.E.
            </p>
            <ul className="space-y-2 pt-2 text-sm text-slate-700">
              {[
                "Strict adherence to EN-81 & international elevator safety protocols",
                "Comprehensive Annual Maintenance Contracts (AMC) & genuine parts",
                "Rapid-response HVAC cleaning, gas refilling & compressor repairs",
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
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            <div key={v.title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <v.icon className="h-6 w-6 text-[#d4181f] mb-3" />
              <h3 className="font-display text-base font-bold text-[#0d1117]">{v.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>

        {/* Trusted Partner Brands */}
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-5">
            Brands Stocked &amp; Supported by {siteContent.storeName}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {[
              "SHARP",
              "AKRA Green Energy",
              "BIXTON Lighting",
              "AKKO STAR",
              "PIPESTATION",
              "DOCREATE",
              "ABSBIY Industrial",
              "STMicroelectronics",
              "Arduino STEM",
              "Hongfa Relays",
            ].map((brand) => (
              <span
                key={brand}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-display text-xs sm:text-sm font-bold text-slate-700"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
