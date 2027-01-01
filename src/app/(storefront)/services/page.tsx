"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  ArrowUpDown,
  MoveUpRight,
  Layers,
  Car,
  Wind,
  Wrench,
  CheckCircle2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Clock,
  ArrowRight,
  Sparkles,
  ClipboardList,
  Compass,
  HardHat,
  HeartHandshake,
  ThermometerSnowflake,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { RequestType, ServiceInquiry, ServiceType } from "@/lib/types";
import { buildServiceWhatsAppMessage, buildWhatsAppUrl } from "@/lib/utils";
import { NeonRibbonBackdrop, WatermarkDisplay } from "@/components/ui/MotionPrimitives";

interface SolutionItem {
  key: ServiceType;
  code: string;
  group: "Vertical Transport" | "Parking & Hydraulics";
  title: string;
  shortTitle: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
  capacityStat: string;
  standardStat: string;
  description: string;
  highlights: string[];
}

const ELEVATOR_SOLUTIONS: SolutionItem[] = [
  {
    key: "ELEVATOR",
    code: "LIFT-01",
    group: "Vertical Transport",
    title: "Passenger & Panoramic Elevators",
    shortTitle: "Elevators",
    badge: "MRL & Traction",
    icon: Building2,
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp",
    capacityStat: "4 – 24 Persons",
    standardStat: "EN-81 Certified",
    description:
      "Smooth, silent, energy-regenerative passenger, panoramic glass, hospital bed, and freight elevators installed and maintained by our Negombo engineering crew across Sri Lanka.",
    highlights: [
      "Machine-Room-Less (MRL) & Geared Traction drives",
      "Custom stainless steel, hairline gold & glass cabins",
      "ARD auto-rescue landing & 24/7 emergency crew",
    ],
  },
  {
    key: "ESCALATOR",
    code: "LIFT-02",
    group: "Vertical Transport",
    title: "Commercial Escalators",
    shortTitle: "Escalators",
    badge: "Heavy Traffic",
    icon: MoveUpRight,
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp",
    capacityStat: "Up to 9,000 / hr",
    standardStat: "VVVF Eco-Drive",
    description:
      "High-durability indoor and semi-outdoor escalators engineered for shopping malls, commercial plazas, and corporate buildings across Sri Lanka.",
    highlights: [
      "Smart VVVF standby speed for lower electricity bills",
      "Linear LED skirt & handrail safety illumination",
      "Anti-pinch sensors & stainless comb protection",
    ],
  },
  {
    key: "TRAVELATOR",
    code: "LIFT-03",
    group: "Vertical Transport",
    title: "Moving Walks & Travelators",
    shortTitle: "Travelators",
    badge: "0° – 12° Incline",
    icon: ArrowUpDown,
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp",
    capacityStat: "800–1,000mm Step",
    standardStat: "Trolley Lock Safe",
    description:
      "Smooth horizontal and inclined moving walkways tailored for supermarkets, retail centers, and multi-level commercial spaces.",
    highlights: [
      "Trolley-safe anti-slip aluminum alloy pallets",
      "Corrosion-resistant heavy structural steel truss",
      "Ultra-low vibration & quiet continuous operation",
    ],
  },
  {
    key: "DUMBWAITER",
    code: "LIFT-04",
    group: "Vertical Transport",
    title: "Hospitality & Kitchen Dumbwaiters",
    shortTitle: "Dumbwaiters",
    badge: "50kg – 300kg",
    icon: Layers,
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp",
    capacityStat: "50 – 300 kg",
    standardStat: "SUS304 Food-Grade",
    description:
      "Hygienic stainless steel kitchen and service lifts crafted for hotels, restaurants, villas, banks, and multi-storey clinics in Negombo and across Sri Lanka.",
    highlights: [
      "Compact shaft footprint & rapid installation",
      "Bi-parting or rise-and-fall precision doors",
      "Easy-clean food-grade stainless steel cabins",
    ],
  },
  {
    key: "CAR_PARKING",
    code: "LIFT-05",
    group: "Parking & Hydraulics",
    title: "Automated Car Parking Systems",
    shortTitle: "Car Parking",
    badge: "2 – 6 Level Stackers",
    icon: Car,
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/automated-car-parking.webp",
    capacityStat: "2x – 6x Capacity",
    standardStat: "Anti-Fall Locks",
    description:
      "Multiply urban commercial and residential parking capacity using mechanical pit stackers, puzzle towers, and hydraulic multi-level car lifts.",
    highlights: [
      "Double or triple capacity in the same footprint",
      "Dual hydraulic & mechanical anti-fall safety locks",
      "Ideal for apartments, hotels & city offices",
    ],
  },
  {
    key: "HYDRAULIC_PLATFORM",
    code: "LIFT-06",
    group: "Parking & Hydraulics",
    title: "Hydraulic Lifting Platforms",
    shortTitle: "Hydraulics",
    badge: "500kg – 5,000kg",
    icon: Wrench,
    image: "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/automated-car-parking.webp",
    capacityStat: "0.5 – 5.0 Tons",
    standardStat: "Heavy Industrial",
    description:
      "Industrial scissor lifts, warehouse cargo elevators, loading dock levelers, and custom heavy-duty hydraulic elevation platforms.",
    highlights: [
      "500kg to 5,000kg certified heavy load ratings",
      "Overload relief valve & manual emergency descent",
      "Custom deck dimensions, guardrails & ramps",
    ],
  },
];

