"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  MessageCircle,
  MapPin,
  Globe2,
  X,
  Wrench,
  Phone,
  Mail,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { InquiryStatus, ServiceInquiry } from "@/lib/types";
import { buildWhatsAppUrl, formatShortDate } from "@/lib/utils";

export default function AdminInquiriesPage() {
  const { inquiries, updateInquiry } = useStore();
  const [statusFilter, setStatusFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected: ServiceInquiry | null = useMemo(
    () => inquiries.find((i) => i.id === selectedId) || null,
    [inquiries, selectedId]
  );

  const [team, setTeam] = useState("");
  const [notes, setNotes] = useState("");

  const openLead = (inq: ServiceInquiry) => {
    setSelectedId(inq.id);
    setTeam(inq.assignedTeam || "Negombo Engineering Desk");
    setNotes(inq.adminNotes || "");
    if (!inq.isReadByAdmin) {
      updateInquiry(inq.id, { isReadByAdmin: true });
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((i) => {
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      if (regionFilter !== "all" && i.region !== regionFilter) return false;
      if (
        q &&
        !(
          i.ticketNumber.toLowerCase().includes(q) ||
          i.companyName.toLowerCase().includes(q) ||
          i.contactPerson.toLowerCase().includes(q) ||
          i.serviceType.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [inquiries, statusFilter, regionFilter, search]);

  const badgeColor = (s: InquiryStatus) => {
    const m: Record<InquiryStatus, string> = {
      new: "bg-red-100 text-red-900",
      site_visit: "bg-amber-100 text-amber-900",
      quoted: "bg-blue-100 text-blue-900",
      approved: "bg-indigo-100 text-indigo-900",
      completed: "bg-emerald-100 text-emerald-900",
    };
    return m[s];
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
          B2B Engineering &amp; AC Service Leads
        </h1>
        <p className="text-xs sm:text-sm text-[#616161]">
          All elevator, escalator, car parking, AC repair, and contact form inquiries arrive here
          automatically.
        </p>
      </div>

      <div className="rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-[#ebebeb] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {["all", "new", "site_visit", "quoted", "approved", "completed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#1a1a1a] text-white"
                    : "text-[#4a4a4a] hover:bg-[#f1f2f4]"
                }`}
              >
                {st.replace("_", " ")}
              </button>
            ))}

            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="rounded-lg border border-[#d4d4d4] bg-[#fafafa] px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="all">All Regions</option>
              <option value="Sri Lanka">Sri Lanka</option>
              <option value="Maldives">Maldives</option>
              <option value="U.A.E">U.A.E</option>
            </select>
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket, company, service..."
              className="w-full rounded-lg border border-[#d4d4d4] bg-[#fafafa] py-1.5 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                <th className="py-3 px-4">Ticket</th>
                <th className="py-3 px-4">Company / Client</th>
                <th className="py-3 px-4">Service &amp; Type</th>
                <th className="py-3 px-4">Region / Site</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Received</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f2f4] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No matching inquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((inq) => (
                  <tr
                    key={inq.id}
                    onClick={() => openLead(inq)}
                    className={`cursor-pointer hover:bg-[#fafafa] ${
                      !inq.isReadByAdmin ? "bg-red-50/35" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-[#1a1a1a] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {!inq.isReadByAdmin && (
                          <span className="h-2 w-2 rounded-full bg-[#d4181f]" />
                        )}
                        {inq.ticketNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#1a1a1a]">{inq.companyName}</div>
                      <div className="text-[11px] text-[#616161]">
                        {inq.contactPerson} • {inq.phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#303030]">
                        {inq.serviceType.replace(/_/g, " ")}
                      </div>
                      <div className="text-[11px] text-[#616161]">
                        {inq.requestType.replace(/_/g, " ")}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1a1a1a]">
                        <Globe2 className="h-3 w-3 text-[#d4181f]" />
                        {inq.region}
                      </span>
                      <div className="text-[11px] text-[#616161]">{inq.projectLocation}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${badgeColor(
                          inq.status
                        )}`}
                      >
                        {inq.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#616161] whitespace-nowrap">
                      {formatShortDate(inq.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openLead(inq);
                        }}
                        className="rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-100 px-3 py-1 text-xs font-bold cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Inspector Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/50"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="animate-slide-right h-full w-full max-w-lg overflow-y-auto bg-[#f1f2f4] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-[#dcdcdc] bg-white px-5 py-4">
              <div>
                <div className="font-mono text-base font-extrabold text-[#1a1a1a]">
                  {selected.ticketNumber}
                </div>
                <div className="text-xs text-[#616161]">
                  {selected.serviceType.replace(/_/g, " ")} • {selected.region}
                </div>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-2.5 text-xs">
                <div className="font-bold text-sm text-[#1a1a1a]">{selected.companyName}</div>
                <div className="text-[#4a4a4a] font-semibold">{selected.contactPerson}</div>
                <div className="flex flex-wrap gap-3 text-[#616161]">
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Phone className="h-3.5 w-3.5 text-emerald-600" /> {selected.phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {selected.email}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#303030]">
                  <MapPin className="h-3.5 w-3.5 text-[#d4181f]" />
                  <span>
                    {selected.projectLocation} ({selected.region})
                  </span>
                </div>
                {selected.floorsOrCapacity && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 font-semibold text-[#1a1a1a]">
                    Scale / Specs: {selected.floorsOrCapacity}
                  </div>
                )}
                <div className="rounded-lg bg-[#fafafa] border border-[#ebebeb] p-3 text-[#303030] leading-relaxed">
                  {selected.details}
                </div>
              </div>

              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm text-[#1a1a1a]">
                  <Wrench className="h-4 w-4 text-[#d4181f]" />
                  <span>Workflow &amp; Technician Assignment</span>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#616161]">Stage</label>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      updateInquiry(selected.id, {
                        status: e.target.value as InquiryStatus,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                  >
                    <option value="new">New Inquiry</option>
                    <option value="site_visit">Site Visit Scheduled</option>
                    <option value="quoted">Quotation Dispatched</option>
                    <option value="approved">Approved / Active Project</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-[#616161]">
                    Assigned Team / Engineer
                  </label>
                  <input
                    type="text"
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-[#616161]">
                    Internal Notes / BOQ Status
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Record site measurements, quote amount, follow-up date..."
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateInquiry(selected.id, {
                        assignedTeam: team,
                        adminNotes: notes,
                      })
                    }
                    className="rounded-lg bg-[#1a1a1a] hover:bg-[#303030] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Save Notes
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      selected.phone.replace(/[^\d]/g, "").length >= 9
                        ? selected.phone.startsWith("0")
                          ? `94${selected.phone.slice(1)}`
                          : selected.phone
                        : "94722042204",
                      `Hello ${selected.contactPerson},\nThis is *Hands Holding Engineering Desk* following up on Ticket *${selected.ticketNumber}* (${selected.serviceType.replace(
                        /_/g,
                        " "
                      )} — ${selected.projectLocation}). We would like to coordinate your site inspection / quotation.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Follow-Up on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
