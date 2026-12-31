"use client";

import React, { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  CheckCircle2,
  Send,
  Globe2,
  Navigation,
  Car,
  Zap,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/lib/utils";
import { ShowroomMap3D, SHOWROOM_COORDS } from "@/components/storefront/ShowroomMap3D";

export default function ContactPage() {
  const { siteContent, createInquiry } = useStore();

  const mapCoords = siteContent.mapCoords || SHOWROOM_COORDS;
  const livePinUrl = `https://www.google.com/maps/search/?api=1&query=${mapCoords.lat},${mapCoords.lng}`;
  const liveDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapCoords.lat},${mapCoords.lng}&travelmode=driving`;
  const primaryEmail = siteContent.salesEmail || siteContent.email;
  const displayDomain = (siteContent.websiteUrl || "www.handsholding.lk").replace(/^https?:\/\//, "");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Product / Wholesale Inquiry");
  const [message, setMessage] = useState("");
  const [sentTicket, setSentTicket] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    const inq = createInquiry({
      companyName: subject,
      contactPerson: name.trim(),
      phone: phone.trim(),
      email: email.trim() || "contact-form@handsholding.lk",
      region: "Sri Lanka",
      serviceType: "GENERAL_INQUIRY",
      requestType: "CONSULTATION",
      projectLocation: "Negombo / Contact Form",
      details: message.trim(),
    });
    setSentTicket(inq.ticketNumber);
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14 space-y-10 sm:space-y-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2">
            <img
              src="/images/brand/hands-holding-icon.webp"
              alt="Hands Holding"
              className="h-6 w-6 object-contain"
            />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
              {siteContent.pageCopy?.contactBadge || "Visit or Reach Us Anytime"}
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0d1117]">
            {siteContent.pageCopy?.contactTitle || `Contact ${siteContent.storeName} — Negombo Showroom`}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {siteContent.pageCopy?.contactSubtitle ||
              "Walk into our Deen Junction showroom for instant pickup, explore our interactive 3D location map below, or send an inquiry directly to our management dashboard."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={liveDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0d1117] hover:bg-[#1e293b] px-4 py-2.5 text-xs font-bold text-white shadow-md transition"
          >
            <Navigation className="h-3.5 w-3.5 text-[#ff7a82]" />
            <span>Navigate to Showroom</span>
          </a>
          <a
            href={buildWhatsAppUrl(
              siteContent.whatsappNumber,
              "Hello Hands Holding! I would like to place an order or get showroom directions."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-2.5 text-xs font-bold text-white shadow-md transition"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* 4 Contact Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="techno-card rounded-2xl p-5 space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 border border-red-200 text-[#d4181f]">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#0d1117]">Showroom Address</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{siteContent.address}</p>
          <a
            href={livePinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#d4181f] hover:underline pt-0.5"
          >
            <Compass className="h-3 w-3" />
            <span>{mapCoords.plusCode} ↗</span>
          </a>
        </div>

        <div className="techno-card rounded-2xl p-5 space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 border border-red-200 text-[#d4181f]">
            <Phone className="h-5 w-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#0d1117]">Hotline &amp; Contact</h3>
          <div className="font-mono text-xs text-slate-700 space-y-1.5">
            <div>
              <a
                href={buildWhatsAppUrl(
                  siteContent.serviceWhatsappNumber || "94722042204",
                  "Hello Hands Holding Hotline! I would like assistance."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#b91c1c] hover:text-[#d4181f] transition"
              >
                Hotline: {siteContent.servicePhone || "072 204 2204"}
              </a>
            </div>
            <div>
              <a
                href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                className="font-bold text-slate-900 hover:text-[#d4181f] transition"
              >
                Contact: {siteContent.secondaryPhone}
              </a>
            </div>
          </div>
        </div>

        <div className="techno-card rounded-2xl p-5 space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-200 border border-slate-300 text-slate-900">
            <Mail className="h-5 w-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#0d1117]">Email &amp; Delivery</h3>
          <div className="text-xs text-slate-600 space-y-1">
            <div className="font-semibold text-[#0d1117]">{primaryEmail}</div>
            <div>{displayDomain}</div>
            <div className="inline-flex items-center gap-1 text-emerald-700 font-semibold pt-1">
              <Globe2 className="h-3.5 w-3.5" />
              Negombo Showroom • Island-Wide SL Delivery
            </div>
          </div>
        </div>

        <div className="techno-card rounded-2xl p-5 space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 border border-amber-200 text-amber-800">
            <Clock className="h-5 w-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#0d1117]">Opening Hours</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{siteContent.openingHours}</p>
          <a
            href={buildWhatsAppUrl(
              siteContent.whatsappNumber,
              "Hello Hands Holding! I'd like to get directions or check product availability."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline pt-1"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Chat on WhatsApp Now</span>
          </a>
        </div>
      </div>

      {/* === FULL-WIDTH MODERN 3D GOOGLE-MAPS-STYLE INTERACTIVE SHOWROOM MAP === */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#d4181f]">
              <span className="h-2 w-2 rounded-full bg-[#d4181f] animate-pulse" />
              <span>Interactive 3D Location Explorer</span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#0d1117]">
              Find Hands Holding at Deen Junction, Negombo
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono font-semibold text-slate-700 shadow-2xs">
              GPS: {mapCoords.lat.toFixed(6)}, {mapCoords.lng.toFixed(6)}
            </span>
            <span className="hidden md:inline-block rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
              Drag to pan · Right-drag to tilt 3D · Tap logo to center
            </span>
          </div>
        </div>

        <ShowroomMap3D
          address={siteContent.address}
          whatsappNumber={siteContent.whatsappNumber}
          servicePhone={siteContent.servicePhone || "072 204 2204"}
          hotlinePhone={siteContent.secondaryPhone}
          openingHours={siteContent.openingHours}
          coords={mapCoords}
        />
      </section>

      {/* === DIRECT MESSAGE FORM + SHOWROOM PICKUP & BANNER === */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <div className="techno-card lg:col-span-7 rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-extrabold text-[#0d1117] mb-1">
            Send a Direct Message
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Send your inquiry directly to our Negombo sales &amp; technical support desk.
          </p>

          {sentTicket ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <div className="font-display text-lg font-bold text-emerald-950">
                Message Received ({sentTicket})
              </div>
              <p className="text-xs text-emerald-800">
                Thank you! Our Negombo sales &amp; engineering team will reply promptly.
              </p>
              <button
                type="button"
                onClick={() => setSentTicket(null)}
                className="rounded-xl bg-[#0d1117] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600">Your Name *</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Phone / WhatsApp *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="077 123 4567"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Topic</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                  >
                    <option>Product / Wholesale Inquiry</option>
                    <option>Order &amp; Delivery Support</option>
                    <option>AC Installation / Repair</option>
                    <option>Elevator / Escalator Quote</option>
                    <option>School Robotics Bulk Order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">Message *</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you today?"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-3.5 text-sm font-bold text-white transition cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </button>
                <a
                  href={buildWhatsAppUrl(
                    subject.includes("AC") || subject.includes("Elevator")
                      ? siteContent.serviceWhatsappNumber || "94722042204"
                      : siteContent.whatsappNumber,
                    `Hello Hands Holding! (${subject}) ${message || "I would like to speak with your team."}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>
                    {subject.includes("AC") || subject.includes("Elevator")
                      ? "Hotline WhatsApp (072 204 2204)"
                      : "Order on WhatsApp"}
                  </span>
                </a>
              </div>
            </form>
          )}
        </div>

        {/* Showroom Visit Perks + Flagship Visual */}
        <div className="lg:col-span-5 space-y-5">
          <div className="techno-card rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-base font-extrabold text-[#0d1117]">
              Visiting Our Deen Junction Showroom
            </h3>
            <div className="space-y-3">
              {[
                {
                  icon: Zap,
                  title: "30-Minute Express Pickup Counter",
                  desc: "Order online or via WhatsApp and collect packed SKUs right at Mirigama Road.",
                },
                {
                  icon: Car,
                  title: "Easy Mirigama Road Access & Parking",
                  desc: "Located right at Deen Junction — 2 min from Periyamulla & 5 min from Negombo Town.",
                },
                {
                  icon: ShieldCheck,
                  title: "Live Component & Tool Testing Bench",
                  desc: "Test Arduino boards, spot welders, power supplies & LED lights before taking home.",
                },
              ].map((perk) => (
                <div
                  key={perk.title}
                  className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-[#d4181f]">
                    <perk.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#0d1117]">{perk.title}</div>
                    <p className="mt-0.5 text-[11px] text-slate-600 leading-relaxed">{perk.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-md">
            <img
              src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/hands-holding-flagship.webp"
              alt="Hands Holding Negombo Official Banner"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