const AC_SERVICES = [
  {
    code: "AC-01",
    title: "Deep Chemical Wash & Servicing",
    badge: "Home & Office",
    desc: "High-pressure indoor/outdoor coil chemical cleaning, drain line flushing, filter sanitization, and cooling airflow check.",
    req: "MAINTENANCE" as RequestType,
    svc: "RESIDENTIAL_AC" as ServiceType,
  },
  {
    code: "AC-02",
    title: "R32 / R410A / R22 Gas Refilling",
    badge: "Leak Test Included",
    desc: "Electronic nitrogen leak detection, copper flare/brazing seal repair, deep vacuuming, and digital refrigerant charging.",
    req: "URGENT_REPAIR" as RequestType,
    svc: "RESIDENTIAL_AC" as ServiceType,
  },
  {
    code: "AC-03",
    title: "Inverter PCB & Breakdown Repair",
    badge: "Genuine Parts",
    desc: "Fast fault-finding for inverter PCB boards, outdoor fan motors, capacitors, thermistors, drainage pumps, and compressors.",
    req: "URGENT_REPAIR" as RequestType,
    svc: "COMMERCIAL_AC" as ServiceType,
  },
  {
    code: "AC-04",
    title: "SHARP Split & Commercial AC Install",
    badge: "Full Copper Kit",
    desc: "Complete supply and neat installation of SHARP 12,000–24,000 BTU split units, cassette ACs, and commercial VRF systems.",
    req: "NEW_INSTALL" as RequestType,
    svc: "COMMERCIAL_AC" as ServiceType,
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Negombo Site Survey",
    desc: "Shaft measurements, electrical load audit, and technical inspection on site.",
    icon: Compass,
  },
  {
    num: "02",
    title: "Layout & Transparent BOQ",
    desc: "Clear LKR quotation, technical specifications, and safety compliance details.",
    icon: ClipboardList,
  },
  {
    num: "03",
    title: "Certified Installation",
    desc: "Precision mechanical assembly, load testing, and EN-81 safety commissioning.",
    icon: HardHat,
  },
  {
    num: "04",
    title: "24/7 AMC & Support",
    desc: "Preventive maintenance schedules, genuine spare parts, and rapid rescue.",
    icon: HeartHandshake,
  },
];

const REQUEST_MODES: { value: RequestType; label: string }[] = [
  { value: "MAINTENANCE", label: "Service / AMC" },
  { value: "URGENT_REPAIR", label: "Urgent Repair" },
  { value: "NEW_INSTALL", label: "New Install" },
  { value: "MODERNIZATION", label: "Upgrade" },
  { value: "CONSULTATION", label: "Consultation" },
];

