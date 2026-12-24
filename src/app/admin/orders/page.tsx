"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Truck,
  MessageCircle,
  CheckCheck,
  X,
  Store,
  MapPin,
  Phone,
  Calendar,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Order, OrderStatus, PaymentStatus } from "@/lib/types";
import { buildWhatsAppUrl, formatLKR, formatShortDate } from "@/lib/utils";

const STATUS_TABS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
  { key: "whatsapp", label: "WhatsApp Orders" },
  { key: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const {
    orders,
    updateOrderStatus,
    updateOrderPaymentStatus,
    updateOrderDelivery,
    markOrderRead,
    markAllOrdersRead,
  } = useStore();

  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder: Order | null = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const [courier, setCourier] = useState("");
  const [tracking, setTracking] = useState("");
  const [delDate, setDelDate] = useState("");
  const [delNotes, setDelNotes] = useState("");

  const openInspector = (ord: Order) => {
    setSelectedOrderId(ord.id);
    setCourier(ord.courier || "Hands Holding Fleet");
    setTracking(ord.trackingNumber || "");
    setDelDate(ord.deliveryDate || "");
    setDelNotes(ord.deliveryNotes || "");
    if (!ord.isReadByAdmin) markOrderRead(ord.id);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab === "whatsapp") {
        if (o.source !== "whatsapp") return false;
      } else if (tab !== "all" && o.orderStatus !== tab) {
        return false;
      }
      if (
        q &&
        !(
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.toLowerCase().includes(q) ||
          o.district.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [orders, tab, search]);

  const handleSaveDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    updateOrderDelivery(selectedOrder.id, {
      courier,
      trackingNumber: tracking.trim() || undefined,
      deliveryDate: delDate || undefined,
      deliveryNotes: delNotes.trim() || undefined,
    });
  };

  const statusBadge = (status: OrderStatus) => {
    const map: Record<OrderStatus, string> = {
      pending: "bg-amber-100 text-amber-900",
      confirmed: "bg-blue-100 text-blue-900",
      packed: "bg-indigo-100 text-indigo-900",
      out_for_delivery: "bg-sky-100 text-sky-900",
      delivered: "bg-emerald-100 text-emerald-900",
      cancelled: "bg-red-100 text-red-900",
    };
    return map[status];
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Orders &amp; Delivery Dispatch
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            All storefront checkouts, express orders, and WhatsApp product requests appear here
            automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllOrdersRead}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a] cursor-pointer self-start"
        >
          <CheckCheck className="h-4 w-4 text-emerald-600" />
          <span>Mark All Read</span>
        </button>
      </div>

      {/* Main Shopify Table Card */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
        {/* Tabs + Search */}
        <div className="border-b border-[#ebebeb] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1">
            {STATUS_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  tab === t.key
                    ? "bg-[#1a1a1a] text-white"
                    : "text-[#4a4a4a] hover:bg-[#f1f2f4]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, customer, phone..."
              className="w-full rounded-lg border border-[#d4d4d4] bg-[#fafafa] py-1.5 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Fulfillment</th>
                <th className="py-3 px-4">Delivery / Courier</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f2f4] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => openInspector(ord)}
                    className={`cursor-pointer transition hover:bg-[#f8f9fb] ${
                      !ord.isReadByAdmin ? "bg-red-50/30" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-[#1a1a1a] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {!ord.isReadByAdmin && (
                          <span className="h-2 w-2 rounded-full bg-[#d4181f]" />
                        )}
                        {ord.orderNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#616161] whitespace-nowrap">
                      {formatShortDate(ord.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#1a1a1a]">{ord.customerName}</div>
                      <div className="font-mono text-[11px] text-[#616161]">{ord.phone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          ord.source === "whatsapp"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : ord.source === "express"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {ord.source}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#1a1a1a] whitespace-nowrap">
                      {formatLKR(ord.totalLKR)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          ord.paymentStatus === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : ord.paymentStatus === "slip_uploaded"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {ord.paymentMethod} • {ord.paymentStatus.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusBadge(
                          ord.orderStatus
                        )}`}
                      >
                        {ord.orderStatus.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#4a4a4a] whitespace-nowrap">
                      {ord.deliveryMethod === "pickup" ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <Store className="h-3.5 w-3.5" /> Store Pickup
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Truck className="h-3.5 w-3.5 text-slate-400" />
                          {ord.courier || "Assign Courier"} ({ord.district.split(" / ")[0]})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openInspector(ord);
                        }}
                        className="rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#1a1a1a] cursor-pointer"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order & Delivery Dispatch Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/50 backdrop-blur-[1px]"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="animate-slide-right h-full w-full max-w-xl overflow-y-auto bg-[#f1f2f4] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#dcdcdc] bg-white px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-mono text-base font-extrabold text-[#1a1a1a]">
                    {selectedOrder.orderNumber}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusBadge(
                      selectedOrder.orderStatus
                    )}`}
                  >
                    {selectedOrder.orderStatus.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="text-xs text-[#616161] mt-0.5">
                  Placed {formatShortDate(selectedOrder.createdAt)} via {selectedOrder.source}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrderId(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Customer Card */}
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-2 text-xs">
                <div className="font-bold text-[#1a1a1a] text-sm">Customer &amp; Destination</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#4a4a4a]">
                  <div className="font-semibold text-[#1a1a1a]">{selectedOrder.customerName}</div>
                  <div className="flex items-center gap-1.5 font-mono">
                    <Phone className="h-3.5 w-3.5 text-emerald-600" />
                    {selectedOrder.phone}
                  </div>
                  <div className="sm:col-span-2 flex items-start gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#d4181f] shrink-0 mt-0.5" />
                    <span>
                      {selectedOrder.address}, {selectedOrder.city} ({selectedOrder.district})
                    </span>
                  </div>
                </div>
              </div>

              {/* Fulfillment & Payment Status Controls */}
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                <div className="font-bold text-[#1a1a1a] text-sm">Order &amp; Payment Status</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#616161]">
                      Fulfillment Stage
                    </label>
                    <select
                      value={selectedOrder.orderStatus}
                      onChange={(e) =>
                        updateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)
                      }
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option value="pending">Pending Review</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="packed">Packed &amp; Ready</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Delivered / Picked Up</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#616161]">
                      Payment Status ({selectedOrder.paymentMethod})
                    </label>
                    <select
                      value={selectedOrder.paymentStatus}
                      onChange={(e) =>
                        updateOrderPaymentStatus(
                          selectedOrder.id,
                          e.target.value as PaymentStatus
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option value="pending">Pending</option>
                      <option value="slip_uploaded">Bank Slip Uploaded</option>
                      <option value="paid">Paid &amp; Verified</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Delivery Arrangement Form */}
              <form
                onSubmit={handleSaveDelivery}
                className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3"
              >
                <div className="flex items-center gap-2 font-bold text-[#1a1a1a] text-sm">
                  <Truck className="h-4 w-4 text-[#d4181f]" />
                  <span>Arrange Delivery &amp; Courier Dispatch</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#616161]">
                      Courier / Fleet
                    </label>
                    <select
                      value={courier}
                      onChange={(e) => setCourier(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-semibold"
                    >
                      <option value="Hands Holding Fleet">Hands Holding Negombo Van</option>
                      <option value="PromptXpress">PromptXpress Courier</option>
                      <option value="Domex Courier">Domex Island-Wide</option>
                      <option value="Pronto Lanka">Pronto Lanka</option>
                      <option value="Store Pickup">Negombo Showroom Pickup</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#616161]">
                      Tracking / Waybill #
                    </label>
                    <input
                      type="text"
                      value={tracking}
                      onChange={(e) => setTracking(e.target.value)}
                      placeholder="e.g. HH-NGM-9041"
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#616161] flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Scheduled Date
                    </label>
                    <input
                      type="date"
                      value={delDate}
                      onChange={(e) => setDelDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#616161]">
                      Dispatch Notes
                    </label>
                    <input
                      type="text"
                      value={delNotes}
                      onChange={(e) => setDelNotes(e.target.value)}
                      placeholder="Driver instructions..."
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1a1a1a] hover:bg-[#303030] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Save Delivery Details
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      selectedOrder.phone.replace(/[^\d]/g, "").length >= 9
                        ? selectedOrder.phone.startsWith("0")
                          ? `94${selectedOrder.phone.slice(1)}`
                          : selectedOrder.phone
                        : "94722042204",
                      `Hello ${selectedOrder.customerName}! 👋\nUpdate from *Hands Holding* regarding Order *${selectedOrder.orderNumber}*:\n\n📦 Status: *${selectedOrder.orderStatus
                        .replace(/_/g, " ")
                        .toUpperCase()}*\n🚚 Courier: ${courier}\n${
                        tracking ? `🔖 Tracking #: ${tracking}\n` : ""
                      }💰 Total: ${formatLKR(
                        selectedOrder.totalLKR
                      )}\n\nThank you for shopping with Hands Holding (Negombo)!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Send WhatsApp Update</span>
                  </a>
                </div>
              </form>

              {/* Line Items */}
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                <div className="font-bold text-[#1a1a1a] text-sm">
                  Items ({selectedOrder.items.length})
                </div>
                <div className="divide-y divide-[#f1f2f4]">
                  {selectedOrder.items.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3 py-2.5">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-11 w-11 rounded-lg border border-slate-200 object-contain p-1 bg-slate-50"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#1a1a1a] truncate">{item.name}</div>
                        <div className="font-mono text-[11px] text-[#616161]">
                          {item.sku} • {formatLKR(item.priceLKR)} × {item.quantity}
                        </div>
                      </div>
                      <div className="font-mono text-xs font-bold text-[#1a1a1a]">
                        {formatLKR(item.priceLKR * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#ebebeb] pt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-[#616161]">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatLKR(selectedOrder.subtotalLKR)}</span>
                  </div>
                  {selectedOrder.discountLKR > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount ({selectedOrder.promoCode})</span>
                      <span className="font-mono">-{formatLKR(selectedOrder.discountLKR)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#616161]">
                    <span>Delivery Fee</span>
                    <span className="font-mono">
                      {selectedOrder.deliveryFeeLKR === 0
                        ? "FREE"
                        : formatLKR(selectedOrder.deliveryFeeLKR)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-[#1a1a1a] pt-1.5 border-t border-[#f1f2f4]">
                    <span>Total</span>
                    <span className="font-mono">{formatLKR(selectedOrder.totalLKR)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
