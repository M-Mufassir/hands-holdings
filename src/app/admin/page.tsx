"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Wrench,
  Plus,
  Gift,
  ArrowUpRight,
  Truck,
  MessageCircle,
  AlertTriangle,
  Sparkles,
  Image as ImageIcon,
  CheckSquare,
  Crown,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ApprovalRequest } from "@/lib/types";
import { formatLKR, formatShortDate } from "@/lib/utils";

export default function AdminOverviewPage() {
  const confirm = useConfirm();
  const {
    isSuperAdmin,
    orders,
    products,
    inquiries,
    approvals,
    christmasPopup,
    activeOfferCampaign,
    categories,
    unreadOrdersCount,
    unreadInquiriesCount,
    pendingApprovalsCount,
    approveRequest,
    rejectRequest,
  } = useStore();

  const [inspectReq, setInspectReq] = React.useState<ApprovalRequest | null>(null);
  const [inspectBusy, setInspectBusy] = React.useState(false);

  const recentApprovals = useMemo(() => {
    const pendingFirst = [
      ...approvals.filter((a) => a.status === "pending"),
      ...approvals.filter((a) => a.status !== "pending"),
    ];
    return pendingFirst.slice(0, 6);
  }, [approvals]);

  const handleDashboardApprove = async (req: ApprovalRequest) => {
    const ok = await confirm({
      title: `Approve ${req.requestNumber}?`,
      description: `Apply "${req.targetEntity}" (${req.summary}) live right now?`,
      confirmLabel: "Approve & Publish Live",
      variant: "success",
    });
    if (!ok.confirmed) return;
    setInspectBusy(true);
    const done = await approveRequest(req.id, "Approved from Super Admin Dashboard.");
    setInspectBusy(false);
    if (done) setInspectReq(null);
  };

  const handleDashboardReject = async (req: ApprovalRequest) => {
    const res = await confirm({
      title: `Reject ${req.requestNumber}?`,
      description: `Decline "${req.targetEntity}" submitted by ${req.requestedBy}.`,
      confirmLabel: "Reject Request",
      variant: "danger",
      requireReason: true,
      reasonLabel: "Rejection Reason *",
      reasonPlaceholder: "Enter brief reason for declining...",
    });
    if (!res.confirmed) return;
    setInspectBusy(true);
    const done = await rejectRequest(req.id, res.reason);
    setInspectBusy(false);
    if (done) setInspectReq(null);
  };

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== "cancelled");
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalLKR, 0);
    const pendingOrders = orders.filter(
      (o) => o.orderStatus === "pending" || o.orderStatus === "confirmed"
    ).length;
    const whatsappOrders = orders.filter((o) => o.source === "whatsapp").length;
    const lowStock = products.filter((p) => p.stock <= 10).length;
    const activeProducts = products.filter((p) => p.status === "active").length;
    const offerProductsCount = products.filter((p) => p.christmasDeal).length;
    const newLeads = inquiries.filter((i) => i.status === "new").length;
    return {
      totalRevenue,
      pendingOrders,
      whatsappOrders,
      lowStock,
      activeProducts,
      offerProductsCount,
      newLeads,
    };
  }, [orders, products, inquiries]);

  // Category revenue/inventory breakdown for chart
  const categoryBreakdown = useMemo(() => {
    return categories.map((cat) => {
      const catProds = products.filter((p) => p.categorySlug === cat.slug);
      const invValue = catProds.reduce((s, p) => s + p.priceLKR * Math.min(p.stock, 5), 0);
      return {
        name: cat.name.split(" ")[0],
        fullName: cat.name,
        count: catProds.length,
        invValue,
      };
    });
  }, [categories, products]);

  const maxCatVal = Math.max(...categoryBreakdown.map((c) => c.invValue), 1);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Store Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#616161] mt-0.5">
            Real-time storefront sales, delivery dispatch, inventory &amp; engineering leads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/offers"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a] shadow-2xs transition"
          >
            <Gift className="h-3.5 w-3.5 text-[#d4181f]" />
            <span>Special Offers</span>
          </Link>
          <Link
            href="/admin/content"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#1a1a1a] shadow-2xs transition"
          >
            <ImageIcon className="h-3.5 w-3.5 text-slate-600" />
            <span>Edit Banners</span>
          </Link>
          <Link
            href="/admin/products?new=1"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#303030] px-4 py-2 text-xs font-bold text-white shadow-2xs transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Shopify-style Action Strip */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#e3e3e3] bg-white p-3.5 shadow-2xs">
        <span className="text-xs font-bold text-[#4a4a4a] mr-1">Things to do:</span>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-900 transition"
        >
          <Truck className="h-3.5 w-3.5" />
          <span>{stats.pendingOrders} orders ready to dispatch</span>
        </Link>
        <Link
          href="/admin/inquiries"
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 text-xs font-bold text-red-900 transition"
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>{stats.newLeads} new AC / service requests</span>
        </Link>
        {pendingApprovalsCount > 0 && (
          <Link
            href="/admin/approvals"
            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3 py-1.5 text-xs font-bold text-purple-900 transition"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span>{pendingApprovalsCount} pending approvals</span>
          </Link>
        )}
        <Link
          href="/admin/offers"
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold border transition ${
            christmasPopup.enabled
              ? "bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100"
              : "bg-slate-100 border-slate-200 text-slate-700"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {christmasPopup.enabled && activeOfferCampaign
              ? `Offer LIVE: ${activeOfferCampaign.name} (${stats.offerProductsCount} deals)`
              : "Offers: On Hold / Paused"}
          </span>
        </Link>
        {stats.lowStock > 0 && (
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 transition"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>{stats.lowStock} low-stock items</span>
          </Link>
        )}
      </div>

      {/* 4 Polaris KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>Total Store Revenue</span>
            <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
              <TrendingUp className="h-3 w-3" /> +18.4%
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-[#1a1a1a]">
            {formatLKR(stats.totalRevenue)}
          </div>
          <div className="mt-1.5 text-[11px] text-[#616161]">
            Across {orders.length} storefront &amp; WhatsApp orders
          </div>
        </div>

        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold text-[#1a1a1a]">
              {orders.length}
            </span>
            {unreadOrdersCount > 0 && (
              <span className="rounded-full bg-[#d4181f] px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadOrdersCount} New
              </span>
            )}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#616161]">
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
            <span>{stats.whatsappOrders} via WhatsApp Direct</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>Active Products</span>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-[#1a1a1a]">
            {stats.activeProducts}{" "}
            <span className="text-sm font-normal text-[#616161]">/ {products.length}</span>
          </div>
          <div className="mt-1.5 text-[11px] text-[#616161]">
            {stats.offerProductsCount} products featured on Offers page
          </div>
        </div>

        <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>AC &amp; Lift Service Leads</span>
            <Wrench className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold text-[#1a1a1a]">
              {inquiries.length}
            </span>
            {unreadInquiriesCount > 0 && (
              <span className="rounded-full bg-[#d4181f] px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadInquiriesCount} New
              </span>
            )}
          </div>
          <div className="mt-1.5 text-[11px] text-[#616161]">
            Negombo &amp; Island-Wide service requests
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Category Catalog Distribution Visual */}
        <div className="lg:col-span-7 rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
                Catalog Inventory Value by Department
              </h2>
              <p className="text-xs text-[#616161]">
                Live sync with storefront products &amp; stock levels
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-[#005bd3] hover:underline"
            >
              Manage Products
            </Link>
          </div>

          <div className="space-y-3.5">
            {categoryBreakdown.map((c) => {
              const pct = Math.max(8, Math.round((c.invValue / maxCatVal) * 100));
              return (
                <div key={c.fullName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#303030]">{c.fullName}</span>
                    <span className="font-mono text-[#616161]">
                      {c.count} SKUs • {formatLKR(c.invValue)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f1f2f4]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1a1a1a] to-[#d4181f] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Storefront Conversion Channels */}
        <div className="lg:col-span-5 rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
              Order Channels &amp; Live Store Controls
            </h2>
            <p className="text-xs text-[#616161] mt-0.5">
              Changes made in Admin publish instantaneously to the live storefront.
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  title: "Storefront Online Checkout",
                  count: orders.filter((o) => o.source === "storefront").length,
                  color: "bg-[#1a1a1a]",
                },
                {
                  title: "WhatsApp Direct Orders",
                  count: orders.filter((o) => o.source === "whatsapp").length,
                  color: "bg-[#16a34a]",
                },
                {
                  title: "Product Page Express COD",
                  count: orders.filter((o) => o.source === "express").length,
                  color: "bg-[#d4181f]",
                },
              ].map((ch) => (
                <div
                  key={ch.title}
                  className="flex items-center justify-between rounded-lg border border-[#ebebeb] bg-[#fafafa] px-3.5 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold text-[#303030]">
                    <span className={`h-2.5 w-2.5 rounded-full ${ch.color}`} />
                    {ch.title}
                  </span>
                  <span className="font-mono font-bold text-[#1a1a1a]">{ch.count} orders</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 pt-4 border-t border-[#ebebeb]">
            <Link
              href="/admin/content"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 py-2 text-xs font-bold text-[#1a1a1a]"
            >
              <span>Customize Hero</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/settings"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-50 py-2 text-xs font-bold text-[#1a1a1a]"
            >
              <span>Delivery Rates</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Live Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Orders */}
        <div className="lg:col-span-7 rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-3.5">
            <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
              Recent Customer Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#005bd3] hover:underline"
            >
              View All Orders →
            </Link>
          </div>
          <div className="divide-y divide-[#f1f2f4]">
            {orders.slice(0, 5).map((ord) => (
              <Link
                key={ord.id}
                href="/admin/orders"
                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#fafafa] transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1a1a1a]">
                      {ord.orderNumber}
                    </span>
                    {!ord.isReadByAdmin && (
                      <span className="h-2 w-2 rounded-full bg-[#d4181f]" />
                    )}
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                      {ord.source}
                    </span>
                  </div>
                  <div className="text-xs text-[#4a4a4a] mt-0.5 truncate">
                    {ord.customerName} • {ord.district} • {ord.items.length} item(s)
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-xs font-bold text-[#1a1a1a]">
                    {formatLKR(ord.totalLKR)}
                  </div>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      ord.orderStatus === "delivered"
                        ? "bg-emerald-100 text-emerald-800"
                        : ord.orderStatus === "out_for_delivery"
                        ? "bg-sky-100 text-sky-800"
                        : ord.orderStatus === "cancelled"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {ord.orderStatus.replace(/_/g, " ")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Engineering Leads */}
        <div className="lg:col-span-5 rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-3.5">
            <h2 className="font-display text-sm font-bold text-[#1a1a1a]">
              Recent Service &amp; Quote Leads
            </h2>
            <Link
              href="/admin/inquiries"
              className="text-xs font-bold text-[#005bd3] hover:underline"
            >
              Manage Leads →
            </Link>
          </div>
          <div className="divide-y divide-[#f1f2f4]">
            {inquiries.slice(0, 5).map((inq) => (
              <Link
                key={inq.id}
                href="/admin/inquiries"
                className="block px-5 py-3.5 hover:bg-[#fafafa] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#1a1a1a] flex items-center gap-1.5">
                    {inq.ticketNumber}
                    {!inq.isReadByAdmin && (
                      <span className="h-2 w-2 rounded-full bg-[#d4181f]" />
                    )}
                  </span>
                  <span className="text-[10px] font-semibold text-[#616161]">
                    {formatShortDate(inq.createdAt)}
                  </span>
                </div>
                <div className="mt-1 text-xs font-semibold text-[#303030] truncate">
                  {inq.companyName} — {inq.serviceType.replace(/_/g, " ")}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#616161]">
                  <span>
                    {inq.region} • {inq.projectLocation}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                    {inq.status.replace(/_/g, " ")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Super Admin Approvals & Recent Change Requests Feed */}
      <div
        className={`rounded-xl border bg-white shadow-2xs overflow-hidden ${
          isSuperAdmin && pendingApprovalsCount > 0
            ? "border-amber-300 ring-1 ring-amber-200/80"
            : "border-[#e3e3e3]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebebeb] bg-gradient-to-r from-amber-50/60 via-white to-white px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              {isSuperAdmin ? <Crown className="h-4 w-4" /> : <CheckSquare className="h-4 w-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-extrabold text-[#1a1a1a]">
                  {isSuperAdmin ? "Super Admin Approvals & Recent Requests" : "Recent Approval Requests"}
                </h2>
                {pendingApprovalsCount > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-black">
                    {pendingApprovalsCount} Pending
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#616161]">
                Click Inspect to review &amp; approve directly, or open the full Approvals Queue.
              </p>
            </div>
          </div>

          <Link
            href="/admin/approvals"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-3.5 py-2 text-xs font-bold text-white transition"
          >
            <span>Open Approvals Page</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentApprovals.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[#616161]">
            No approval requests submitted yet. Price overrides, offer deals, logo updates, and
            setting changes submitted by Admin staff will appear here.
          </div>
        ) : (
          <div className="divide-y divide-[#f1f2f4]">
            {recentApprovals.map((req) => (
              <div
                key={req.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#fafafa] transition ${
                  req.status === "pending" ? "bg-amber-50/25" : ""
                }`}
              >
                <Link
                  href={`/admin/approvals?inspect=${req.id}`}
                  className="min-w-0 flex-1 group"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#1a1a1a] group-hover:text-[#d4181f] transition">
                      {req.requestNumber}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      {req.actionType.replace(/_/g, " ")}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        req.status === "pending"
                          ? "bg-amber-100 text-amber-900"
                          : req.status === "approved"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-rose-100 text-rose-900"
                      }`}
                    >
                      {req.status === "pending" ? (
                        <Clock className="h-2.5 w-2.5" />
                      ) : req.status === "approved" ? (
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      ) : (
                        <XCircle className="h-2.5 w-2.5" />
                      )}
                      {req.status}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#1a1a1a] truncate">
                    {req.targetEntity}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#616161] truncate">
                    {req.summary} • by <strong>{req.requestedBy}</strong> (
                    {formatShortDate(req.createdAt)})
                  </div>
                </Link>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInspectReq(req)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-[#1a1a1a] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect</span>
                  </button>
                  <Link
                    href={`/admin/approvals?inspect=${req.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-[#d4181f] px-3 py-1.5 text-[11px] font-bold text-white transition"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inline Dashboard Quick-Inspect Modal for Approval Requests */}
      {inspectReq && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          onClick={() => setInspectReq(null)}
        >
          <div
            className="animate-fade-scale w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#1a1a1a]">
                    {inspectReq.requestNumber}
                  </span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                    {inspectReq.actionType.replace(/_/g, " ")}
                  </span>
                </div>
                <h3 className="mt-0.5 font-display text-sm font-extrabold text-[#1a1a1a]">
                  {inspectReq.targetEntity}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectReq(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs max-h-[75vh] overflow-y-auto">
              <p className="text-slate-700 font-medium">{inspectReq.summary}</p>
              <div className="text-[11px] text-slate-500">
                Submitted by <strong className="text-[#1a1a1a]">{inspectReq.requestedBy}</strong> •{" "}
                {formatShortDate(inspectReq.createdAt)}
              </div>

              {inspectReq.actionType === "INVOICE_PRICE_OVERRIDE" && (
                <div className="rounded-xl border border-red-200 bg-red-50/60 p-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Requested Unit Price Change
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-mono text-sm text-slate-400 line-through">
                        {formatLKR(Number(inspectReq.payload.actualPriceLKR || 0))}
                      </span>
                      <span className="font-mono text-base font-extrabold text-[#d4181f]">
                        → {formatLKR(Number(inspectReq.payload.requestedPriceLKR || 0))}
                      </span>
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-600">
                    <div>Invoice: <strong>{String(inspectReq.payload.invoiceNumber || "")}</strong></div>
                    <div>Qty: <strong>{Number(inspectReq.payload.quantity || 1)}</strong></div>
                  </div>
                </div>
              )}

              <div>
                <div className="text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Proposed Change Payload
                </div>
                <pre className="max-h-52 overflow-auto rounded-xl bg-[#0f172a] p-3 font-mono text-[11px] text-slate-200">
                  {JSON.stringify(inspectReq.payload, null, 2)}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                <Link
                  href={`/admin/approvals?inspect=${inspectReq.id}`}
                  className="text-xs font-bold text-[#005bd3] hover:underline"
                >
                  Open in Full Approvals Page →
                </Link>

                {isSuperAdmin && inspectReq.status === "pending" ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={inspectBusy}
                      onClick={() => handleDashboardReject(inspectReq)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-600 hover:text-white px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      disabled={inspectBusy}
                      onClick={() => handleDashboardApprove(inspectReq)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Approve Live</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setInspectReq(null)}
                    className="rounded-xl bg-[#1a1a1a] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
