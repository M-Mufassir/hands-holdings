"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  ArrowUpDown,
  MoveUpRight,
  Layers,
  Car,
  Wind,
  Wrench,
  Globe2,
  CheckCircle2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Clock,
  LayoutDashboard,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { RequestType, ServiceInquiry, ServiceType } from "@/lib/types";
import { buildServiceWhatsAppMessage, buildWhatsAppUrl } from "@/lib/utils";

const SOLUTIONS = [
  {
    key: "ELEVATOR" as ServiceType,
    title: "Passenger & Panoramic Elevators",
    badge: "MRL & Traction",
    icon: Building2,
    description:
      "Smooth, silent, energy-regenerative passenger, panoramic glass, hospital bed, and freight elevators compliant with European EN-81 safety standards.",
    highlights: [
      "Machine-Room-Less (MRL) & Geared Traction",
      "Custom stainless steel & glass cabin interiors",
      "24/7 emergency rescue & ARD auto-landing",
    ],
  },
  {
    key: "ESCALATOR" as ServiceType,
    title: "Commercial Escalators",
    badge: "Heavy Traffic",
    icon: MoveUpRight,
    description:
      "High-durability indoor & semi-outdoor escalators engineered for shopping malls, airports, transit hubs, and corporate atriums.",
    highlights: [
      "VVVF energy-saving standby speed control",
      "Linear LED skirt & handrail illumination",
      "Anti-pinch safety sensors & comb protection",
    ],
  },
  {
    key: "TRAVELATOR" as ServiceType,
    title: "Moving Walks & Travelators",
    badge: "Inclined & Horizontal",
    icon: ArrowUpDown,
    description:
      "Effortless horizontal and inclined moving walkways for supermarkets, retail centers, and multi-level hospitality terminals.",
    highlights: [
      "0° to 12° smooth trolley-friendly pallets",
      "Heavy-duty truss & corrosion protection",
      "Low-vibration quiet drive system",
    ],
  },
  {
    key: "DUMBWAITER" as ServiceType,
    title: "Hospitality & Kitchen Dumbwaiters",
    badge: "50kg – 300kg",
    icon: Layers,
    description:
      "Hygienic food-grade SUS304 stainless steel service lifts for hotels, restaurants, villas, banks, and multi-storey clinics.",
    highlights: [
      "Compact shaft footprint & rapid install",
      "Bi-parting or rise-and-fall doors",
      "Popular across Sri Lanka & Maldives resorts",
    ],
  },
  {
    key: "CAR_PARKING" as ServiceType,
    title: "Automated Car Parking Systems",
    badge: "2–6 Level Stackers",
    icon: Car,
    description:
      "Multiply urban commercial and residential parking capacity with mechanical pit, puzzle, and multi-level hydraulic parking lifts.",
    highlights: [
      "Double & triple capacity in same footprint",
      "Hydraulic anti-fall safety locks",
      "Ideal for apartments, hotels & office towers",
    ],
  },
  {
    key: "HYDRAULIC_PLATFORM" as ServiceType,
    title: "Hydraulic Lifting Platforms",
    badge: "Cargo & Goods",
    icon: Wrench,
    description:
      "Heavy-duty scissor lifts, warehouse cargo platforms, dock levelers, and custom industrial elevation equipment.",
    highlights: [
      "500kg to 5,000kg load ratings",
      "Overload valve & emergency descent safety",
      "Custom deck dimensions & ramp options",
    ],
  },
];

