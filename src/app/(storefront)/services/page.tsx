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
  Laptop,
  Monitor,
  Cpu,
  Keyboard,
  HardDrive,
  ArrowUpRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { RequestType, ServiceInquiry, ServiceType } from "@/lib/types";
import { buildServiceWhatsAppMessage, buildWhatsAppUrl } from "@/lib/utils";
import { WatermarkDisplay } from "@/components/ui/MotionPrimitives";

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

const ZEE_LOGO_URL =
  "https://res.cloudinary.com/nvdnbtud/image/upload/v1798828197/hands-holding/images/zee-computers/zee-computer-solutions-cutout.webp";

const ZEE_CATEGORIES = [
  {
    code: "ZEE-01",
    badge: "Brand New & Certified",
    title: "Business, Student & Gaming Laptops",
    icon: Laptop,
    image:
      "https://res.cloudinary.com/nvdnbtud/image/upload/v1798793996/hands-holding/images/zee-computers/zee-laptops-showcase.webp",
    accentBar: "from-[#FF2A3C] via-[#D91A1A] to-[#8F1D1E]",
    pillClass: "bg-rose-50 border-rose-200 text-[#9e1219]",
    desc: "Carefully tested business ultrabooks, university laptops, Apple MacBooks, and dedicated-GPU gaming laptops with genuine chargers and local warranty support.",
    highlights: [
      "HP EliteBook / ProBook, Dell Latitude, Lenovo ThinkPad & ASUS",
      "Apple MacBook Air / Pro & Gaming RTX Series",
      "Genuine laptop chargers, batteries, keyboards & IPS displays",
    ],
    waNeed: "Buy a Laptop",
  },
  {
    code: "ZEE-02",
    badge: "Custom Built in Negombo",
    title: "Desktop PCs, Workstations & Monitors",
    icon: Monitor,
    image:
      "https://res.cloudinary.com/nvdnbtud/image/upload/v1798793999/hands-holding/images/zee-computers/zee-desktops-monitors.webp",
    accentBar: "from-[#D91A1A] via-[#fb7185] to-[#1e293b]",
    pillClass: "bg-red-50 border-red-200 text-[#B41C1C]",
    desc: "Custom-assembled office PCs, architecture/video-editing workstations, RGB gaming rigs, All-in-One desktops, and frameless FHD/QHD/144Hz monitors.",
    highlights: [
      "Tailored Intel Core & AMD Ryzen desktop builds to your budget",
      "Clean cable management, airflow cooling & stress testing",
      "22\"–34\" IPS, Curved & High-Refresh Gaming Monitors",
    ],
    waNeed: "Custom Desktop / Gaming PC",
  },
  {
    code: "ZEE-03",
    badge: "Genuine Upgrades",
    title: "Computer Parts & Speed Upgrades",
    icon: Cpu,
    image:
      "https://res.cloudinary.com/nvdnbtud/image/upload/v1798794003/hands-holding/images/zee-computers/zee-computer-parts.webp",
    accentBar: "from-[#B41C1C] via-[#FF3B47] to-[#f59e0b]",
    pillClass: "bg-rose-50 border-rose-200 text-[#B41C1C]",
    desc: "Make slow laptops & desktops feel brand new with genuine M.2 NVMe SSDs, DDR4/DDR5 RAM kits, motherboards, graphics cards, and certified power supplies.",
    highlights: [
      "NVMe & SATA SSD upgrades with free OS & data migration option",
      "DDR4 / DDR5 laptop & desktop memory modules (8GB–64GB)",
      "Graphics cards, motherboards, PSUs & thermal repasting",
    ],
    waNeed: "SSD / RAM / Parts Upgrade",
  },
  {
    code: "ZEE-04",
    badge: "Same-Day Diagnostics",
    title: "Peripherals, Networking & Repair Lab",
    icon: Keyboard,
    image:
      "https://res.cloudinary.com/nvdnbtud/image/upload/v1798794008/hands-holding/images/zee-computers/zee-peripherals-repair.webp",
    accentBar: "from-[#E11D2E] via-[#9e1219] to-[#475569]",
    pillClass: "bg-red-50 border-red-200 text-[#9e1219]",
    desc: "Mechanical keyboards, ergonomic mice, Wi-Fi routers, printers, UPS units, plus expert laptop motherboard repair, screen replacement, and software setup.",
    highlights: [
      "Mechanical keyboards, gaming headsets, webcams & USB-C hubs",
      "Chip-level laptop motherboard, hinge, keyboard & LCD repair",
      "OS installation, virus removal, office networking & printers",
    ],
    waNeed: "Laptop / PC Repair or Accessories",
  },
];

