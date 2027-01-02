"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BrandLogoMark } from "@/components/storefront/BrandMarquee";

const CATEGORIES = [
  ["Electronic spare parts", "Components, ICs, circuit boards and electronic accessories.", "electronics-spares", "#d71920"],
  ["Electrical spare parts", "Electrical components, switches, cables and accessories.", "electrical-equipment", "#b86a08"],
  ["Lighting accessories", "LED lights, lighting components and lighting solutions.", "lighting-accessories", "#6b39c6"],
  ["Robotics and Arduino", "Arduino boards, sensors, modules, robotics kits and DIY components.", "arduino-robotic-parts", "#0d8a55"],
  ["Laptops and computer accessories", "Laptops, computer parts, peripherals and accessories.", "laptops-accessories", "#0a6cc4"],
];

const PROMISES = [
  ["Your safety, our priority", "Every component, breaker, AC installation and passenger lift is checked for safe operation."],
  ["Genuine warranties only", "We stand behind every LED bulb, solar light, welding unit and SHARP AC with clear replacement and repair terms."],
  ["Technical advice first", "Our counter and WhatsApp team help you pick the right transistor, cable gauge or BTU capacity before you spend a rupee."],
];

export default function AboutPage() {
  const { siteContent } = useStore();

  const copy = siteContent.pageCopy;
  const brands = (siteContent.brandMarquee || []).filter((b) => b.active);

  return (
    <div className="storefront-about">
      <section className="hh-stage hh-mood-about">
        <div className="hh-wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:py-28">
          <div className="hh-enter lg:col-span-7">
            <h1 className="hh-display">{copy?.aboutTitle || "Your one-stop electronics and technology hub."}</h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#d3cccd]">
              {copy?.aboutIntro ||
                "From electronic and electrical spare parts to lighting, robotics, Arduino components, laptops and accessories, we bring what you need under one roof."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="hh-btn hh-btn-light">Explore the store</Link>
              <Link href="/services" className="hh-btn hh-btn-line">AC and lift services</Link>
            </div>
          </div>
          <div className="hh-enter lg:col-span-5">
            <div className="hh-zoom rounded-3xl bg-white p-2">
              <OptimizedImage
                src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
                alt="Hands Holding showroom banner"
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="bg-[#d71920] text-white">
        <dl className="hh-wrap grid grid-cols-2 lg:grid-cols-4">
          {[
            ["5,000+", "Electronic and electrical items"],
            ["Negombo", siteContent.address],
            ["25", "Districts reached by courier"],
            ["2", "Hotlines for orders and AC service"],
          ].map(([num, label]) => (
            <div key={label} className="border-white/25 py-7 pr-4 lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0">
              <dt className="hh-title">{num}</dt>
              <dd className="mt-1 text-sm text-white/90">{label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="hh-wrap grid gap-8 py-16 sm:py-24 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="hh-title lg:sticky lg:top-28">
            {copy?.aboutCategoriesBanner || "Everything you need, all in one place"}
          </h2>
        </div>
        <div className="lg:col-span-8">
          {CATEGORIES.map(([title, desc, slug, color]) => (
            <Link key={slug} href={`/shop?category=${slug}`} className="hh-row group" style={{ ["--row" as string]: color }}>
              <h3 className="text-lg font-bold sm:text-2xl">{title}</h3>
              <p className="text-sm opacity-75">{desc}</p>
              <ArrowUpRight className="hidden h-6 w-6 transition-transform duration-300 group-hover:rotate-45 md:block" />
            </Link>
          ))}
        </div>
      </section>

      <section className="grid lg:grid-cols-2">
        <div className="bg-[#0e0809] px-[clamp(1rem,5vw,5rem)] py-16 text-white sm:py-24">
          <h2 className="hh-title">Why choose Hands Holding</h2>
          <p className="mt-5 max-w-xl leading-relaxed text-[#cfc7c8]">
            {copy?.aboutWhyChooseIntro ||
              "Whether you are a technician, contractor, student or hobbyist, our Negombo showroom and online catalog bring genuine parts together under one roof."}
          </p>
          <ul className="mt-8 max-w-xl">
            {[
              "Electronic, electrical, lighting, robotics and laptop ranges",
              "Competitive prices with genuine warranties",
              "Friendly help at the showroom and on WhatsApp",
              "Supplying professionals and hobbyists across Sri Lanka",
            ].map((item) => (
              <li key={item} className="border-t border-white/15 py-4 text-sm">{item}</li>
            ))}
          </ul>
        </div>
        <div className="bg-[#0a3a6b] px-[clamp(1rem,5vw,5rem)] py-16 text-white sm:py-24">
          <h2 className="hh-title">AC and lift technical services</h2>
          <p className="mt-5 max-w-xl leading-relaxed text-[#d7e9fb]">
            {copy?.aboutTechPillarIntro ||
              "Our technical division services residential and commercial air conditioning, refills gas, repairs inverter boards and maintains elevators, dumbwaiters and car parking lifts."}
          </p>
          <ul className="mt-8 max-w-xl">
            {[
              "AC chemical wash, R32/R410A gas charging and SHARP installations",
              "Elevator, escalator and dumbwaiter servicing through our service desk",
              `Hotline ${siteContent.servicePhone || "072 204 2204"} and WhatsApp ordering`,
            ].map((item) => (
              <li key={item} className="border-t border-white/20 py-4 text-sm">{item}</li>
            ))}
          </ul>
          <Link href="/services" className="hh-btn hh-btn-light mt-4">See all services</Link>
        </div>
      </section>

      <section className="hh-wrap grid gap-x-10 gap-y-8 py-16 sm:py-24 md:grid-cols-3">
        {PROMISES.map(([title, desc], i) => (
          <div key={title} className="border-t-4 pt-5" style={{ marginTop: `calc(${i} * 1.75rem)`, borderColor: ["#d71920", "#0a7be0", "#0f9d63"][i] }}>
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#554a4c]">{desc}</p>
          </div>
        ))}
      </section>

      <section className="bg-[#1f0d10] py-16 text-white sm:py-20">
        <div className="hh-wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="hh-title">Brands we stock</h2>
            <Link href="/shop" className="hh-btn hh-btn-line">Full catalog</Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-px bg-white/15 sm:grid-cols-4 lg:grid-cols-7">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/shop?q=${encodeURIComponent(brand.name)}`}
                className="group flex flex-col items-center gap-3 bg-[#1f0d10] px-3 py-6 text-center transition-colors duration-300 hover:bg-[#d71920]"
              >
                <span className="flex h-14 w-full max-w-[120px] items-center justify-center bg-white px-2 transition-transform duration-300 group-hover:-translate-y-1">
                  <BrandLogoMark
                    iconKey={brand.iconKey}
                    color={brand.accentColor || "#d71920"}
                    customUrl={brand.customIconUrl}
                    name={brand.name}
                    compact
                  />
                </span>
                <span className="text-sm font-bold">{brand.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