export default function ServicesPage() {
  const { createInquiry, siteContent } = useStore();

  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [region, setRegion] = useState<"Sri Lanka" | "Maldives" | "U.A.E">("Sri Lanka");
  const [serviceType, setServiceType] = useState<ServiceType>("ELEVATOR");
  const [requestType, setRequestType] = useState<RequestType>("NEW_INSTALL");
  const [projectLocation, setProjectLocation] = useState("");
  const [floorsOrCapacity, setFloorsOrCapacity] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState<ServiceInquiry | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPerson.trim() || !phone.trim()) return;
    const inquiry = createInquiry({
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: email.trim() || "not-provided@client.lk",
      region,
      serviceType,
      requestType,
      projectLocation: projectLocation.trim() || region,
      floorsOrCapacity: floorsOrCapacity.trim() || undefined,
      details: details.trim(),
    });
    setSubmitted(inquiry);
  };

  return (
    <div>
      {/* Engineering Hero */}
      <section className="relative bg-[#0d1117] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/services/commercial-elevators-escalators.webp"
            alt="Hands Holding Commercial Elevators and Escalators"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d1117] via-[#0d1117]/90 to-[#0d1117]/60" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-500/35 bg-[#d4181f]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-300">
              <Globe2 className="h-3.5 w-3.5" />
              <span>Commercial Engineering Division • Sri Lanka · Maldives · U.A.E</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
              Vertical Transportation, Car Parking &amp; HVAC Engineering
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              From turnkey passenger elevators and escalators for commercial towers to automated
              car parking systems and rapid air conditioning servicing — engineered with{" "}
              <strong className="text-white">Your Safety Our Priority</strong>.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#quote"
                className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-3.5 text-sm font-bold text-white transition"
              >
                <span>Request Engineering Quotation</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  "Hello Hands Holding Engineering Team! I would like to discuss an elevator, escalator, parking system, or AC engineering project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-6 py-3.5 text-sm font-bold text-white transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Engineering Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Footprint Strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 px-4 sm:px-6">
          {[
            {
              country: "Sri Lanka (Headquarters)",
              hub: "156/A, Mirigama Road, Deen Junction, Negombo",
              scope: "Full island installation, modernization, 24/7 lift breakdown crew & HVAC servicing.",
            },
            {
              country: "Republic of Maldives",
              hub: "Malé & Resort Islands",
              scope: "Marine-grade panoramic elevators, stainless kitchen dumbwaiters & resort HVAC supply.",
            },
            {
              country: "United Arab Emirates",
              hub: "Dubai & Regional Partners",
              scope: "Commercial vertical transport spare parts, technical consulting & B2B project sourcing.",
            },
          ].map((reg) => (
            <div key={reg.country} className="py-6 md:px-6 first:md:pl-0 last:md:pr-0">
              <div className="text-xs font-bold uppercase tracking-wider text-[#d4181f]">
                {reg.country}
              </div>
              <div className="mt-1 font-display text-base font-bold text-[#0d1117]">{reg.hub}</div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{reg.scope}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Solutions Grid */}
      <section id="solutions" className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
            Vertical Transport &amp; Automation
          </span>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
            Turnkey Solutions Built for Safety &amp; Longevity
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SOLUTIONS.map((sol) => (
            <div
              key={sol.key}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#d4181f]/40 hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0d1117] text-white">
                    <sol.icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#d4181f]">
                    {sol.badge}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-extrabold text-[#0d1117]">
                  {sol.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{sol.description}</p>
                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  {sol.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#quote"
                onClick={() => setServiceType(sol.key)}
                className="mt-6 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#0d1117] hover:text-white hover:border-[#0d1117] px-4 py-2.5 text-xs font-bold text-[#0d1117] transition"
              >
                Request {sol.title.split(" ")[0]} Quote
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Air Conditioning & Refrigeration Service Spotlight */}
      <section id="ac-service" className="bg-white border-y border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-lg">
                <img
                  src="/images/services/ac-service-repair.webp"
                  alt="Hands Holding AC Service and Repair"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-800">
                <Wind className="h-3.5 w-3.5" />
                <span>Residential &amp; Commercial HVAC Division</span>
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
                Complete Air Conditioning Installation, Servicing &amp; Rapid Repair
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Keep your home, hotel, or office cool and energy-efficient year-round. Our
                Negombo-based HVAC technicians arrive equipped with genuine refrigerants, inverter
                PCB diagnostic gear, copper piping, and factory spare parts.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    title: "Deep Cleaning & Maintenance",
                    desc: "High-pressure indoor/outdoor coil wash, drain flushing & airflow sanitization.",
                  },
                  {
                    title: "R32 / R410A / R22 Gas Refilling",
                    desc: "Vacuum leak testing, copper brazing & precision digital refrigerant charging.",
                  },
                  {
                    title: "Repairs & Genuine Spare Parts",
                    desc: "Inverter PCB diagnostics, fan motors, capacitors, sensors & compressors.",
                  },
                  {
                    title: "New Installations & Upgrades",
                    desc: "Authorized SHARP Split AC supply + full neat copper-piping installation.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <h4 className="font-display text-sm font-bold text-[#0d1117]">{item.title}</h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#quote"
                  onClick={() => {
                    setServiceType("COMMERCIAL_AC");
                    setRequestType("MAINTENANCE");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0d1117] hover:bg-[#d4181f] px-5 py-3 text-sm font-bold text-white transition"
                >
                  <span>Book AC Technician Visit</span>
                </a>
                <Link
                  href="/shop/sharp-12000-btu-split-air-conditioner"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-[#0d1117] hover:bg-slate-50 transition"
                >
                  <span>Shop SHARP 12,000 BTU AC</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Service Quote & Maintenance Form */}
      <section id="quote" className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d4181f]">
              Direct B2B &amp; Maintenance Desk
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117]">
              Request a Technical Quotation or Urgent Repair
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submit your project or maintenance details below. Your request is automatically logged
              into the Hands Holding Engineering Admin Panel with a tracking ticket, and you can
              fast-track it directly via WhatsApp.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <ShieldCheck className="h-5 w-5 text-[#d4181f] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#0d1117]">Free Site Inspection &amp; BOQ</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Complimentary shaft measurement &amp; load planning for Sri Lanka projects.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <Clock className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#0d1117]">Rapid Breakdown Support</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Dedicated service hotlines: 072 204 2204 / 077 914 7298
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <Phone className="h-5 w-5 text-slate-800 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#0d1117]">Automated Car Parking Preview</div>
                  <img
                    src="/images/services/automated-car-parking.webp"
                    alt="Hydraulic Car Parking Engineering"
                    className="mt-2.5 h-32 w-full rounded-xl object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              {submitted ? (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700">
                    TICKET {submitted.ticketNumber}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-[#0d1117]">
                    Engineering Request Logged!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Thank you, <strong>{submitted.contactPerson}</strong>. Our engineering
                    coordinators have received your{" "}
                    <strong>{submitted.serviceType.replace(/_/g, " ")}</strong> inquiry in the
                    Admin Portal.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center pt-3">
                    <a
                      href={buildWhatsAppUrl(
                        siteContent.whatsappNumber,
                        buildServiceWhatsAppMessage(submitted)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3 text-sm font-bold text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Fast-Track on WhatsApp</span>
                    </a>
                    <Link
                      href="/admin/inquiries"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-[#0d1117] hover:bg-slate-50"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span>View Lead in Admin</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(null);
                        setDetails("");
                      }}
                      className="rounded-xl bg-[#0d1117] px-5 py-3 text-sm font-bold text-white cursor-pointer"
                    >
                      New Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600">
                        Company / Homeowner Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Ocean View Hotel / Mr. Silva"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">Contact Person *</label>
                      <input
                        required
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="Full Name"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600">
                        Phone / WhatsApp *
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 77 123 4567"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="engineering@company.lk"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600">Region *</label>
                      <select
                        value={region}
                        onChange={(e) =>
                          setRegion(e.target.value as "Sri Lanka" | "Maldives" | "U.A.E")
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      >
                        <option value="Sri Lanka">Sri Lanka</option>
                        <option value="Maldives">Maldives</option>
                        <option value="U.A.E">U.A.E</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">Service Type *</label>
                      <select
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value as ServiceType)}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      >
                        <option value="ELEVATOR">Passenger / Cargo Elevator</option>
                        <option value="ESCALATOR">Commercial Escalator</option>
                        <option value="TRAVELATOR">Moving Travelator</option>
                        <option value="DUMBWAITER">Dumbwaiter Lift</option>
                        <option value="CAR_PARKING">Automated Car Parking</option>
                        <option value="HYDRAULIC_PLATFORM">Hydraulic Platform</option>
                        <option value="COMMERCIAL_AC">Commercial HVAC / VRF</option>
                        <option value="RESIDENTIAL_AC">Home AC Service / Install</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">Request Type *</label>
                      <select
                        value={requestType}
                        onChange={(e) => setRequestType(e.target.value as RequestType)}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      >
                        <option value="NEW_INSTALL">New Installation</option>
                        <option value="MAINTENANCE">Annual Maintenance (AMC)</option>
                        <option value="URGENT_REPAIR">Urgent Repair / Breakdown</option>
                        <option value="MODERNIZATION">Modernization / Upgrade</option>
                        <option value="CONSULTATION">Technical Consultation</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600">
                        Project / Site Location *
                      </label>
                      <input
                        required
                        type="text"
                        value={projectLocation}
                        onChange={(e) => setProjectLocation(e.target.value)}
                        placeholder="e.g. Negombo / Colombo 03 / Malé"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">
                        Floors / Units / Capacity
                      </label>
                      <input
                        type="text"
                        value={floorsOrCapacity}
                        onChange={(e) => setFloorsOrCapacity(e.target.value)}
                        placeholder="e.g. 5 Floors, 8-Person / 6 AC Units"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600">
                      Project Requirements &amp; Details *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Describe your building specs, timeline, or urgent repair issue..."
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0d1117] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#d4181f] hover:bg-[#b51218] py-4 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition cursor-pointer"
                  >
                    Submit Quotation Request to Engineering Desk
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
