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
  Lock,
  Scissors,
  Play,
  FileText,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ApprovalRequest, LaunchConfig } from "@/lib/types";
import { getDescendantCategorySlugs } from "@/lib/category-tree";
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
  const [launchStatus, setLaunchStatus] = React.useState<LaunchConfig | null>(null);

  React.useEffect(() => {
    if (!isSuperAdmin) return;
    fetch("/api/admin/launch", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { launch?: LaunchConfig } | null) => {
        if (data?.launch) setLaunchStatus(data.launch);
      })
      .catch(() => {});
  }, [isSuperAdmin]);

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

  // Aggregate all descendant child & sub-child SKUs under each Main Department!
  const categoryBreakdown = useMemo(() => {
    const topCats = categories.filter((c) => !c.parentId);
    const source = topCats.length > 0 ? topCats : categories;
    return source.slice(0, 7).map((cat, idx) => {
      const slugSet = getDescendantCategorySlugs(categories, cat.slug);
      const catProds = products.filter((p) => slugSet.has(p.categorySlug));
      const invValue = catProds.reduce((s, p) => s + p.priceLKR * Math.min(p.stock, 5), 0);
      const gradients = [
        "from-[#D91A1A] to-[#B41C1C]",
        "from-[#B41C1C] to-[#8F1D1E]",
        "from-[#8F1D1E] to-[#6B1F20]",
        "from-[#0284C7] to-[#0EA5E9]",
        "from-[#462022] to-[#212224]",
        "from-[#262626] to-[#7F7F7F]",
        "from-[#D91A1A] to-[#462022]",
      ];
      return {
        name: cat.name.split(" ")[0],
        fullName: cat.name,
        count: catProds.length,
        invValue,
        gradient: gradients[idx % gradients.length],
      };
    });
  }, [categories, products]);

  const maxCatVal = Math.max(...categoryBreakdown.map((c) => c.invValue), 1);
  const maxCatCount = Math.max(...categoryBreakdown.map((c) => c.count), 1);

  return (
    <div className="space-y-6">
      {/* Executive Brand Crimson-Carbon Hero Command Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0D0D0E] via-[#212224] to-[#6B1F20] p-5 sm:p-6 text-white shadow-xl border border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D91A1A]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 -bottom-20 h-44 w-64 rounded-full bg-[#8F1D1E]/28 blur-3xl"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FFFFFF]">
              <span>{isSuperAdmin ? "Super Admin Command Center" : "Admin Operations Studio"}</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Hands Holding Store Overview
            </h1>
            <p className="text-xs sm:text-sm text-[#BFBFBF] mt-1">
              Real-time storefront quotes, orders, delivery dispatch, page content &amp; technical leads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/offers"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#212224]/85 hover:bg-[#462022] px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition"
            >
              <Gift className="h-3.5 w-3.5 text-amber-400" />
              <span>Special Offers</span>
            </Link>
            <Link
              href="/admin/content"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#212224]/85 hover:bg-[#462022] px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#ff8f8f]" />
              <span>Page Content Studio</span>
            </Link>
            <Link
              href="/admin/invoices?new=1"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-600/90 hover:bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-black/35 transition"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>New POS Bill</span>
            </Link>
            <Link
              href="/admin/products?new=1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-black/45 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Product</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Super Admin Grand Launch Ceremony Status Banner (Visible when Site is Locked or Ceremony Ready) */}
      {isSuperAdmin && launchStatus && launchStatus.status !== "live" && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-[#d4af37] bg-gradient-to-r from-[#fffdf7] via-[#fdf3d7] to-[#fffdf7] p-4 shadow-sm">
          <div className="flex items-start sm:items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#141416] text-[#f5df98] border border-[#d4af37]">
              {launchStatus.status === "ceremony_ready" ? (
                <Scissors className="h-5 w-5" />
              ) : (
                <Lock className="h-5 w-5" />
              )}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-extrabold text-[#141416]">
                  {launchStatus.status === "ceremony_ready"
                    ? "Grand Launch Ribbon Cutting Is ACTIVE"
                    : "Public Website Is Currently LOCKED (Launching Soon)"}
                </span>
                <span className="rounded-full bg-[#141416] px-2 py-0.5 text-[10px] font-mono font-extrabold uppercase text-[#faebb3]">
                  New Year 2027
                </span>
              </div>
              <p className="text-xs text-[#52545a] mt-0.5">
                {launchStatus.chiefGuestName
                  ? `Chief Guest: ${launchStatus.chiefGuestName}`
                  : "Chief Guest not set yet — enter name & description anytime in Grand Launch Console."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="/?rehearse=1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#141416] bg-white hover:bg-[#141416] hover:text-[#faebb3] px-3 py-2 text-xs font-extrabold text-[#141416] transition"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Rehearse</span>
            </a>
            <Link
              href="/admin/launch"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#141416] hover:bg-[#d4af37] hover:text-[#141416] px-3.5 py-2 text-xs font-extrabold text-[#faebb3] shadow-sm transition"
            >
              <Crown className="h-3.5 w-3.5" />
              <span>Open Launch Console</span>
            </Link>
          </div>
        </div>
      )}

      {/* Brand Neutral & Crimson Priority Action Strip */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#BFBFBF]/80 bg-white p-3.5 shadow-sm">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#7F7F7F] mr-1">
          Action Queue:
        </span>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2F2F3] hover:bg-[#462022] hover:text-white border border-[#BFBFBF]/80 px-3 py-1.5 text-xs font-bold text-[#212224] transition"
        >
          <Truck className="h-3.5 w-3.5 text-[#D91A1A]" />
          <span>{stats.pendingOrders} orders ready to dispatch</span>
        </Link>
        <Link
          href="/admin/inquiries"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2F2F3] hover:bg-[#462022] hover:text-white border border-[#BFBFBF]/80 px-3 py-1.5 text-xs font-bold text-[#212224] transition"
        >
          <Wrench className="h-3.5 w-3.5 text-[#B41C1C]" />
          <span>{stats.newLeads} new AC / service requests</span>
        </Link>
        {pendingApprovalsCount > 0 && (
          <Link
            href="/admin/approvals"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF5F5] hover:bg-[#D91A1A] hover:text-white border border-[#D91A1A]/40 px-3 py-1.5 text-xs font-bold text-[#8F1D1E] transition"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span>{pendingApprovalsCount} pending approvals</span>
          </Link>
        )}
        <Link
          href="/admin/offers"
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
            christmasPopup.enabled
              ? "bg-[#212224] border-[#212224] text-white hover:bg-[#D91A1A]"
              : "bg-[#F2F2F3] border-[#BFBFBF] text-[#7F7F7F]"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          <span>
            {christmasPopup.enabled && activeOfferCampaign
              ? `Offer LIVE: ${activeOfferCampaign.name} (${stats.offerProductsCount} deals)`
              : "Offers: On Hold / Paused"}
          </span>
        </Link>
        {stats.lowStock > 0 && (
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2F2F3] hover:bg-[#E5E5E6] border border-[#BFBFBF]/80 px-3 py-1.5 text-xs font-bold text-[#212224] transition"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>{stats.lowStock} low-stock items</span>
          </Link>
        )}
      </div>

      {/* 4 Brand Core + Functional Accent KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 desk:grid-cols-4 gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#BFBFBF]/80 bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-emerald-50/45 p-5 shadow-md">
          <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-600 to-emerald-400" />
          <div className="flex items-center justify-between text-xs font-bold text-[#7F7F7F]">
            <span>Total Store Revenue</span>
            <span className="inline-flex items-center gap-0.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-[11px] font-extrabold text-emerald-700">
              <TrendingUp className="h-3 w-3" /> Live
            </span>
          </div>
          <div className="mt-2.5 font-mono text-2xl font-extrabold text-[#212224]">
            {formatLKR(stats.totalRevenue)}
          </div>
          <div className="mt-1.5 text-[11px] font-medium text-[#7F7F7F]">
            Across {orders.length} storefront &amp; WhatsApp orders
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#BFBFBF]/80 bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#FFF5F5] p-5 shadow-md">
          <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#D91A1A] to-[#B41C1C]" />
          <div className="flex items-center justify-between text-xs font-bold text-[#7F7F7F]">
            <span>Total Orders &amp; Quotes</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 border border-red-200 text-[#D91A1A]">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold text-[#212224]">
              {orders.length}
            </span>
            {unreadOrdersCount > 0 && (
              <span className="rounded-full bg-[#D91A1A] px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadOrdersCount} New
              </span>
            )}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#7F7F7F]">
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
            <span>{stats.whatsappOrders} via WhatsApp Direct</span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#BFBFBF]/80 bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#F4F4F5] p-5 shadow-md">
          <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#462022] to-[#212224]" />
          <div className="flex items-center justify-between text-xs font-bold text-[#7F7F7F]">
            <span>Active Catalog SKUs</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#212224] text-white">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-[#212224]">
            {stats.activeProducts}{" "}
            <span className="text-sm font-semibold text-[#7F7F7F]">/ {products.length}</span>
          </div>
          <div className="mt-1.5 text-[11px] font-medium text-[#7F7F7F]">
            {stats.offerProductsCount} featured on Offers page
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#BFBFBF]/80 bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-sky-50/55 p-5 shadow-md">
          <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-600 to-cyan-500" />
          <div className="flex items-center justify-between text-xs font-bold text-[#7F7F7F]">
            <span>AC &amp; Lift Service Leads</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-700">
              <Wrench className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold text-[#212224]">
              {inquiries.length}
            </span>
            {unreadInquiriesCount > 0 && (
              <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                {unreadInquiriesCount} New
              </span>
            )}
          </div>
          <div className="mt-1.5 text-[11px] font-medium text-[#7F7F7F]">
            Negombo &amp; Island-Wide service requests
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 desk:grid-cols-12 gap-5">
        {/* Category Catalog Distribution Visual */}
        <div className="desk:col-span-7 rounded-2xl border border-[#BFBFBF]/80 bg-white p-5 shadow-md">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#212224]">
                Main Department Catalog Coverage
              </h2>
              <p className="text-xs text-[#7F7F7F]">
                Live sync with storefront categories &amp; stock levels
              </p>
            </div>
            <Link
              href="/admin/products"
              className="rounded-lg bg-[#F2F2F3] hover:bg-[#212224] hover:text-white border border-[#BFBFBF]/80 px-3 py-1.5 text-xs font-bold text-[#212224] transition"
            >
              Manage Products →
            </Link>
          </div>

          <div className="space-y-3.5">
            {categoryBreakdown.map((c) => {
              const pct =
                c.count === 0
                  ? 4
                  : Math.max(
                      12,
                      c.invValue > 0
                        ? Math.round((c.invValue / maxCatVal) * 100)
                        : Math.round((c.count / maxCatCount) * 100)
                    );
              return (
                <div key={c.fullName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#212224]">{c.fullName}</span>
                    <span className="font-mono text-[#7F7F7F]">
                      <strong className="text-[#212224]">{c.count}</strong> SKUs
                      {c.invValue > 0 ? ` • ${formatLKR(c.invValue)}` : ""}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECECED] border border-[#BFBFBF]/50">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${c.gradient} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Storefront Conversion Channels */}
        <div className="desk:col-span-5 rounded-2xl border border-[#BFBFBF]/80 bg-white p-5 shadow-md flex flex-col justify-between">
          <div>
            <h2 className="font-display text-sm font-extrabold text-[#212224]">
              Order Channels &amp; Quick Page Controls
            </h2>
            <p className="text-xs text-[#7F7F7F] mt-0.5">
              Jump straight to page-by-page content or delivery settings.
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  title: "Storefront Online Checkout",
                  count: orders.filter((o) => o.source === "storefront").length,
                  color: "bg-[#212224]",
                },
                {
                  title: "WhatsApp Direct Orders",
                  count: orders.filter((o) => o.source === "whatsapp").length,
                  color: "bg-emerald-600",
                },
                {
                  title: "Product Page Express Requests",
                  count: orders.filter((o) => o.source === "express").length,
                  color: "bg-[#D91A1A]",
                },
              ].map((ch) => (
                <div
                  key={ch.title}
                  className="flex items-center justify-between rounded-xl border border-[#BFBFBF]/70 bg-[#F7F7F8] px-3.5 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-bold text-[#212224]">
                    <span className={`h-2.5 w-2.5 rounded-full ${ch.color}`} />
                    {ch.title}
                  </span>
                  <span className="font-mono font-extrabold text-[#212224]">{ch.count} orders</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 pt-4 border-t border-[#E5E5E6]">
            <Link
              href="/admin/content?page=home"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#212224] bg-[#212224] hover:bg-[#D91A1A] hover:border-[#D91A1A] py-2.5 text-xs font-extrabold text-white transition"
            >
              <span>Edit Pages</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/settings?section=delivery"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#BFBFBF] bg-[#F2F2F3] hover:bg-[#462022] hover:border-[#462022] hover:text-white py-2.5 text-xs font-extrabold text-[#212224] transition"
            >
              <span>Delivery Rates</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Live Feeds */}
      <div className="grid grid-cols-1 desk:grid-cols-12 gap-5">
        {/* Recent Orders */}
        <div className="desk:col-span-7 rounded-2xl border border-[#BFBFBF]/80 bg-white shadow-md overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E5E6] bg-gradient-to-r from-[#F5F5F6] via-[#FFFFFF] to-[#FFFFFF] px-5 py-3.5">
            <h2 className="font-display text-sm font-extrabold text-[#212224]">
              Recent Customer Orders &amp; Price Requests
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#D91A1A] hover:underline"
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
        <div className="desk:col-span-5 rounded-2xl border border-[#BFBFBF]/80 bg-white shadow-md overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E5E6] bg-gradient-to-r from-[#F5F5F6] via-[#FFFFFF] to-[#FFFFFF] px-5 py-3.5">
            <h2 className="font-display text-sm font-extrabold text-[#212224]">
              Recent Service &amp; Quote Leads
            </h2>
            <Link
              href="/admin/inquiries"
              className="text-xs font-bold text-[#B41C1C] hover:underline"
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
