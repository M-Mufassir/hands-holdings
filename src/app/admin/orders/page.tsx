"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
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
  FileText,
  Download,
  CheckCircle2,
  Receipt,
  UserCheck,
  ExternalLink,
  Edit3,
  RotateCcw,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { Order, OrderStatus, PaymentStatus } from "@/lib/types";
import {
  buildWhatsAppUrl,
  formatLKR,
  formatShortDate,
  getReceiptViewerUrl,
  isPdfReceiptUrl,
  normalizePhoneNumber,
} from "@/lib/utils";

const STATUS_TABS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "verify", label: "Verify Payment Slips" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
  { key: "whatsapp", label: "WhatsApp Orders" },
  { key: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const confirm = useConfirm();
  const {
    orders,
    customers,
    updateOrderStatus,
    updateOrderPaymentStatus,
    updateInvoice,
    updateOrderDelivery,
    markOrderRead,
    markAllOrdersRead,
  } = useStore();

  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  const selectedOrder: Order | null = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const customerByPhone = useMemo(() => {
    const map = new Map<string, (typeof customers)[number]>();
    for (const c of customers) {
      map.set(c.normalizedPhone, c);
    }
    return map;
  }, [customers]);

  const [courier, setCourier] = useState("");
  const [tracking, setTracking] = useState("");
  const [delDate, setDelDate] = useState("");
  const [delNotes, setDelNotes] = useState("");

  const openInspector = (ord: Order) => {
    setSelectedOrderId(ord.id);
    setCourier(ord.courier || "Hands Holding Negombo Fleet");
    setTracking(ord.trackingNumber || "");
    setDelDate(ord.deliveryDate || "");
    setDelNotes(ord.deliveryNotes || "");
    if (!ord.isReadByAdmin) markOrderRead(ord.id);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab === "verify") {
        if (o.paymentStatus !== "slip_uploaded") return false;
      } else if (tab === "whatsapp") {
        if (o.source !== "whatsapp") return false;
      } else if (tab !== "all" && o.orderStatus !== tab) {
        return false;
      }
      if (
        q &&
        !(
          o.orderNumber.toLowerCase().includes(q) ||
          (o.invoiceNumber || "").toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.toLowerCase().includes(q) ||
          o.district.toLowerCase().includes(q) ||
          o.items.some((i) => (i.itemCode || "").toLowerCase().includes(q))
        )
      ) {
        return false;
      }
      return true;
    });
  }, [orders, tab, search]);

  const handleConfirmedPaymentChange = async (order: Order, nextStatus: PaymentStatus) => {
    if (nextStatus === order.paymentStatus) return;

    if (nextStatus === "paid") {
      const ok = await confirm({
        title: `Verify & Mark ${order.orderNumber} as PAID?`,
        description: `Confirm payment of ${formatLKR(order.totalLKR)} from ${
          order.customerName
        } has been verified. The linked invoice will also be stamped PAID.`,
        confirmLabel: "Confirm & Mark PAID",
        variant: "success",
      });
      if (!ok.confirmed) return;
      updateOrderPaymentStatus(order.id, "paid");
      return;
    }

    if (order.paymentStatus === "paid") {
      const res = await confirm({
        title: `Revert ${order.orderNumber} to Unpaid?`,
        description:
          "Please provide a mandatory reason for reverting a PAID order back to unpaid/pending. This will be recorded on the linked invoice.",
        confirmLabel: "Confirm Mark Unpaid",
        variant: "warning",
        requireReason: true,
        reasonLabel: "Mandatory Reason *",
        reasonPlaceholder: "e.g. Transfer slip invalid / bank reversal / marked by mistake...",
      });
      if (!res.confirmed) return;
      if (order.invoiceId) {
        await updateInvoice(order.invoiceId, {
          paymentStatus: nextStatus,
          unpaidReason: res.reason,
        });
      } else {
        updateOrderPaymentStatus(order.id, nextStatus);
      }
      return;
    }

    updateOrderPaymentStatus(order.id, nextStatus);
  };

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

  const paymentBadge = (status: PaymentStatus) => {
    if (status === "paid") return "bg-emerald-100 text-emerald-800 border border-emerald-200";
    if (status === "slip_uploaded") return "bg-amber-100 text-amber-900 border border-amber-300";
    if (status === "partial") return "bg-blue-100 text-blue-800 border border-blue-200";
    return "bg-slate-100 text-slate-700 border border-slate-200";
  };

  const slipPendingCount = orders.filter((o) => o.paymentStatus === "slip_uploaded").length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Orders, Receipt Verification &amp; Delivery
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Verify uploaded bank/mobile transfer receipts, view Item Codes, manage Negombo &amp;
            island-wide deliveries, and generate PAID/PENDING PDF invoices.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          <Link
            href="/admin/invoices"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-3.5 py-2 text-xs font-bold text-white transition"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Open Billing Studio</span>
          </Link>
          <button
            type="button"
            onClick={markAllOrdersRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a] cursor-pointer"
          >
            <CheckCheck className="h-4 w-4 text-emerald-600" />
            <span>Mark All Read</span>
          </button>
        </div>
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
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  tab === t.key
                    ? "bg-[#1a1a1a] text-white"
                    : "text-[#4a4a4a] hover:bg-[#f1f2f4]"
                }`}
              >
                <span>{t.label}</span>
                {t.key === "verify" && slipPendingCount > 0 && (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.2 font-mono text-[10px] font-bold text-black">
                    {slipPendingCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order #, Item Code, phone, customer..."
              className="w-full rounded-lg border border-[#d4d4d4] bg-[#fafafa] py-1.5 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                <th className="py-3 px-4">Order / Invoice</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items (Codes)</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment &amp; Slip</th>
                <th className="py-3 px-4">Fulfillment</th>
                <th className="py-3 px-4">Delivery</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f2f4] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((ord) => {
                  const matchedCust = customerByPhone.get(normalizePhoneNumber(ord.phone));
                  const orderCount = ord.customerOrderCount || matchedCust?.totalOrders || 1;
                  const isReturning = orderCount > 1;
                  return (
                    <tr
                      key={ord.id}
                      onClick={() => openInspector(ord)}
                      className={`cursor-pointer transition hover:bg-[#f8f9fb] ${
                        !ord.isReadByAdmin ? "bg-red-50/30" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono font-bold text-[#1a1a1a] flex items-center gap-1.5">
                          {!ord.isReadByAdmin && (
                            <span className="h-2 w-2 rounded-full bg-[#d4181f]" />
                          )}
                          {ord.orderNumber}
                        </div>
                        <div className="text-[10px] text-[#616161] font-mono mt-0.5">
                          {ord.invoiceNumber || formatShortDate(ord.createdAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[#1a1a1a]">{ord.customerName}</span>
                          {isReturning ? (
                            <span
                              title={`Returning Customer (${orderCount} orders)`}
                              className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-emerald-800"
                            >
                              <UserCheck className="h-2.5 w-2.5" />
                              Existing ({orderCount})
                            </span>
                          ) : (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600">
                              New
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-[#616161]">{ord.phone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[190px]">
                          {ord.items.slice(0, 3).map((item, idx) => (
                            <span
                              key={`${item.productId}-${idx}`}
                              className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                              title={item.name}
                            >
                              #{item.itemCode || item.sku} ×{item.quantity}
                            </span>
                          ))}
                          {ord.items.length > 3 && (
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                              +{ord.items.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#1a1a1a] whitespace-nowrap">
                        <div>{formatLKR(ord.totalLKR)}</div>
                        <div className="text-[10px] font-normal text-slate-500">
                          Del: {formatLKR(ord.deliveryFeeLKR)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${paymentBadge(
                              ord.paymentStatus
                            )}`}
                          >
                            {ord.paymentMethod === "BANK_TRANSFER" ? "BANK" : ord.paymentMethod} •{" "}
                            {ord.paymentStatus === "slip_uploaded"
                              ? "VERIFY SLIP"
                              : ord.paymentStatus}
                          </span>
                          {ord.paymentReceiptUrl && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                              <Receipt className="h-3 w-3" /> Slip Attached
                            </span>
                          )}
                        </div>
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
                            {ord.district.split(" / ")[0]}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order, Payment Slip & Invoice Inspector Drawer */}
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
                  {selectedOrder.invoiceNumber && ` • Invoice ${selectedOrder.invoiceNumber}`}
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
              {/* Customer Card + Existing Customer Recognition */}
              {(() => {
                const matched = customerByPhone.get(normalizePhoneNumber(selectedOrder.phone));
                const count = selectedOrder.customerOrderCount || matched?.totalOrders || 1;
                return (
                  <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold text-[#1a1a1a] text-sm">
                        Customer &amp; Destination
                      </div>
                      {count > 1 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                          <UserCheck className="h-3 w-3" />
                          Existing Customer ({count} orders)
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                          First-Time Customer
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#4a4a4a]">
                      <div className="font-semibold text-[#1a1a1a]">
                        {selectedOrder.customerName}
                      </div>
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
                );
              })()}

              {/* Payment Receipt Verification Panel */}
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#1a1a1a] text-sm flex items-center gap-1.5">
                    <Receipt className="h-4 w-4 text-[#d4181f]" />
                    <span>Payment Verification &amp; Invoice</span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${paymentBadge(
                      selectedOrder.paymentStatus
                    )}`}
                  >
                    {selectedOrder.paymentStatus === "slip_uploaded"
                      ? "Pending Verification"
                      : selectedOrder.paymentStatus}
                  </span>
                </div>

                {/* Uploaded Receipt Thumbnail / Preview (ACL-Proof Signed Viewer) */}
                {selectedOrder.paymentReceiptUrl ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {isPdfReceiptUrl(selectedOrder.paymentReceiptUrl) ? (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-100 text-[#d4181f]">
                          <FileText className="h-6 w-6" />
                        </div>
                      ) : (
                        <img
                          src={getReceiptViewerUrl(selectedOrder.paymentReceiptUrl)}
                          alt="Customer payment slip"
                          onClick={() =>
                            setPreviewReceiptUrl(
                              getReceiptViewerUrl(selectedOrder.paymentReceiptUrl)
                            )
                          }
                          className="h-14 w-14 shrink-0 rounded-lg object-cover border border-amber-300 bg-white cursor-zoom-in"
                        />
                      )}
                      <div className="min-w-0 text-xs">
                        <div className="font-bold text-[#1a1a1a]">
                          Customer Transfer Slip Attached
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const viewerUrl = getReceiptViewerUrl(selectedOrder.paymentReceiptUrl);
                            if (isPdfReceiptUrl(selectedOrder.paymentReceiptUrl)) {
                              window.open(viewerUrl, "_blank", "noopener,noreferrer");
                            } else {
                              setPreviewReceiptUrl(viewerUrl);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#d4181f] hover:underline cursor-pointer mt-0.5"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>
                            {isPdfReceiptUrl(selectedOrder.paymentReceiptUrl)
                              ? "Open PDF Receipt"
                              : "Inspect Full Receipt"}
                          </span>
                        </button>
                      </div>
                    </div>

                    {selectedOrder.paymentStatus !== "paid" ? (
                      <button
                        type="button"
                        onClick={() => handleConfirmedPaymentChange(selectedOrder, "paid")}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-2 text-xs font-bold text-white shadow-xs cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verify &amp; Mark PAID</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConfirmedPaymentChange(selectedOrder, "pending")}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Mark Unpaid</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-600">
                    No receipt uploaded on website yet (customer may send slip via WhatsApp 072 202
                    2402 or pay cash on Negombo COD).
                  </div>
                )}

                {/* Status Selectors */}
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
                        handleConfirmedPaymentChange(
                          selectedOrder,
                          e.target.value as PaymentStatus
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option value="pending">Payment Pending</option>
                      <option value="slip_uploaded">Slip Uploaded (Verify)</option>
                      <option value="partial">Partially Paid</option>
                      <option value="paid">PAID &amp; Verified</option>
                    </select>
                  </div>
                </div>

                {/* Invoice PDF & Studio Actions */}
                {selectedOrder.invoiceId && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={`/api/invoices/${selectedOrder.invoiceId}/pdf?download=1`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4181f] hover:bg-[#b51218] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>
                        Download Invoice PDF (
                        {selectedOrder.paymentStatus === "paid" ? "PAID" : "PENDING"})
                      </span>
                    </a>
                    <Link
                      href={`/admin/invoices?edit=${selectedOrder.invoiceId}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white px-3.5 py-2 text-xs font-bold text-[#1a1a1a] transition"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit Products / Discount in Billing Studio</span>
                    </Link>
                  </div>
                )}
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
                      <option value="Hands Holding Negombo Fleet">Hands Holding Negombo Van</option>
                      <option value="PromptXpress Courier">PromptXpress Courier</option>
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
                        : "94722022402",
                      `Hello ${selectedOrder.customerName}! 👋\nUpdate from *Hands Holding* regarding Order *${
                        selectedOrder.orderNumber
                      }*:\n\n📦 Status: *${selectedOrder.orderStatus
                        .replace(/_/g, " ")
                        .toUpperCase()}*\n💳 Payment: *${
                        selectedOrder.paymentStatus === "paid"
                          ? "PAID & VERIFIED"
                          : selectedOrder.paymentStatus.replace(/_/g, " ").toUpperCase()
                      }*\n🚚 Courier: ${courier}\n${
                        tracking ? `🔖 Tracking #: ${tracking}\n` : ""
                      }💰 Total: ${formatLKR(selectedOrder.totalLKR)}${
                        selectedOrder.invoiceId && typeof window !== "undefined"
                          ? `\n📄 Official Invoice PDF: ${window.location.origin}/api/invoices/${selectedOrder.invoiceId}/pdf`
                          : ""
                      }\n\nThank you for shopping with Hands Holding (Negombo)!`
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

              {/* Line Items with Official Item Codes */}
              <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                <div className="font-bold text-[#1a1a1a] text-sm">
                  Ordered Items ({selectedOrder.items.length})
                </div>
                <div className="divide-y divide-[#f1f2f4]">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="flex items-center gap-3 py-2.5">
                      <img
                        src={item.image || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530842/hands-holding/seed/products/catalog/01209-arduino-uno-r3-dip.webp"}
                        alt={item.name}
                        className="h-11 w-11 rounded-lg border border-slate-200 object-contain p-1 bg-slate-50"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {item.itemCode && (
                            <span className="rounded bg-[#d4181f] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white shrink-0">
                              CODE {item.itemCode}
                            </span>
                          )}
                          <span className="text-xs font-bold text-[#1a1a1a] truncate">
                            {item.name}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-[#616161] mt-0.5">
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
                      <span>Discount {selectedOrder.promoCode ? `(${selectedOrder.promoCode})` : ""}</span>
                      <span className="font-mono">-{formatLKR(selectedOrder.discountLKR)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#616161]">
                    <span>Delivery Charge</span>
                    <span className="font-mono">
                      {selectedOrder.deliveryFeeLKR === 0
                        ? "Rs. 0 (Pickup)"
                        : formatLKR(selectedOrder.deliveryFeeLKR)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-[#1a1a1a] pt-1.5 border-t border-[#f1f2f4]">
                    <span>Grand Total</span>
                    <span className="font-mono">{formatLKR(selectedOrder.totalLKR)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Payment Receipt Lightbox */}
      {previewReceiptUrl && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setPreviewReceiptUrl(null)}
        >
          <div
            className="relative max-w-2xl w-full rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 px-2">
              <span className="text-xs font-bold text-[#1a1a1a]">
                Uploaded Bank / Mobile Payment Slip
              </span>
              <button
                onClick={() => setPreviewReceiptUrl(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={previewReceiptUrl}
              alt="Payment receipt"
              className="max-h-[78vh] w-full object-contain rounded-xl bg-slate-50"
            />
          </div>
        </div>
      )}
    </div>
  );
}