const ZEE_NEED_OPTIONS = [
  "Buy a Laptop",
  "Custom Desktop / Gaming PC",
  "SSD / RAM / Parts Upgrade",
  "Laptop / PC Repair or Accessories",
  "Monitors & Peripherals",
  "Bulk Office / School IT Supply",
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

  const resolveMode = (raw: string | null): "computers" | "ac" | "elevators" => {
    if (raw === "ac") return "ac";
    if (raw === "elevators") return "elevators";
    return "computers";
  };

  const initialMode = resolveMode(searchParams.get("mode"));
  const [serviceMode, setServiceMode] = useState<"computers" | "ac" | "elevators">(initialMode);

  // Zee Computer Solutions direct WhatsApp inquiry state (standalone, no admin DB coupling)
  const [zeeNeed, setZeeNeed] = useState<string>("Buy a Laptop");
  const [zeeCustomerName, setZeeCustomerName] = useState<string>("");
  const [zeeBudgetOrModel, setZeeBudgetOrModel] = useState<string>("");
  const [zeeNotes, setZeeNotes] = useState<string>("");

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
    const mode = resolveMode(searchParams.get("mode"));
    setServiceMode(mode);
    if (mode === "elevators") {
      setServiceType("ELEVATOR");
      setRequestType("NEW_INSTALL");
    } else if (mode === "ac") {
      setServiceType("RESIDENTIAL_AC");
      setRequestType("MAINTENANCE");
    }
  }, [searchParams]);

  const handleToggleMode = (mode: "ac" | "elevators" | "computers") => {
    setServiceMode(mode);
    setSubmitted(null);
    if (mode === "ac") {
      setServiceType("RESIDENTIAL_AC");
      setRequestType("MAINTENANCE");
    } else if (mode === "elevators") {
      setServiceType("ELEVATOR");
      setRequestType("NEW_INSTALL");
    }
  };

  const jumpToZeeContact = (needLabel: string) => {
    setZeeNeed(needLabel);
    const el = document.getElementById("zee-contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleZeeWhatsAppSend = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      "Hello *Zee Computer Solutions (Powered by Hands Holding)*! 💻",
      `• *Requirement:* ${zeeNeed}`,
      zeeCustomerName.trim() ? `• *Name:* ${zeeCustomerName.trim()}` : "",
      zeeBudgetOrModel.trim() ? `• *Model / Specs / Budget:* ${zeeBudgetOrModel.trim()}` : "",
      zeeNotes.trim() ? `• *Details:* ${zeeNotes.trim()}` : "",
      "",
      "Please share current stock, pricing & availability. Thank you!",
    ].filter(Boolean);
    window.open(buildWhatsAppUrl(serviceWaNum, lines.join("\n")), "_blank", "noopener,noreferrer");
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
      {/* === 1. MODERN TRI-DIVISION HERO (CRIMSON ZEE COMPUTERS · ARCTIC BLUE AC · FOREST-BRONZE ELEVATOR) === */}
      <section
        className={`relative text-white overflow-hidden border-b border-white/10 transition-colors duration-500 ${
          serviceMode === "ac"
            ? "bg-[#061321]"
            : serviceMode === "computers"
              ? "bg-gradient-to-br from-[#090a0d] via-[#1b0b0f] to-[#340c13]"
              : "bg-gradient-to-br from-[#07130d] via-[#0f2117] to-[#281b0f]"
        }`}
      >
        <WatermarkDisplay
          text={
            serviceMode === "ac"
              ? "COOLING"
              : serviceMode === "computers"
                ? "ZEE COMPUTERS"
                : "ELEVATORS"
          }
          tone="dark"
          className="absolute -bottom-4 right-6 z-[2] text-[clamp(3rem,9.5vw,8rem)]"
        />
        <div className="absolute inset-0">
          <img
            src={
              serviceMode === "ac"
                ? "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/services/ac-service-repair.webp"
                : serviceMode === "computers"
                  ? ZEE_CATEGORIES[0].image
                  : "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530859/hands-holding/seed/services/commercial-elevators-escalators.webp"
            }
            alt={
              serviceMode === "ac"
                ? "Hands Holding Negombo AC Servicing & Repair"
                : serviceMode === "computers"
                  ? "Zee Computer Solutions — Laptops, Custom PCs & Parts"
                  : "Hands Holding Elevator & Lift Engineering"
            }
            className="h-full w-full object-cover opacity-26 transition-all duration-500"
          />
          <div
            className={`absolute inset-0 transition-all duration-500 ${
              serviceMode === "ac"
                ? "bg-gradient-to-r from-[#051322] via-[#091e34]/90 to-[#0a1624]/65"
                : serviceMode === "computers"
                  ? "bg-gradient-to-r from-[#08090c]/96 via-[#1a0a0e]/88 to-[#3a0d15]/68"
                  : "bg-gradient-to-r from-[#06110b]/96 via-[#102117]/88 to-[#2e1e0f]/72"
            }`}
          />
          {serviceMode === "computers" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#FF2A3C] via-[#D91A1A] to-[#8F1D1E]"
            />
          )}
          {serviceMode === "elevators" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#10b981] via-[#15803d] to-[#b45309]"
            />
          )}
        </div>

        <div className="relative z-10 mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 pt-8 pb-10 sm:pt-14 sm:pb-16">
          {/* Prominent 3-Division Interactive Switcher */}
          <div className="mb-7 sm:mb-9 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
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

            <div
              role="tablist"
              aria-label="Service Division Toggle"
              className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl border border-white/20 bg-black/60 p-1.5 gap-1.5 backdrop-blur-md shadow-xl w-full xl:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={serviceMode === "computers"}
                onClick={() => handleToggleMode("computers")}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-[13px] font-extrabold transition cursor-pointer ${
                  serviceMode === "computers"
                    ? "bg-gradient-to-r from-[#E11D2E] via-[#D91A1A] to-[#8F1D1E] text-white shadow-lg shadow-red-950/60 ring-1 ring-rose-300/55"
                    : "text-rose-200/90 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Laptop className="h-4 w-4 shrink-0" />
                <span>Zee Computer Solutions</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={serviceMode === "ac"}
                onClick={() => handleToggleMode("ac")}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-[13px] font-extrabold transition cursor-pointer ${
                  serviceMode === "ac"
                    ? "bg-gradient-to-r from-sky-500 to-cyan-400 text-[#041524] shadow-lg shadow-sky-950/50"
                    : "text-sky-200/90 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Wind className="h-4 w-4 shrink-0" />
                <span>AC &amp; Electrical</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={serviceMode === "elevators"}
                onClick={() => handleToggleMode("elevators")}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-[13px] font-extrabold transition cursor-pointer ${
                  serviceMode === "elevators"
                    ? "bg-gradient-to-r from-[#15803d] via-[#166534] to-[#92400e] text-white shadow-lg shadow-emerald-950/60 ring-1 ring-amber-300/50"
                    : "text-emerald-200/85 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Building2 className="h-4 w-4 shrink-0" />
                <span>Elevator &amp; Lift</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7 xl:col-span-8 space-y-4">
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
              ) : serviceMode === "computers" ? (
                <>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4d5a]/45 bg-[#D91A1A]/18 px-3.5 py-1 text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-rose-200">
                    <span className="h-2 w-2 rounded-full bg-[#ff3b47] animate-pulse" />
                    <span>Zee Computer Solutions • Powered by Hands Holding</span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06]">
                    <span className="bg-gradient-to-r from-[#ff5a67] via-white to-[#ffb0b7] bg-clip-text text-transparent">
                      Zee Computer Solutions
                    </span>
                    <span className="block text-xl sm:text-3xl text-white mt-1.5">
                      Laptops, Custom Desktops, Parts &amp; Expert Repairs
                    </span>
                  </h1>
                  <p className="max-w-2xl text-sm sm:text-base text-rose-100/80 leading-relaxed">
                    Your dedicated Negombo computing &amp; IT hub powered by Hands Holding — brand-new
                    &amp; certified business laptops, custom office &amp; gaming desktop builds, NVMe
                    SSD &amp; RAM upgrades, monitors, accessories, and chip-level laptop repair.
                  </p>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-1 text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-amber-200">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>Architectural Lift &amp; Vertical Engineering</span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                    Elevators, Escalators &amp;{" "}
                    <span className="bg-gradient-to-r from-emerald-300 via-amber-200 to-white bg-clip-text text-transparent">
                      Car Parking Systems
                    </span>
                  </h1>
                  <p className="max-w-2xl text-sm sm:text-base text-emerald-50/80 leading-relaxed">
                    {siteContent.pageCopy?.servicesElevatorIntro ||
                      "Complete vertical transportation engineering from our Negombo workshop — passenger & panoramic elevators, commercial escalators, stainless kitchen dumbwaiters, automated car parking stackers, and hydraulic lifting platforms."}
                  </p>
                </>
              )}

              <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-1">
                <a
                  href={serviceMode === "computers" ? "#zee-contact" : "#quote"}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-lg transition ${
                    serviceMode === "ac"
                      ? "bg-gradient-to-r from-sky-600 to-cyan-600 hover:brightness-110 shadow-sky-950/50"
                      : serviceMode === "computers"
                        ? "bg-gradient-to-r from-[#E11D2E] via-[#D91A1A] to-[#8F1D1E] hover:brightness-110 shadow-red-950/60"
                        : "bg-gradient-to-r from-[#15803d] via-[#166534] to-[#92400e] hover:brightness-110 shadow-emerald-950/60"
                  }`}
                >
                  <span>
                    {serviceMode === "ac"
                      ? "Book AC Technician Visit"
                      : serviceMode === "computers"
                        ? "Tell Us What You Need"
                        : "Request Lift Quotation"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={buildWhatsAppUrl(
                    serviceWaNum,
                    serviceMode === "ac"
                      ? "Hello Hands Holding Service Desk! I would like to book an AC servicing / gas refill / repair technician."
                      : serviceMode === "computers"
                        ? "Hello Zee Computer Solutions (Hands Holding)! I would like to inquire about laptops / desktops / computer parts / repairs."
                        : "Hello Hands Holding Service Desk! I would like to request details / quotation for Elevator & Lift Services."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-bold text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>
                    {serviceMode === "computers"
                      ? "Direct WhatsApp: 072 204 2204"
                      : "Service WhatsApp: 072 204 2204"}
                  </span>
                </a>
              </div>
            </div>

            {/* Right Column: Cardless Cutout Zee Logo over Shaded Ambient Glow OR 2x2 Proof Cards */}
            {serviceMode === "computers" ? (
              <div className="lg:col-span-5 xl:col-span-4 flex flex-col items-center">
                <div className="relative w-full max-w-[340px] flex flex-col items-center">
                  {/* Soft Shaded Radial Crimson-Obsidian Ambient Halo (Zero Box / Zero Outline!) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 rounded-full blur-2xl"
                    style={{
                      background:
                        "radial-gradient(ellipse at center, rgba(225,29,46,0.34) 0%, rgba(143,29,30,0.16) 46%, transparent 74%)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-16 h-6 w-52 rounded-full bg-black/75 blur-xl"
                  />

                  <img
                    src={ZEE_LOGO_URL}
                    alt="Zee Computer Solutions — Powered by Hands Holding"
                    className="relative z-10 w-full max-w-[295px] h-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] transition-transform duration-500 hover:scale-[1.04]"
                  />

                  {/* Sleek Shaded Frosted Contact Capsules (No White Card Box!) */}
                  <div className="relative z-10 mt-5 w-full grid grid-cols-2 gap-2.5">
                    <a
                      href={buildWhatsAppUrl(
                        serviceWaNum,
                        "Hello Zee Computer Solutions (Hands Holding)! I would like assistance with laptops, desktops or parts."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-2xl bg-gradient-to-br from-[#1f0d12]/85 via-[#130c10]/85 to-[#090a0d]/90 border border-white/15 hover:border-emerald-400/55 px-3 py-2.5 backdrop-blur-md shadow-[0_12px_26px_-10px_rgba(0,0,0,0.85)] transition text-center"
                    >
                      <div className="inline-flex items-center justify-center gap-1.5 font-mono text-xs sm:text-[13px] font-extrabold text-white group-hover:text-emerald-300 transition">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        <span>072 204 2204</span>
                      </div>
                      <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200/80">
                        Direct Hotline WA
                      </div>
                    </a>
                    <a
                      href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                      className="group rounded-2xl bg-gradient-to-br from-[#2a0c12]/85 via-[#160b0f]/85 to-[#090a0d]/90 border border-[#ff4d5a]/30 hover:border-[#ff5a67]/70 px-3 py-2.5 backdrop-blur-md shadow-[0_12px_26px_-10px_rgba(0,0,0,0.85)] transition text-center"
                    >
                      <div className="inline-flex items-center justify-center gap-1.5 font-mono text-xs sm:text-[13px] font-extrabold text-white group-hover:text-rose-200 transition">
                        <Phone className="h-3 w-3 text-[#ff4d5a]" />
                        <span>{siteContent.secondaryPhone}</span>
                      </div>
                      <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200/80">
                        Showroom Contact
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="lg:col-span-5 xl:col-span-4 grid grid-cols-2 gap-2.5 sm:gap-3">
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
                        : "bg-gradient-to-br from-[#0d1f16]/90 to-[#1f160d]/85 border-emerald-400/25 hover:border-amber-400/55 shadow-lg"
                    }`}
                  >
                    <div
                      className={`font-display text-base sm:text-lg font-extrabold ${
                        serviceMode === "ac" ? "text-sky-200" : "text-amber-200"
                      }`}
                    >
                      {stat.val}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-300">{stat.lbl}</div>
                  </div>
                ))}
              </div>
            )}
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
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  <ThermometerSnowflake className="h-3.5 w-3.5" />
                  <span>Negombo HVAC &amp; Cooling Specialists</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b0d12] leading-tight">
                  Select an AC Service Package to Book Instantly
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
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
                      className="text-left rounded-2xl border border-slate-200 bg-slate-50/90 hover:border-sky-500 hover:bg-sky-50/60 p-4 transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="rounded-md bg-sky-100 border border-sky-200 px-2 py-0.5 font-mono text-[10px] font-extrabold text-sky-800">
                          {item.code} • {item.badge}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600 shrink-0" />
                      </div>
                      <h3 className="font-display text-sm font-extrabold text-[#0b0d12] group-hover:text-sky-700 transition">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToQuote("RESIDENTIAL_AC", "MAINTENANCE")}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-3 text-xs sm:text-sm font-extrabold text-white transition cursor-pointer"
                  >
                    <Zap className="h-4 w-4" />
                    <span>Book Technician Now</span>
                  </button>
                  <Link
                    href="/shop/sharp-12000-btu-split-air-conditioner"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-[#0b0d12] hover:text-white hover:border-[#0b0d12] px-5 py-3 text-xs sm:text-sm font-bold text-[#0b0d12] transition"
                  >
                    <span>Buy SHARP 12,000 BTU AC</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleMode("elevators")}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-700/35 bg-gradient-to-r from-emerald-50 to-amber-50 hover:from-[#15803d] hover:to-[#92400e] px-4 py-3 text-xs font-bold text-[#14532d] hover:text-white transition cursor-pointer"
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
      {/* VIEW B (TOGGLED ON): ELEVATOR, ESCALATOR & LIFT (FOREST-BRONZE THEME)  */}
      {/* ===================================================================== */}
      {serviceMode === "elevators" && (
        <>
          <section id="solutions" className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 sm:mb-9">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#15803d]">
                  <Sparkles className="h-3.5 w-3.5 text-[#b45309]" />
                  <span>Vertical Transport &amp; Automation — Negombo</span>
                </span>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#0b1710]">
                  Elevator, Escalator &amp; Lifting Divisions
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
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
                        ? "bg-gradient-to-r from-[#15803d] to-[#92400e] text-white shadow-sm"
                        : "bg-white border border-slate-300 text-slate-700 hover:border-[#15803d] hover:text-[#0b1710]"
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Active Elevator Division Spotlight (Forest Dark-Green × Warm Bronze) */}
            <div className="relative mb-7 sm:mb-9 overflow-hidden rounded-3xl bg-gradient-to-br from-[#07140d] via-[#102117] to-[#261a0e] border border-emerald-400/25 text-white shadow-2xl">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r from-[#10b981] via-[#15803d] to-[#d97706]"
              />
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[280px] overflow-hidden bg-[#06110b]">
                  <img
                    src={activeSolution.image}
                    alt={activeSolution.title}
                    className="h-full w-full object-cover opacity-85 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08150e] via-[#08150e]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0d1d14]" />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="rounded-lg bg-gradient-to-r from-[#15803d] to-[#92400e] px-2.5 py-1 font-mono text-[10px] font-extrabold text-white shadow">
                      {activeSolution.code}
                    </span>
                    <span className="rounded-lg bg-black/70 border border-amber-300/25 px-2.5 py-1 text-[10px] font-bold text-amber-100 backdrop-blur-md">
                      {activeSolution.badge}
                    </span>
                  </div>
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex gap-2">
                    <div className="rounded-xl bg-black/70 border border-emerald-400/20 px-3 py-2 backdrop-blur-md">
                      <div className="text-[9px] uppercase tracking-wider text-emerald-200/70">
                        Capacity
                      </div>
                      <div className="font-mono text-xs font-extrabold text-white">
                        {activeSolution.capacityStat}
                      </div>
                    </div>
                    <div className="rounded-xl bg-black/70 border border-amber-400/25 px-3 py-2 backdrop-blur-md">
                      <div className="text-[9px] uppercase tracking-wider text-amber-200/70">
                        Standard
                      </div>
                      <div className="font-mono text-xs font-extrabold text-amber-300">
                        {activeSolution.standardStat}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/18 border border-amber-400/35 text-amber-300">
                        <activeSolution.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-amber-200/80">
                          {activeSolution.group}
                        </div>
                        <h3 className="font-display text-lg sm:text-2xl font-extrabold text-white">
                          {activeSolution.title}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3.5 text-xs sm:text-sm text-emerald-50/80 leading-relaxed">
                      {activeSolution.description}
                    </p>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeSolution.highlights.map((h) => (
                        <div
                          key={h}
                          className="rounded-xl bg-white/5 border border-emerald-300/15 p-3 flex items-start gap-2"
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
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#15803d] via-[#166534] to-[#92400e] hover:brightness-110 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition cursor-pointer"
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
                        ? "!border-[#15803d] ring-2 ring-[#15803d]/35 shadow-lg"
                        : "hover:!border-[#92400e] sm:hover:-translate-y-1"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl transition ${
                            isSelected
                              ? "bg-gradient-to-br from-[#15803d] to-[#92400e] text-white shadow-md"
                              : "bg-[#112017] text-amber-200"
                          }`}
                        >
                          <sol.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <span className="rounded-md bg-stone-100 border border-stone-200 px-2 py-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-stone-700">
                          {sol.code}
                        </span>
                      </div>

                      <h3 className="mt-3 sm:mt-4 font-display text-xs sm:text-base font-extrabold text-[#0b1710] leading-snug">
                        {sol.title}
                      </h3>
                      <p className="mt-1 hidden sm:block text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {sol.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-amber-50 border border-amber-300/70 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-[#78350f]">
                          {sol.badge}
                        </span>
                        <span className="hidden sm:inline-block rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                          {sol.standardStat}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                      <span className="text-[10px] sm:text-xs font-bold text-slate-500">
                        {isSelected ? "Viewing Specs" : "Inspect Specs"}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSolutionKey(sol.key);
                          jumpToQuote(sol.key, "NEW_INSTALL");
                        }}
                        className="rounded-lg bg-[#112017] hover:bg-gradient-to-r hover:from-[#15803d] hover:to-[#92400e] px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-white transition cursor-pointer"
                      >
                        Quote
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4-Stage Delivery Process (Forest Dark-Green × Warm Bronze-Brown) */}
          <section className="bg-gradient-to-br from-[#07130d] via-[#0e1e15] to-[#23180d] text-white py-10 sm:py-14 border-y border-emerald-400/20">
            <div className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6">
              <div className="max-w-2xl mb-7 sm:mb-9">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300">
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
                    className="rounded-2xl bg-gradient-to-br from-[#0d1f16]/90 to-[#1f160d]/85 border border-emerald-400/20 hover:border-amber-400/50 p-4 sm:p-5 flex flex-col justify-between transition shadow-lg"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-amber-400/35 text-amber-300">
                          <step.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <span className="font-mono text-lg sm:text-xl font-extrabold text-amber-200/25">
                          {step.num}
                        </span>
                      </div>
                      <h3 className="font-display text-xs sm:text-base font-extrabold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] sm:text-xs text-emerald-50/75 leading-relaxed">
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

      {/* ===================================================================== */}
      {/* VIEW C: ZEE COMPUTER SOLUTIONS (ROYAL CRIMSON × OBSIDIAN RED THEME)    */}
      {/* Standalone cloud-hosted division — Direct Hotline & WhatsApp Contact   */}
      {/* ===================================================================== */}
      {serviceMode === "computers" && (
        <div className="bg-gradient-to-b from-[#dde2eb] via-[#e6eaf2] to-[#d9dfe9]">
          {/* 4 Studio Category Showcases */}
          <section className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/80 bg-white px-3 py-1 font-mono text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#B41C1C] shadow-2xs">
                  <HardDrive className="h-3.5 w-3.5 text-[#D91A1A]" />
                  <span>Zee Computer Solutions • Hardware &amp; IT Categories</span>
                </span>
                <h2 className="mt-2.5 font-display text-2xl sm:text-4xl font-extrabold text-[#0d1017] leading-tight">
                  Laptops, Custom PCs, Upgrades &amp;{" "}
                  <span className="text-[#D91A1A]">Technical Support</span>
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Explore our four core computer divisions below and message our Hotline WhatsApp
                  directly for today&apos;s stock list, custom build quotes, or urgent repairs.
                </p>
              </div>

              <a
                href={buildWhatsAppUrl(
                  serviceWaNum,
                  "Hello Zee Computer Solutions (Hands Holding)! Please send me your latest laptops, custom PCs & computer parts price list."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#9E121B] hover:brightness-110 px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-md shadow-red-900/25 transition self-start md:self-auto"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Zee Desk Now</span>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {ZEE_CATEGORIES.map((cat) => {
                const CatIcon = cat.icon;
                return (
                  <article
                    key={cat.code}
                    className="group relative overflow-hidden rounded-3xl border border-slate-300/90 hover:border-[#D91A1A] bg-gradient-to-b from-[#f9fafc] to-[#eef1f7] shadow-sm hover:shadow-[0_22px_45px_-14px_rgba(217,26,26,0.28)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[3.5px] bg-gradient-to-r ${cat.accentBar}`}
                    />

                    {/* Crisp Cloud-Hosted Studio Photo Banner */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#120b0e]">
                      <img
                        src={cat.image}
                        alt={cat.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12080b]/85 via-transparent to-black/25" />
                      <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                        <span className="rounded-lg bg-[#160a0d]/85 border border-rose-400/40 px-2.5 py-1 font-mono text-[10px] font-extrabold text-rose-200 backdrop-blur-xs">
                          {cat.code}
                        </span>
                        <span className="rounded-lg bg-[#D91A1A] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                          {cat.badge}
                        </span>
                      </div>
                      <span className="absolute bottom-3.5 left-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-[#D91A1A] shadow-md">
                        <CatIcon className="h-5 w-5" />
                      </span>
                    </div>

                    {/* Details + Direct Actions */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0d1017] group-hover:text-[#D91A1A] transition">
                          {cat.title}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {cat.desc}
                        </p>

                        <ul className="mt-4 space-y-1.5">
                          {cat.highlights.map((h) => (
                            <li
                              key={h}
                              className="flex items-start gap-2 text-xs text-slate-700 font-medium"
                            >
                              <CheckCircle2 className="h-4 w-4 text-[#D91A1A] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-slate-200/90 flex flex-wrap items-center gap-2.5">
                        <a
                          href={buildWhatsAppUrl(
                            serviceWaNum,
                            `Hello Zee Computer Solutions (Hands Holding)! I am interested in *${cat.title}* (${cat.waNeed}). Please share availability & pricing.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp for Pricing</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => jumpToZeeContact(cat.waNeed)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-[#D91A1A] px-4 py-2.5 text-xs font-extrabold text-[#9e1219] hover:text-white transition cursor-pointer"
                        >
                          <span>Specify Requirement</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Dedicated Zee Computer Solutions Direct Hotline & WhatsApp Contact Section (Crimson Obsidian) */}
          <section
            id="zee-contact"
            className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 pb-14 sm:pb-16"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#E11D2E]/40 bg-gradient-to-br from-[#090a0d] via-[#1c0b0f] to-[#360c14] text-white p-6 sm:p-9 lg:p-11 shadow-2xl">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3.5px] bg-gradient-to-r from-[#FF2A3C] via-[#D91A1A] to-[#8F1D1E]"
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Cardless Cutout Brand & Direct Hotlines */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="relative inline-block max-w-[240px]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-4 rounded-full blur-xl"
                      style={{
                        background:
                          "radial-gradient(ellipse at center, rgba(225,29,46,0.32) 0%, transparent 72%)",
                      }}
                    />
                    <img
                      src={ZEE_LOGO_URL}
                      alt="Zee Computer Solutions"
                      className="relative z-10 w-full h-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]"
                    />
                  </div>

                  <div>
                    <span className="font-mono text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#ff7a85]">
                      Direct Hotline &amp; WhatsApp Desk
                    </span>
                    <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                      Tell Zee Computer Solutions What You Need
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-rose-100/80 leading-relaxed">
                      Pick what you are looking for on the right and connect directly with our
                      Negombo IT &amp; computer specialists on WhatsApp or Hotline — fast stock
                      checks, honest advice, and competitive pricing.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        serviceWaNum,
                        "Hello Zee Computer Solutions (Hands Holding)! I would like assistance with computers / laptops."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-black/35 hover:bg-emerald-500/15 backdrop-blur-md p-4 transition"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#25D366] text-white shrink-0">
                          <MessageCircle className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                            Hotline WhatsApp
                          </div>
                          <div className="font-mono text-base font-extrabold text-white">
                            072 204 2204
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-emerald-300 shrink-0" />
                    </a>

                    <a
                      href={`tel:${siteContent.secondaryPhone.replace(/\s+/g, "")}`}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#D91A1A]/50 bg-black/35 hover:bg-[#D91A1A]/20 backdrop-blur-md p-4 transition"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D91A1A] text-white shrink-0">
                          <Phone className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-rose-200">
                            Showroom Contact
                          </div>
                          <div className="font-mono text-base font-extrabold text-white">
                            {siteContent.secondaryPhone}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-rose-300 shrink-0" />
                    </a>
                  </div>
                </div>

                {/* Right Direct WhatsApp Requirement Composer */}
                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleZeeWhatsAppSend}
                    className="rounded-3xl bg-[#f8fafc] p-5 sm:p-7 text-[#0d1017] shadow-2xl space-y-5"
                  >
                    <div>
                      <label className="text-xs font-mono font-extrabold uppercase tracking-wider text-[#B41C1C]">
                        1. What Do You Need? *
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {ZEE_NEED_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setZeeNeed(opt)}
                            className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer ${
                              zeeNeed === opt
                                ? "bg-gradient-to-r from-[#E11D2E] to-[#8F1D1E] text-white border-transparent shadow-sm"
                                : "bg-white text-slate-700 border-slate-200 hover:border-[#D91A1A] hover:text-[#0d1017]"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700">Your Name</label>
                        <input
                          type="text"
                          value={zeeCustomerName}
                          onChange={(e) => setZeeCustomerName(e.target.value)}
                          placeholder="e.g. Nimal Perera"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0d1017] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700">
                          Preferred Brand / Model / Budget
                        </label>
                        <input
                          type="text"
                          value={zeeBudgetOrModel}
                          onChange={(e) => setZeeBudgetOrModel(e.target.value)}
                          placeholder="e.g. Core i5 16GB RAM / Rs. 150,000"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0d1017] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700">
                        Tell Us More About What You Need
                      </label>
                      <textarea
                        rows={3}
                        value={zeeNotes}
                        onChange={(e) => setZeeNotes(e.target.value)}
                        placeholder="Specify usage (campus, design, gaming, office), part needed, or laptop issue..."
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0d1017] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <button
                        type="submit"
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] via-[#D91A1A] to-[#8F1D1E] hover:brightness-110 px-6 py-4 text-sm font-extrabold text-white shadow-lg transition cursor-pointer"
                      >
                        <MessageCircle className="h-4.5 w-4.5" />
                        <span>Send Direct to Hotline WhatsApp (072 204 2204)</span>
                      </button>
                      <a
                        href="tel:0722042204"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-[#0d1017] hover:text-white px-5 py-4 text-sm font-extrabold text-[#0d1017] transition"
                      >
                        <Phone className="h-4 w-4 text-[#D91A1A]" />
                        <span>Call Hotline</span>
                      </a>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* === SHARED SERVICE BOOKING & QUOTATION DESK (AC & ELEVATORS ONLY) === */}
      {serviceMode !== "computers" && (
      <section id="quote" className="mx-auto max-w-[1800px] lg:px-8 px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div>
              <span
                className={`text-xs font-mono font-bold uppercase tracking-[0.16em] ${
                  serviceMode === "ac" ? "text-sky-700" : "text-[#15803d]"
                }`}
              >
                Negombo Service &amp; Maintenance Desk
              </span>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#0b0d12]">
                {serviceMode === "ac"
                  ? "Book an AC Technician or Repair Visit"
                  : "Request an Elevator & Lift Quotation"}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Submit your details below. Your request creates a tracked ticket (
                <span className="font-mono font-bold text-[#0b0d12]">SRV-2027-XXX</span>) in our Admin
                Dashboard and lets you fast-track straight to our dedicated{" "}
                <strong className="text-[#0b0d12]">Service WhatsApp (072 204 2204)</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="techno-card rounded-2xl p-4 flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-700 shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0b0d12]">Hotline WhatsApp</div>
                  <div className="font-mono text-sm font-extrabold text-sky-700 mt-0.5">
                    072 204 2204
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Contact: {siteContent.secondaryPhone}
                  </div>
                </div>
              </div>

              <div className="techno-card rounded-2xl p-4 flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 border ${
                    serviceMode === "ac"
                      ? "bg-sky-50 border-sky-200 text-sky-700"
                      : "bg-amber-50 border-amber-200 text-[#92400e]"
                  }`}
                >
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0b0d12]">Negombo Showroom Dispatch</div>
                  <div className="text-xs text-slate-600 mt-0.5">{siteContent.address}</div>
                </div>
              </div>

              <div className="techno-card rounded-2xl p-4 flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0b0d12]">Rapid Response Crew</div>
                  <div className="text-xs text-slate-600 mt-0.5">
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
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 font-mono text-xs font-bold text-emerald-700">
                    TICKET {submitted.ticketNumber}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-[#0b0d12]">
                    Service Request Logged!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Thank you, <strong className="text-[#0b0d12]">{submitted.contactPerson}</strong>. Our
                    Negombo service team has received your{" "}
                    <strong className="text-[#0b0d12]">{submitted.serviceType.replace(/_/g, " ")}</strong>{" "}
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
                      className="rounded-xl bg-[#0b0d12] hover:bg-[#D91A1A] px-5 py-3 text-sm font-extrabold text-white transition cursor-pointer"
                    >
                      New Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-700">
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
                              ? serviceMode === "ac"
                                ? "bg-gradient-to-r from-sky-600 to-cyan-600 text-white border-transparent shadow-sm"
                                : "bg-gradient-to-r from-[#15803d] to-[#92400e] text-white border-transparent shadow-sm"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400 hover:text-[#0b0d12]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700">Service Category *</label>
                      <select
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value as ServiceType)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#0b0d12] focus:border-[#D91A1A] focus:outline-none"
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
                      <label className="text-xs font-bold text-slate-700">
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
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700">
                        Name / Business Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Mr. Silva / Lagoon Hotel"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Contact Person *</label>
                      <input
                        required
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="Full Name"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700">
                        Phone / WhatsApp *
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="077 123 4567"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Email (Optional)</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700">
                      Site Address / Town (Sri Lanka) *
                    </label>
                    <input
                      required
                      type="text"
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      placeholder="e.g. Negombo / Kochchikade / Ja-Ela / Colombo"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700">
                      Issue / Service Details *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Describe AC issue, preferred date, or lift project requirements..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-[#0b0d12] placeholder:text-slate-400 focus:bg-white focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-extrabold shadow-lg transition cursor-pointer ${
                      serviceMode === "ac"
                        ? "bg-gradient-to-r from-sky-600 to-cyan-600 hover:brightness-110 text-white"
                        : "bg-gradient-to-r from-[#15803d] via-[#166534] to-[#92400e] hover:brightness-110 text-white"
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
      )}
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
