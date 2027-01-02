"use client";

import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, MessageCircle, Send } from "lucide-react";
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

  const hotline = siteContent.servicePhone || "072 204 2204";
  const channels = [
    {
      title: "Visit the showroom",
      value: siteContent.address,
      action: "Open in Google Maps",
      color: "#d71920",
      href: livePinUrl,
    },
    {
      title: "Hotline WhatsApp",
      value: hotline,
      action: "Message us",
      color: "#0d8a55",
      href: buildWhatsAppUrl(
        siteContent.serviceWhatsappNumber || "94722042204",
        "Hello Hands Holding Hotline! I would like assistance."
      ),
    },
    {
      title: "Phone the counter",
      value: siteContent.secondaryPhone,
      action: "Call now",
      color: "#0a6cc4",
      href: `tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`,
    },
    {
      title: "Email",
      value: primaryEmail,
      action: "Write to us",
      color: "#6b39c6",
      href: `mailto:${primaryEmail}`,
    },
  ];

  return (
    <div className="storefront-contact">
      <section className="hh-stage hh-mood-contact">
        <div className="hh-wrap hh-enter py-14 sm:py-20 lg:py-24">
          <h1 className="hh-display max-w-5xl">
            {siteContent.pageCopy?.contactTitle || `Contact ${siteContent.storeName}`}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#d3cccd]">
            {siteContent.pageCopy?.contactSubtitle ||
              "Walk into our Deen Junction showroom for pickup, find us on the map below, or send us a message."}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={liveDirectionsUrl} target="_blank" rel="noopener noreferrer" className="hh-btn hh-btn-light">
              Get directions
            </a>
            <span className="text-sm text-[#d3cccd]">Open {siteContent.openingHours}</span>
          </div>
        </div>
      </section>

      <section className="hh-wrap py-10 sm:py-14">
        {channels.map((c) => (
          <a
            key={c.title}
            href={c.href}
            target={c.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="hh-row group"
            style={{ ["--row" as string]: c.color }}
          >
            <h2 className="text-base font-bold sm:text-lg">{c.title}</h2>
            <p className="break-words text-xl font-bold sm:text-3xl" style={c.title === "Visit the showroom" ? { fontSize: "1.15rem" } : undefined}>
              {c.value}
            </p>
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              {c.action}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
            </span>
          </a>
        ))}
      </section>

      <section className="grid lg:grid-cols-12">
        <div className="bg-white px-[clamp(1rem,4vw,4rem)] py-12 sm:py-16 lg:col-span-5">
          <h2 className="hh-title">Send a message</h2>
          <p className="mt-2 mb-7 text-sm text-[#6d6163]">It goes straight to our Negombo sales and technical desk.</p>
          {sentTicket ? (
            <div className="border-l-4 border-[#15803d] bg-[#f4f2f2] p-6">
              <CheckCircle2 className="h-9 w-9 text-[#15803d]" />
              <p className="mt-3 text-lg font-bold">Message received ({sentTicket})</p>
              <p className="mt-1 text-sm text-[#554a4c]">Our team will reply soon.</p>
              <button type="button" onClick={() => setSentTicket(null)} className="hh-btn mt-5">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#3c3234]">Your Name *</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="hh-field"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#3c3234]">Phone / WhatsApp *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="077 123 4567"
                    className="hh-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#3c3234]">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="hh-field"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#3c3234]">Topic</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="hh-field"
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
                <label className="text-xs font-bold text-[#3c3234]">Message *</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you today?"
                  className="hh-field"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button type="submit" className="hh-btn flex-1">
                  <Send className="h-4 w-4" />
                  <span>Send message</span>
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
                  className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#15803d] px-5 text-sm font-bold text-white transition-colors hover:bg-[#166534]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>
                    {subject.includes("AC") || subject.includes("Elevator") ? "Hotline WhatsApp" : "Order on WhatsApp"}
                  </span>
                </a>
              </div>
            </form>
          )}
        </div>

        <div className="bg-[#0e0809] px-[clamp(1rem,3vw,3rem)] py-12 text-white sm:py-16 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="hh-title">Find us at Deen Junction</h2>
            <span className="font-mono text-xs text-[#a2979a]">
              {mapCoords.lat.toFixed(6)}, {mapCoords.lng.toFixed(6)}
            </span>
          </div>
          <div className="mt-6">
            <ShowroomMap3D
              address={siteContent.address}
              whatsappNumber={siteContent.whatsappNumber}
              servicePhone={hotline}
              hotlinePhone={siteContent.secondaryPhone}
              openingHours={siteContent.openingHours}
              coords={mapCoords}
            />
          </div>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              ["30-minute pickup", "Order online or on WhatsApp and collect packed items on Mirigama Road."],
              ["Easy parking", "At Deen Junction, 2 minutes from Periyamulla and 5 from Negombo town."],
              ["Testing bench", "Test boards, spot welders, power supplies and LED lights before you take them home."],
            ].map(([title, desc]) => (
              <li key={title} className="border-t-2 border-[#d71920] pt-3">
                <div className="text-sm font-bold">{title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#cfc7c8]">{desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
