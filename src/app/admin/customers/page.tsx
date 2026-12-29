"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  UserCheck,
  UserPlus,
  Phone,
  MapPin,
  FileText,
  Download,
  Edit3,
  Trash2,
  X,
  Plus,
  Users,
  ShoppingBag,
  MessageCircle,
  Loader2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { Customer, Invoice, Order } from "@/lib/types";
import {
  SRI_LANKA_DISTRICTS,
  buildWhatsAppUrl,
  formatLKR,
  formatShortDate,
} from "@/lib/utils";

export default function AdminCustomersPage() {
  const confirm = useConfirm();
  const {
    customers,
    saveCustomer,
    updateCustomer,
    deleteCustomer,
    lookupCustomerByPhone,
  } = useStore();

  // Quick Existing Customer Checker state
  const [checkPhone, setCheckPhone] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{
    checked: boolean;
    exists: boolean;
    customer: Customer | null;
    orders: Order[];
    invoices: Invoice[];
  } | null>(null);

  // Directory search
  const [search, setSearch] = useState("");

  // Add / Edit Customer Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    district: "Negombo / Gampaha",
    notes: "",
  });

  // Customer History Drawer
  const [drawerData, setDrawerData] = useState<{
    customer: Customer;
    orders: Order[];
    invoices: Invoice[];
  } | null>(null);
  const [loadingDrawer, setLoadingDrawer] = useState(false);

  const handleQuickLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkPhone.trim()) return;
    setChecking(true);
    const res = await lookupCustomerByPhone(checkPhone.trim());
    setChecking(false);
    setCheckResult({
      checked: true,
      exists: res.exists,
      customer: res.customer,
      orders: res.orders || [],
      invoices: res.invoices || [],
    });
  };

  const openHistoryDrawer = async (c: Customer) => {
    setLoadingDrawer(true);
    setDrawerData({ customer: c, orders: [], invoices: [] });
    try {
      const res = await fetch(`/api/admin/customers/${c.id}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setDrawerData({
          customer: data.customer || c,
          orders: data.orders || [],
          invoices: data.invoices || [],
        });
      }
    } finally {
      setLoadingDrawer(false);
    }
  };

  const openAddModal = (prefillPhone = "") => {
    setEditingCustomer(null);
    setForm({
      name: "",
      phone: prefillPhone,
      email: "",
      address: "",
      city: "Negombo",
      district: "Negombo / Gampaha",
      notes: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email || "",
      address: c.address,
      city: c.city,
      district: c.district,
      notes: c.notes || "",
    });
    setModalOpen(true);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const saved = editingCustomer
      ? await updateCustomer(editingCustomer.id, form)
      : await saveCustomer(form);
    if (saved) {
      setModalOpen(false);
      if (drawerData && drawerData.customer.id === saved.id) {
        setDrawerData({ ...drawerData, customer: saved });
      }
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const digits = q.replace(/[^\d]/g, "");
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (digits && c.normalizedPhone.includes(digits)) ||
        (c.email || "").toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const totalLifetimeSpend = useMemo(
    () => customers.reduce((s, c) => s + c.totalSpentLKR, 0),
    [customers]
  );
  const repeatCount = useMemo(
    () => customers.filter((c) => c.totalOrders > 1).length,
    [customers]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Customer Directory &amp; Existing Customer Check
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            All online, WhatsApp, and showroom customer profiles are stored safely by mobile number.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openAddModal()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-4 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Instant Existing vs New Customer Lookup Bar */}
      <div className="rounded-2xl border-2 border-[#1a1a1a]/15 bg-white p-5 shadow-xs space-y-3.5">
        <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#1a1a1a]">
          <Phone className="h-4 w-4 text-[#d4181f]" />
          <span>Instant Mobile Number Check (Existing vs New Customer)</span>
        </div>
        <form onSubmit={handleQuickLookup} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="tel"
            value={checkPhone}
            onChange={(e) => setCheckPhone(e.target.value)}
            placeholder="Enter customer mobile number (e.g. 077 458 9120 or +94774589120)..."
            className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-sm focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={checking}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] px-6 py-2.5 text-xs font-bold text-white cursor-pointer shrink-0"
          >
            {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>Check Customer</span>
          </button>
        </form>

        {checkResult?.checked && (
          <div
            className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              checkResult.exists && checkResult.customer
                ? "border-emerald-300 bg-emerald-50/70"
                : "border-sky-300 bg-sky-50/70"
            }`}
          >
            {checkResult.exists && checkResult.customer ? (
              <>
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      <UserCheck className="h-3 w-3" />
                      EXISTING CUSTOMER
                    </span>
                    <strong className="text-sm text-[#1a1a1a]">{checkResult.customer.name}</strong>
                    <span className="font-mono text-slate-600">{checkResult.customer.phone}</span>
                  </div>
                  <div className="text-slate-700">
                    <strong>{checkResult.customer.totalOrders}</strong> orders • Lifetime Total:{" "}
                    <strong className="font-mono text-emerald-900">
                      {formatLKR(checkResult.customer.totalSpentLKR)}
                    </strong>{" "}
                    • {checkResult.customer.address || checkResult.customer.district}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openHistoryDrawer(checkResult.customer!)}
                    className="rounded-lg bg-[#1a1a1a] px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    View Order History
                  </button>
                  <Link
                    href={`/admin/invoices?new=1&name=${encodeURIComponent(
                      checkResult.customer.name
                    )}&phone=${encodeURIComponent(
                      checkResult.customer.phone
                    )}&address=${encodeURIComponent(
                      checkResult.customer.address
                    )}&district=${encodeURIComponent(checkResult.customer.district)}`}
                    className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 py-2 text-xs font-bold text-white"
                  >
                    + New Invoice
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-0.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      <UserPlus className="h-3 w-3" />
                      NEW CUSTOMER
                    </span>
                    <span className="font-mono font-bold text-[#1a1a1a]">{checkPhone}</span>
                  </div>
                  <p className="text-slate-600">
                    No prior profile found for this mobile number. Save their details or start a new
                    invoice directly.
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openAddModal(checkPhone)}
                    className="rounded-lg bg-[#1a1a1a] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Save Customer Profile
                  </button>
                  <Link
                    href={`/admin/invoices?new=1&phone=${encodeURIComponent(checkPhone)}`}
                    className="rounded-lg bg-[#d4181f] px-3.5 py-2 text-xs font-bold text-white"
                  >
                    + New Invoice
                  </Link>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase text-[#616161]">Saved Customers</div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-[#1a1a1a]">
              {customers.length}
            </div>
          </div>
          <Users className="h-7 w-7 text-slate-300" />
        </div>
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase text-[#616161]">Repeat Customers</div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700">
              {repeatCount}
            </div>
          </div>
          <UserCheck className="h-7 w-7 text-emerald-200" />
        </div>
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase text-[#616161]">
              Combined Customer Spend
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-[#1a1a1a]">
              {formatLKR(totalLifetimeSpend)}
            </div>
          </div>
          <ShoppingBag className="h-7 w-7 text-red-200" />
        </div>
      </div>

      {/* Directory Table */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-[#ebebeb] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-bold text-[#1a1a1a]">
            All Saved Customer Profiles ({filtered.length})
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter name, phone, city, district..."
              className="w-full rounded-lg border border-[#d4d4d4] bg-[#fafafa] py-1.5 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Mobile Number</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Total Spent</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f2f4] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No customers match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => openHistoryDrawer(c)}
                    className="cursor-pointer hover:bg-[#fafafa] transition"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#1a1a1a]">{c.name}</span>
                        {c.totalOrders > 1 && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-emerald-800">
                            Repeat
                          </span>
                        )}
                      </div>
                      {c.email && <div className="text-[11px] text-slate-500">{c.email}</div>}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#1a1a1a] whitespace-nowrap">
                      {c.phone}
                    </td>
                    <td className="py-3.5 px-4 text-[#4a4a4a]">
                      <div className="truncate max-w-[210px]">{c.address || "-"}</div>
                      <div className="text-[10px] text-slate-400">{c.district}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#1a1a1a]">
                      {c.totalOrders}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 whitespace-nowrap">
                      {formatLKR(c.totalSpentLKR)}
                    </td>
                    <td className="py-3.5 px-4 text-[#616161] whitespace-nowrap">
                      {c.lastOrderAt ? formatShortDate(c.lastOrderAt) : formatShortDate(c.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openHistoryDrawer(c);
                          }}
                          className="rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-[#1a1a1a] cursor-pointer"
                        >
                          History
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(c);
                          }}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Edit customer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            const res = await confirm({
                              title: `Remove Customer "${c.name}"?`,
                              description: `Are you sure you want to delete ${c.name} (${c.phone}) from the Customer CRM? Existing invoices will remain intact.`,
                              confirmLabel: "Remove Customer",
                              variant: "danger",
                            });
                            if (res.confirmed) deleteCustomer(c.id);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          title="Delete customer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer History Slide-Over Drawer */}
      {drawerData && (
        <div
          className="fixed inset-0 z-[105] flex justify-end bg-black/50 backdrop-blur-[1px]"
          onClick={() => setDrawerData(null)}
        >
          <div
            className="animate-slide-right h-full w-full max-w-xl overflow-y-auto bg-[#f1f2f4] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#dcdcdc] bg-white px-5 py-4">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#1a1a1a]">
                  {drawerData.customer.name}
                </h2>
                <p className="font-mono text-xs text-[#616161]">{drawerData.customer.phone}</p>
              </div>
              <button
                onClick={() => setDrawerData(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1a1a1a]">Profile Summary</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(drawerData.customer)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                    >
                      Edit Info
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        drawerData.customer.normalizedPhone.startsWith("0")
                          ? `94${drawerData.customer.normalizedPhone.slice(1)}`
                          : drawerData.customer.normalizedPhone,
                        `Hello ${drawerData.customer.name}! This is Hands Holding Negombo.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a] px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      <MessageCircle className="h-3 w-3" /> WhatsApp
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-1.5 text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-[#d4181f] shrink-0 mt-0.5" />
                  <span>
                    {drawerData.customer.address || "No street address"} •{" "}
                    {drawerData.customer.district}
                  </span>
                </div>
                {drawerData.customer.notes && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-amber-950">
                    <strong>Staff Notes:</strong> {drawerData.customer.notes}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Total Orders</div>
                    <div className="font-mono text-lg font-extrabold text-[#1a1a1a]">
                      {drawerData.customer.totalOrders}
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-emerald-700">
                      Lifetime Value
                    </div>
                    <div className="font-mono text-lg font-extrabold text-emerald-900">
                      {formatLKR(drawerData.customer.totalSpentLKR)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer Invoices */}
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1a1a1a] flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[#d4181f]" />
                    Invoices ({drawerData.invoices.length})
                  </span>
                  <Link
                    href={`/admin/invoices?new=1&name=${encodeURIComponent(
                      drawerData.customer.name
                    )}&phone=${encodeURIComponent(
                      drawerData.customer.phone
                    )}&address=${encodeURIComponent(
                      drawerData.customer.address
                    )}&district=${encodeURIComponent(drawerData.customer.district)}`}
                    className="rounded-lg bg-[#d4181f] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    + New Invoice
                  </Link>
                </div>

                {loadingDrawer ? (
                  <div className="py-6 text-center text-xs text-slate-500">
                    Loading customer history...
                  </div>
                ) : drawerData.invoices.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-400">
                    No invoices linked yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {drawerData.invoices.map((inv) => (
                      <div key={inv.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-mono font-bold text-[#1a1a1a]">
                            {inv.invoiceNumber}{" "}
                            <span
                              className={`ml-1 rounded px-1.5 py-0.5 text-[9px] uppercase ${
                                inv.paymentStatus === "paid"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {inv.paymentStatus}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {inv.items.length} item(s) • {formatShortDate(inv.createdAt)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold">{formatLKR(inv.totalLKR)}</span>
                          <Link
                            href={`/admin/invoices?edit=${inv.id}`}
                            className="rounded border border-slate-300 px-2 py-1 text-[10px] font-bold"
                          >
                            Edit
                          </Link>
                          <a
                            href={`/api/invoices/${inv.id}/pdf?download=1`}
                            className="rounded bg-[#1a1a1a] p-1.5 text-white"
                            title="Download PDF"
                          >
                            <Download className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-fade-scale w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="font-display text-base font-extrabold text-[#1a1a1a]">
                {editingCustomer ? "Edit Customer Profile" : "Save New Customer Profile"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCustomer} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#303030]">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#303030]">Mobile Number *</label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="077 123 4567"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#303030]">Email (Optional)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#303030]">District</label>
                  <select
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  >
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-[#303030]">Street Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#303030]">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-[#303030]">
                  Private Staff Notes (Wholesale tier, preferences, etc.)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#d4181f] hover:bg-[#b51218] px-5 py-2 font-bold text-white cursor-pointer"
                >
                  Save Customer Safely
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