function ServicesContent() {
  const searchParams = useSearchParams();
  const { createInquiry, siteContent } = useStore();

  const initialMode = searchParams.get("mode") === "elevators" ? "elevators" : "ac";
  const [serviceMode, setServiceMode] = useState<"ac" | "elevators">(initialMode);

  const [divisionFilter, setDivisionFilter] = useState<
    "All" | "Vertical Transport" | "Parking & Hydraulics"
  >("All");
  const [selectedSolutionKey, setSelectedSolutionKey] = useState<ServiceType>("ELEVATOR");

  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] = useState<ServiceType>(
    initialMode === "elevators" ? "ELEVATOR" : "RESIDENTIAL_AC"
  );
  const [requestType, setRequestType] = useState<RequestType>(
    initialMode === "elevators" ? "NEW_INSTALL" : "MAINTENANCE"
  );
  const [projectLocation, setProjectLocation] = useState("");
  const [floorsOrCapacity, setFloorsOrCapacity] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState<ServiceInquiry | null>(null);

  const serviceWaNum = siteContent.serviceWhatsappNumber || "94722042204";

  useEffect(() => {
    if (searchParams.get("mode") === "elevators") {
      setServiceMode("elevators");
      setServiceType("ELEVATOR");
      setRequestType("NEW_INSTALL");
    }
  }, [searchParams]);

  const handleToggleMode = (mode: "ac" | "elevators") => {
    setServiceMode(mode);
    setSubmitted(null);
    if (mode === "ac") {
      setServiceType("RESIDENTIAL_AC");
      setRequestType("MAINTENANCE");
    } else {
      setServiceType("ELEVATOR");
      setRequestType("NEW_INSTALL");
    }
  };

  const visibleSolutions = useMemo(() => {
    if (divisionFilter === "All") return ELEVATOR_SOLUTIONS;
    return ELEVATOR_SOLUTIONS.filter((s) => s.group === divisionFilter);
  }, [divisionFilter]);

  const activeSolution =
    ELEVATOR_SOLUTIONS.find((s) => s.key === selectedSolutionKey) ?? ELEVATOR_SOLUTIONS[0];

  const jumpToQuote = (svc: ServiceType, req?: RequestType) => {
    setServiceType(svc);
    if (req) setRequestType(req);
    setSubmitted(null);
    const el = document.getElementById("quote");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPerson.trim() || !phone.trim()) return;
    const inquiry = createInquiry({
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: email.trim() || "not-provided@client.lk",
      region: "Sri Lanka",
      serviceType,
      requestType,
      projectLocation: projectLocation.trim() || "Negombo, Sri Lanka",
      floorsOrCapacity: floorsOrCapacity.trim() || undefined,
      details: details.trim(),
    });
    setSubmitted(inquiry);
  };

  return (
    <div>
      {/* === 1. MODERN DARK SERVICE HERO WITH INTERACTIVE COOL-BLUE AC <-> CRIMSON ELEVATOR TOGGLE === */}
      <section
        className={`relative text-white overflow-hidden border-b border-white/10 transition-colors duration-500 ${
          serviceMode === "ac" ? "bg-[#061321]" : "bg-techno-dark"
        }`}
      >
        <NeonRibbonBackdrop
          variant={serviceMode === "ac" ? "ocean" : "crimson"}
          particles={true}
          className="z-[1]"
        />
        <WatermarkDisplay
          text={serviceMode === "ac" ? "COOLING" : "ELEVATORS"}
          tone="dark"
          className="absolute -bottom-4 right-6 z-[2] text-[clamp(3.2rem,10vw,8.5rem)]"
        />
        <div className="absolute inset-0">
          <img
            src={
              serviceMode === "ac"
                ? "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/ac-service-repair.webp"
                : "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp"
            }
            alt={
              serviceMode === "ac"
                ? "Hands Holding Negombo AC Servicing & Repair"
                : "Hands Holding Elevator & Lift Engineering"
            }
            className="h-full w-full object-cover opacity-30 transition-all duration-500"
          />
          <div
            className={`absolute inset-0 transition-all duration-500 ${
              serviceMode === "ac"
                ? "bg-gradient-to-r from-[#051322] via-[#091e34]/90 to-[#0a1624]/65"
                : "bg-gradient-to-r from-[#0D0D0E] via-[#212224]/88 to-[#462022]/65"
            }`}
          />
          <div
            className={`absolute inset-0 ${
              serviceMode === "ac"
                ? "bg-gradient-to-t from-[#061321] via-transparent to-sky-500/10"
                : "bg-gradient-to-t from-[#0D0D0E] via-transparent to-transparent"
            }`}
          />
          {serviceMode === "ac" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-sky-500/20 blur-[110px]"
            />
          )}
        </div>

        <div className="relative mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 pt-8 pb-10 sm:pt-14 sm:pb-16">
          {/* Prominent Interactive Division Switcher Toggle */}
          <div className="mb-7 sm:mb-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 pl-2 pr-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-200 backdrop-blur-md self-start">
              <img
                src="/images/brand/hands-holding-icon-dark.webp"
                alt="Hands Holding"
                className="h-4.5 w-4.5 object-contain shrink-0"
              />
              <span>
                {siteContent.pageCopy?.servicesBadge || "Negombo Showroom"} • {siteContent.address}
              </span>
            </div>

            {/* Primary Toggle Switch: AC Services (Default) <-> Elevator Services */}
            <div
              role="tablist"
              aria-label="Service Division Toggle"
              className="inline-grid grid-cols-2 rounded-2xl border border-white/20 bg-black/55 p-1.5 backdrop-blur-md shadow-xl w-full sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={serviceMode === "ac"}
                onClick={() => handleToggleMode("ac")}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  serviceMode === "ac"
                    ? "bg-gradient-to-r from-sky-500 to-cyan-400 text-[#041524] shadow-lg shadow-sky-950/50"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Wind className="h-4 w-4 shrink-0" />
                <span>AC &amp; Electrical Services</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={serviceMode === "elevators"}
                onClick={() => handleToggleMode("elevators")}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  serviceMode === "elevators"
                    ? "bg-gradient-to-r from-[#D91A1A] to-[#8F1D1E] text-white shadow-lg"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Building2 className="h-4 w-4 shrink-0" />
                <span>Elevator &amp; Lift Services</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-end">
            <div className="lg:col-span-8 space-y-4">
              {serviceMode === "ac" ? (
                <>
                  <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                    <span className="bg-gradient-to-r from-white via-sky-200 to-cyan-300 bg-clip-text text-transparent">
                      {siteContent.pageCopy?.servicesTitle ||
                        "Certified Air Conditioning Service, Gas & Repair"}
                    </span>
                  </h1>
                  <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                    {siteContent.pageCopy?.servicesAcIntro ||
                      siteContent.pageCopy?.servicesSubtitle ||
                      "Fast, reliable home and commercial air conditioning servicing dispatched from our Negombo Deen Junction workshop — deep chemical wash, R32/R410A gas refilling, inverter PCB repairs, and new SHARP Split AC installations."}
                  </p>
                </>
              ) : (
                <>
                  <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                    Elevators, Escalators &amp;{" "}
                    <span className="bg-gradient-to-r from-red-400 via-rose-300 to-white bg-clip-text text-transparent">
                      Car Parking Systems
                    </span>
                  </h1>
                  <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                    {siteContent.pageCopy?.servicesElevatorIntro ||
                      "Complete vertical transportation engineering from our Negombo workshop — passenger & panoramic elevators, commercial escalators, stainless kitchen dumbwaiters, automated car parking stackers, and hydraulic lifting platforms."}
                  </p>
                </>
              )}

              <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-1">
                <a
                  href="#quote"
                  className={`inline-flex items-center gap-2 rounded-xl px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg transition ${
                    serviceMode === "ac"
                      ? "bg-gradient-to-r from-sky-600 to-cyan-600 hover:brightness-110 shadow-sky-950/50"
                      : "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110"
                  }`}
                >
                  <span>
                    {serviceMode === "ac" ? "Book AC Technician Visit" : "Request Lift Quotation"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={buildWhatsAppUrl(
                    serviceWaNum,
                    serviceMode === "ac"
                      ? "Hello Hands Holding Service Desk! I would like to book an AC servicing / gas refill / repair technician."
                      : "Hello Hands Holding Service Desk! I would like to request details / quotation for Elevator & Lift Services."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-bold text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Service WhatsApp: 072 204 2204</span>
                </a>
              </div>
            </div>

            {/* Right 2x2 Proof Cards */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-2.5 sm:gap-3">
              {(serviceMode === "ac"
                ? [
                    { val: "Same-Day", lbl: "Negombo Dispatch" },
                    { val: "R32 / R410A", lbl: "Genuine Gas Refill" },
                    { val: "Inverter PCB", lbl: "Expert Diagnostics" },
                    { val: "072 204 2204", lbl: "Hotline WhatsApp" },
                  ]
                : [
                    { val: "EN-81", lbl: "Safety Standard" },
                    { val: "Negombo", lbl: "Island-Wide Sri Lanka" },
                    { val: "24/7", lbl: "Breakdown Rescue" },
                    { val: "Free BOQ", lbl: "On-Site Shaft Survey" },
                  ]
              ).map((stat) => (
                <div
                  key={stat.lbl}
                  className={`rounded-2xl p-3.5 sm:p-4 backdrop-blur-md border transition ${
                    serviceMode === "ac"
                      ? "bg-[#0a1d32]/85 border-sky-400/25 hover:border-sky-300/60"
                      : "techno-card-dark"
                  }`}
                >
                  <div
                    className={`font-display text-base sm:text-lg font-extrabold ${
                      serviceMode === "ac" ? "text-sky-200" : "text-white"
                    }`}
                  >
                    {stat.val}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-300">{stat.lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* VIEW A (DEFAULT): AIR CONDITIONING & ELECTRICAL SERVICES               */}
      {/* ===================================================================== */}
      {serviceMode === "ac" && (
        <section id="ac-service" className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14 space-y-10">
          <div className="techno-card overflow-hidden rounded-3xl p-4 sm:p-7 lg:p-9">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0a101b] border border-slate-300/70 shadow-lg">
                  <img
                    src="https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/ac-service-repair.webp"
                    alt="Hands Holding Certified AC Service & Repair"
                    className="block w-full h-auto"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-400/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  <ThermometerSnowflake className="h-3.5 w-3.5" />
                  <span>Negombo HVAC &amp; Cooling Specialists</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  Select an AC Service Package to Book Instantly
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Our Negombo service technicians carry genuine refrigerants, high-pressure coil
                  wash machines, copper piping, capacitors, and factory inverter spare parts —
                  serving homes, shops, offices, and hotels across Negombo and surrounding areas.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {AC_SERVICES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => jumpToQuote(item.svc, item.req)}
                      className="text-left rounded-2xl border border-white/12 bg-white/[0.04] hover:border-sky-400/75 hover:bg-sky-500/10 p-4 transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="rounded-md bg-sky-500/15 border border-sky-400/35 px-2 py-0.5 font-mono text-[10px] font-extrabold text-sky-300">
                          {item.code} • {item.badge}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-sky-300 shrink-0" />
                      </div>
                      <h3 className="font-display text-sm font-extrabold text-white group-hover:text-sky-200 transition">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToQuote("RESIDENTIAL_AC", "MAINTENANCE")}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-3 text-xs sm:text-sm font-extrabold text-[#04121f] transition cursor-pointer"
                  >
                    <Zap className="h-4 w-4" />
                    <span>Book Technician Now</span>
                  </button>
                  <Link
                    href="/shop/sharp-12000-btu-split-air-conditioner"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/16 bg-white/[0.06] hover:bg-white hover:text-[#08090c] px-5 py-3 text-xs sm:text-sm font-bold text-white transition"
                  >
                    <span>Buy SHARP 12,000 BTU AC</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleMode("elevators")}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#D91A1A]/50 bg-[#D91A1A]/15 hover:bg-[#D91A1A] px-4 py-3 text-xs font-bold text-[#ff8b92] hover:text-white transition cursor-pointer"
                  >
                    <Building2 className="h-4 w-4" />
                    <span>Switch to Elevator Services →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* VIEW B (TOGGLED ON): ELEVATOR, ESCALATOR & LIFT SERVICES               */}
      {/* ===================================================================== */}
      {serviceMode === "elevators" && (
        <>
          <section id="solutions" className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 sm:mb-9">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#ff7a82]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Vertical Transport &amp; Automation — Negombo</span>
                </span>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white">
                  Elevator, Escalator &amp; Lifting Divisions
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-400">
                  Tap any division below to inspect technical capabilities and pre-fill your custom
                  quotation request.
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {(["All", "Vertical Transport", "Parking & Hydraulics"] as const).map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setDivisionFilter(grp)}
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      divisionFilter === grp
                        ? "bg-[#D91A1A] text-white shadow-sm"
                        : "bg-white/[0.05] border border-white/14 text-zinc-300 hover:border-[#D91A1A]/60 hover:text-white"
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Active Elevator Division Spotlight */}
            <div className="mb-7 sm:mb-9 overflow-hidden rounded-3xl bg-techno-dark border border-white/12 text-white shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[280px] overflow-hidden bg-[#06090f]">
                  <img
                    src={activeSolution.image}
                    alt={activeSolution.title}
                    className="h-full w-full object-cover opacity-85 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090d14] via-[#090d14]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#090d14]" />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="rounded-lg bg-[#d4181f] px-2.5 py-1 font-mono text-[10px] font-extrabold text-white">
                      {activeSolution.code}
                    </span>
                    <span className="rounded-lg bg-black/70 border border-white/15 px-2.5 py-1 text-[10px] font-bold text-slate-200 backdrop-blur-md">
                      {activeSolution.badge}
                    </span>
                  </div>
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex gap-2">
                    <div className="rounded-xl bg-black/70 border border-white/15 px-3 py-2 backdrop-blur-md">
                      <div className="text-[9px] uppercase tracking-wider text-slate-400">
                        Capacity
                      </div>
                      <div className="font-mono text-xs font-extrabold text-white">
                        {activeSolution.capacityStat}
                      </div>
                    </div>
                    <div className="rounded-xl bg-black/70 border border-white/15 px-3 py-2 backdrop-blur-md">
                      <div className="text-[9px] uppercase tracking-wider text-slate-400">
                        Standard
                      </div>
                      <div className="font-mono text-xs font-extrabold text-emerald-300">
                        {activeSolution.standardStat}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4181f]/20 border border-red-500/35 text-red-400">
                        <activeSolution.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                          {activeSolution.group}
                        </div>
                        <h3 className="font-display text-lg sm:text-2xl font-extrabold text-white">
                          {activeSolution.title}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {activeSolution.description}
                    </p>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeSolution.highlights.map((h) => (
                        <div
                          key={h}
                          className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-start gap-2"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="text-[11px] sm:text-xs text-slate-200 leading-snug">
                            {h}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => jumpToQuote(activeSolution.key, "NEW_INSTALL")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                    >
                      <span>Request {activeSolution.shortTitle} Quote</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        serviceWaNum,
                        `Hello Hands Holding Service Desk! I need technical details & quotation for: ${activeSolution.title}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-[#16a34a] border border-white/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Hotline WA: 072 204 2204</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Selectable Division Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {visibleSolutions.map((sol) => {
                const isSelected = activeSolution.key === sol.key;
                return (
                  <div
                    key={sol.key}
                    onClick={() => setSelectedSolutionKey(sol.key)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedSolutionKey(sol.key);
                      }
                    }}
                    className={`techno-card flex flex-col justify-between rounded-2xl p-3.5 sm:p-5 cursor-pointer transition ${
                      isSelected
                        ? "!border-[#D91A1A] ring-2 ring-[#D91A1A]/35 shadow-lg"
                        : "sm:hover:-translate-y-1"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl transition ${
                            isSelected
                              ? "bg-[#D91A1A] text-white"
                              : "bg-white/10 border border-white/15 text-white"
                          }`}
                        >
                          <sol.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <span className="rounded-md bg-white/[0.06] border border-white/12 px-2 py-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-zinc-300">
                          {sol.code}
                        </span>
                      </div>

                      <h3 className="mt-3 sm:mt-4 font-display text-xs sm:text-base font-extrabold text-white leading-snug">
                        {sol.title}
                      </h3>
                      <p className="mt-1 hidden sm:block text-xs text-zinc-400 leading-relaxed line-clamp-2">
                        {sol.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-[#D91A1A]/18 border border-[#D91A1A]/40 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-[#ff8b92]">
                          {sol.badge}
                        </span>
                        <span className="hidden sm:inline-block rounded-md bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {sol.standardStat}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <span className="text-[10px] sm:text-xs font-bold text-zinc-400">
                        {isSelected ? "Viewing Specs" : "Inspect Specs"}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSolutionKey(sol.key);
                          jumpToQuote(sol.key, "NEW_INSTALL");
                        }}
                        className="rounded-lg bg-white hover:bg-[#D91A1A] px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-[#08090c] hover:text-white transition cursor-pointer"
                      >
                        Quote
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4-Stage Delivery Process */}
          <section className="bg-techno-dark text-white py-10 sm:py-14 border-y border-white/10">
            <div className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6">
              <div className="max-w-2xl mb-7 sm:mb-9">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-red-400">
                  How We Execute Elevator Projects
                </span>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold">
                  Structured 4-Stage Delivery from Negombo
                </h2>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {PROCESS_STEPS.map((step) => (
                  <div
                    key={step.num}
                    className="techno-card-dark rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-[#d4181f]/20 border border-red-500/35 text-red-400">
                          <step.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <span className="font-mono text-lg sm:text-xl font-extrabold text-white/25">
                          {step.num}
                        </span>
                      </div>
                      <h3 className="font-display text-xs sm:text-base font-extrabold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* === SHARED SERVICE BOOKING & QUOTATION DESK (DARK OBSIDIAN EDITION) === */}
      <section id="quote" className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#ff7a82]">
                Negombo Service &amp; Maintenance Desk
              </span>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-white">
                {serviceMode === "ac"
                  ? "Book an AC Technician or Repair Visit"
                  : "Request an Elevator & Lift Quotation"}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Submit your details below. Your request creates a tracked ticket (
                <span className="font-mono font-bold text-white">SRV-2027-XXX</span>) in our Admin
                Dashboard and lets you fast-track straight to our dedicated{" "}
                <strong className="text-white">Service WhatsApp (072 204 2204)</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="techno-card rounded-2xl p-4 flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Hotline WhatsApp</div>
                  <div className="font-mono text-sm font-extrabold text-sky-300 mt-0.5">
                    072 204 2204
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Contact: {siteContent.secondaryPhone}
                  </div>
                </div>
              </div>

              <div className="techno-card rounded-2xl p-4 flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D91A1A]/18 border border-[#D91A1A]/45 text-[#ff6b72] shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Negombo Showroom Dispatch</div>
                  <div className="text-xs text-zinc-400 mt-0.5">{siteContent.address}</div>
                </div>
              </div>

              <div className="techno-card rounded-2xl p-4 flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Rapid Response Crew</div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Same-day Negombo inspections &amp; island-wide technical site visits.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="techno-card rounded-3xl p-5 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/18 border border-emerald-400/40 text-emerald-400">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <span className="inline-block rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1 font-mono text-xs font-bold text-emerald-300">
                    TICKET {submitted.ticketNumber}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    Service Request Logged!
                  </h3>
                  <p className="text-sm text-zinc-300 max-w-md mx-auto">
                    Thank you, <strong className="text-white">{submitted.contactPerson}</strong>. Our
                    Negombo service team has received your{" "}
                    <strong className="text-white">{submitted.serviceType.replace(/_/g, " ")}</strong>{" "}
                    request and will contact you shortly.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center pt-3">
                    <a
                      href={buildWhatsAppUrl(
                        serviceWaNum,
                        buildServiceWhatsAppMessage(submitted)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3 text-sm font-bold text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Send to Hotline WA (072 204 2204)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(null);
                        setDetails("");
                      }}
                      className="rounded-xl bg-white hover:bg-[#D91A1A] px-5 py-3 text-sm font-extrabold text-[#08090c] hover:text-white transition cursor-pointer"
                    >
                      New Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="text-xs font-mono font-extrabold uppercase tracking-wider text-zinc-300">
                      1. Requirement Type *
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {REQUEST_MODES.map((m) => (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() => setRequestType(m.value)}
                          className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer ${
                            requestType === m.value
                              ? "bg-[#D91A1A] text-white border-[#D91A1A] shadow-sm"
                              : "bg-white/[0.05] text-zinc-300 border-white/14 hover:border-[#D91A1A]/60 hover:text-white"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-zinc-300">Service Category *</label>
                      <select
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value as ServiceType)}
                        className="mt-1.5 w-full rounded-xl border border-white/14 bg-[#0b0d12] px-3.5 py-2.5 text-base sm:text-sm font-medium text-white focus:border-[#D91A1A] focus:outline-none"
                      >
                        <option value="RESIDENTIAL_AC">Home AC Service / Gas / Repair</option>
                        <option value="COMMERCIAL_AC">Commercial AC / New SHARP Install</option>
                        <option value="ELEVATOR">Passenger / Panoramic / Cargo Elevator</option>
                        <option value="ESCALATOR">Commercial Escalator</option>
                        <option value="TRAVELATOR">Moving Walk / Travelator</option>
                        <option value="DUMBWAITER">Hospitality / Kitchen Dumbwaiter</option>
                        <option value="CAR_PARKING">Automated Car Parking System</option>
                        <option value="HYDRAULIC_PLATFORM">Hydraulic Lifting Platform</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-zinc-300">
                        Units / Capacity / Floors
                      </label>
                      <input
                        type="text"
                        value={floorsOrCapacity}
                        onChange={(e) => setFloorsOrCapacity(e.target.value)}
                        placeholder={
                          serviceMode === "ac"
                            ? "e.g. 2 Split AC Units (12,000 BTU)"
                            : "e.g. 5 Floors, 8-Person Elevator"
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/14 bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-zinc-300">
                        Name / Business Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Mr. Silva / Lagoon Hotel"
                        className="mt-1.5 w-full rounded-xl border border-white/14 bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-zinc-300">Contact Person *</label>
                      <input
                        required
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="Full Name"
                        className="mt-1.5 w-full rounded-xl border border-white/14 bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-zinc-300">
                        Phone / WhatsApp *
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="077 123 4567"
                        className="mt-1.5 w-full rounded-xl border border-white/14 bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-zinc-300">Email (Optional)</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-white/14 bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300">
                      Site Address / Town (Sri Lanka) *
                    </label>
                    <input
                      required
                      type="text"
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      placeholder="e.g. Negombo / Kochchikade / Ja-Ela / Colombo"
                      className="mt-1.5 w-full rounded-xl border border-white/14 bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300">
                      Issue / Service Details *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Describe AC issue, preferred date, or lift project requirements..."
                      className="mt-1.5 w-full rounded-xl border border-white/14 bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-extrabold shadow-lg transition cursor-pointer ${
                      serviceMode === "ac"
                        ? "bg-gradient-to-r from-sky-500 to-cyan-500 hover:brightness-110 text-[#04121f]"
                        : "bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 text-white"
                    }`}
                  >
                    <span>Submit Request to Negombo Service Desk</span>
                    <ArrowRight className="h-4 w-4" />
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

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-techno-canvas" />}>
      <ServicesContent />
    </Suspense>
  );
}
