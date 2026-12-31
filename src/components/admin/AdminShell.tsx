"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  ShoppingBag,
  Package,
  Wrench,
  Percent,
  Settings,
  ExternalLink,
  Search,
  Menu,
  X,
  Bell,
  Store,
  ChevronRight,
  LogOut,
  CheckSquare,
  Crown,
  Shield,
  FileText,
  Users,
  RefreshCw,
  Star,
  Sparkles,
  Layers,
  HelpCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { ChristmasOfferPopup } from "@/components/storefront/ChristmasOfferPopup";
import { TouchKeypadOverlay, TouchKeypadProvider } from "@/components/admin/TouchKeypadOverlay";
import { AdminHelpAssistant } from "@/components/admin/AdminHelpAssistant";
import { VerticalScrollCue } from "@/components/ui/ScrollAffordances";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    adminUser,
    systemStatus,
    isSuperAdmin,
    unreadOrdersCount,
    unreadInquiriesCount,
    pendingApprovalsCount,
    pendingReviewsCount,
    orders,
    invoices,
    customers,
    products,
    siteContent,
    refreshAdminData,
    showToast,
  } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshAdminData();
    setRefreshing(false);
    showToast("Synced latest data from database");
  };

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      showToast("Signed out of Admin Portal", "info");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      router.replace("/admin/login");
    }
  };

  const pendingVerificationCount = orders.filter((o) => o.paymentStatus === "slip_uploaded").length;

  const primaryNav = [
    { label: "Dashboard", href: "/admin", icon: Home, badge: 0, iconColor: "text-rose-400" },
    {
      label: "Orders & Delivery",
      href: "/admin/orders",
      icon: ShoppingBag,
      badge: unreadOrdersCount,
      iconColor: "text-emerald-400",
    },
    {
      label: "Invoices & Billing",
      href: "/admin/invoices",
      icon: FileText,
      badge: pendingVerificationCount,
      iconColor: "text-violet-400",
    },
    {
      label: "Customers CRM",
      href: "/admin/customers",
      icon: Users,
      badge: 0,
      iconColor: "text-cyan-400",
    },
    {
      label: "Products & Categories",
      href: "/admin/products",
      icon: Package,
      badge: 0,
      iconColor: "text-amber-400",
    },
    {
      label: "Service Requests",
      href: "/admin/inquiries",
      icon: Wrench,
      badge: unreadInquiriesCount,
      iconColor: "text-sky-400",
    },
    {
      label: "Reviews",
      href: "/admin/reviews",
      icon: Star,
      badge: pendingReviewsCount,
      iconColor: "text-yellow-400",
    },
    {
      label: "Approvals",
      href: "/admin/approvals",
      icon: CheckSquare,
      badge: pendingApprovalsCount,
      iconColor: "text-fuchsia-400",
    },
  ];

  const storeNav = [
    {
      label: "Page Content Studio",
      href: "/admin/content",
      icon: Layers,
      iconColor: "text-indigo-400",
    },
    {
      label: "Special Offers & Popup",
      href: "/admin/offers",
      icon: Percent,
      iconColor: "text-pink-400",
    },
  ];

  const handleAdminSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim().toLowerCase();
    if (!q) return;
    const matchInv = invoices.find(
      (i) =>
        i.invoiceNumber.toLowerCase().includes(q) ||
        i.customerName.toLowerCase().includes(q) ||
        i.customerPhone.toLowerCase().includes(q)
    );
    if (matchInv && q.startsWith("inv")) {
      router.push(`/admin/invoices?edit=${matchInv.id}`);
      setQuickSearch("");
      return;
    }
    const matchOrder = orders.find(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
    if (matchOrder) {
      router.push("/admin/orders");
      setQuickSearch("");
      return;
    }
    const matchCust = customers.find(
      (c) =>
        c.phone.toLowerCase().includes(q) ||
        c.normalizedPhone.includes(q.replace(/[^\d]/g, ""))
    );
    if (matchCust && /\d{5,}/.test(q)) {
      router.push("/admin/customers");
      setQuickSearch("");
      return;
    }
    const matchProd = products.find(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.itemCode || "").toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
    if (matchProd) {
      router.push("/admin/products");
      setQuickSearch("");
      return;
    }
    router.push("/admin/products");
    setQuickSearch("");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#0D0D0E] via-[#19191B] to-[#212224] border-r border-[#262626] text-[#E5E5E6]">
      {/* Scrollable Navigation Region with Smart Top/Bottom Scroll Arrows (Great for Landscape Tablets!) */}
      <VerticalScrollCue
        theme="dark"
        compact
        stepPx={180}
        className="flex-1 min-h-0"
        scrollClassName="p-3 space-y-5"
      >
        {/* Compact Role & Live Cloud Status Card (No Duplicate Logo!) */}
        <div className="rounded-xl bg-gradient-to-br from-[#212224] via-[#27191B] to-[#3B1B1D] p-3 shadow-lg border border-white/10 space-y-2.5">
          <div
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${
              isSuperAdmin
                ? "bg-gradient-to-r from-[#8F1D1E]/85 to-[#462022] text-white border border-[#D91A1A]/55"
                : "bg-[#212224] text-[#E5E5E6] border border-[#7F7F7F]/45"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {isSuperAdmin ? (
                <Crown className="h-3 w-3 text-amber-400 shrink-0" />
              ) : (
                <Shield className="h-3 w-3 text-sky-400 shrink-0" />
              )}
              <span>{isSuperAdmin ? "Super Admin" : "Admin Role"}</span>
            </span>
            <span className="font-mono text-[9px] text-[#FFD1D1]">
              {isSuperAdmin ? "Full" : "Appr."}
            </span>
          </div>

          <div className="flex items-center justify-between gap-1.5 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-black/35 border border-white/10 px-2 py-1 text-emerald-400 truncate">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="truncate">
                {systemStatus?.database ? systemStatus.database.split(" ")[0] : "Turso"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-black/35 border border-white/10 px-2 py-1 text-sky-300 truncate">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
              <span className="truncate">
                {systemStatus?.storage ? systemStatus.storage.split(" ")[0] : "Cloud"}
              </span>
            </span>
            <Link
              href="/"
              target="_blank"
              title="Open Live Storefront"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 hover:bg-[#D91A1A] text-slate-200 hover:text-white transition"
            >
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Core Commerce Nav */}
        <div>
          <div className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            Operations
          </div>
          <div className="space-y-0.5">
            {primaryNav.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#D91A1A] to-[#8F1D1E] text-white shadow-md shadow-black/50"
                      : "text-[#BFBFBF] hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <item.icon
                      className={`h-4 w-4 shrink-0 ${active ? "text-white" : item.iconColor}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold ${
                        active
                          ? "bg-white/25 text-white"
                          : item.href === "/admin/approvals"
                            ? "bg-amber-500 text-slate-950"
                            : "bg-[#d4181f] text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sales Channel: Online Store */}
        <div>
          <div className="px-3 mb-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            <span>Storefront &amp; Pages</span>
            <ChevronRight className="h-3 w-3" />
          </div>
          <div className="space-y-0.5">
            {storeNav.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#D91A1A] to-[#8F1D1E] text-white shadow-md shadow-black/50"
                      : "text-[#BFBFBF] hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <item.icon
                      className={`h-4 w-4 shrink-0 ${active ? "text-white" : item.iconColor}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {!isSuperAdmin && (
                    <span className="rounded bg-amber-400/20 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-bold text-amber-200 shrink-0">
                      Appr.
                    </span>
                  )}
                </Link>
              );
            })}
            {isSuperAdmin && (
              <Link
                href="/admin/launch"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition-all ${
                  pathname.startsWith("/admin/launch")
                    ? "bg-gradient-to-r from-[#d4af37] to-[#9e7b1e] text-[#141416] shadow-md shadow-black/50"
                    : "text-[#faebb3] bg-[#d4af37]/10 border border-[#d4af37]/30 hover:bg-[#d4af37]/20 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Crown
                    className={`h-4 w-4 shrink-0 ${
                      pathname.startsWith("/admin/launch") ? "text-[#141416]" : "text-[#f5df98]"
                    }`}
                  />
                  <span className="truncate font-bold">Grand Launch</span>
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase shrink-0 ${
                    pathname.startsWith("/admin/launch")
                      ? "bg-[#141416] text-[#faebb3]"
                      : "bg-[#d4af37]/25 text-[#faebb3]"
                  }`}
                >
                  2027
                </span>
              </Link>
            )}
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold text-slate-300 hover:bg-white/[0.07] hover:text-white transition"
            >
              <span className="flex items-center gap-2.5">
                <Store className="h-4 w-4 text-emerald-400" />
                <span>View Live Website</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </VerticalScrollCue>

      {/* Bottom Ask Guide, Settings & Sign Out */}
      <div className="border-t border-white/10 bg-[#0D0D0E]/95 p-3 space-y-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setHelpOpen(true);
          }}
          className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#462022] to-[#212224] hover:from-[#6B1F20] hover:to-[#462022] border border-[#D91A1A]/45 px-3 py-2 text-[12.5px] font-bold text-white transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Ask Admin Guide</span>
          </span>
          <span className="rounded-md bg-[#D91A1A] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-white">
            Help
          </span>
        </button>

        <Link
          href="/admin/settings"
          onClick={() => setSidebarOpen(false)}
          className={`flex items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition ${
            pathname.startsWith("/admin/settings")
              ? "bg-gradient-to-r from-[#D91A1A] to-[#8F1D1E] text-white shadow-md"
              : "text-[#BFBFBF] hover:bg-white/[0.07] hover:text-white"
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Settings
              className={`h-4 w-4 shrink-0 ${
                pathname.startsWith("/admin/settings") ? "text-white" : "text-slate-400"
              }`}
            />
            <span className="truncate">Settings &amp; Security</span>
          </span>
          {!isSuperAdmin && (
            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
              Appr.
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <TouchKeypadProvider>
      <div className="min-h-screen flex flex-col bg-admin-studio text-[#111827]">
        {/* Top Executive Command Bar (Real Hands Holding Dark Emblem + Clean Balanced Actions) */}
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-2.5 sm:gap-4 bg-gradient-to-r from-[#0A0A0B] via-[#1B1C1E] to-[#3B181A] px-3 sm:px-5 text-white border-b border-white/12 shadow-lg">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              className="desk:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/15 cursor-pointer"
              aria-label="Toggle admin sidebar"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/admin" className="group flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#262626] to-[#0D0D0E] border border-white/15 group-hover:border-[#D91A1A]/75 p-1 shadow-md transition">
                <HandsHoldingLogo variant="compact-dark" className="scale-90" />
              </div>
              <div className="hidden sm:flex flex-col leading-none">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-extrabold tracking-tight text-white">
                    {siteContent.storeName || "Hands Holding"}
                  </span>
                  <span className="rounded bg-[#D91A1A]/25 border border-[#D91A1A]/50 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#ff9c9c]">
                    Studio
                  </span>
                </div>
                <span className="mt-0.5 text-[9.5px] font-medium text-[#BFBFBF]">
                  {siteContent.tagline || "Your Safety, Our Priority"}
                </span>
              </div>
            </Link>
          </div>

          {/* Center Command Search */}
          <form onSubmit={handleAdminSearch} className="flex-1 max-w-lg">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search Item Code, Invoice #, Order #, Customer..."
                className="w-full rounded-xl border border-white/15 bg-white/[0.08] py-1.5 pl-9 pr-3 text-xs text-white placeholder:text-slate-400 focus:border-indigo-400/70 focus:bg-white/[0.13] focus:outline-none transition"
              />
            </div>
          </form>

          {/* Right Actions + Vibrant ASK HELP Guide Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* ASK HELP SUPPORT GUIDE BUTTON */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              title="Ask Hands Holding Admin Guide (How-to steps & direct routes)"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D91A1A] via-[#B41C1C] to-[#8F1D1E] hover:brightness-110 px-2.5 sm:px-3.5 py-1.5 text-xs font-extrabold text-white shadow-md shadow-black/40 ring-1 ring-white/20 transition active:scale-95 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">Ask Help</span>
            </button>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 transition cursor-pointer"
              title="Sync Latest Orders & Data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/admin/approvals"
              className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 transition"
              title="Pending Approvals"
            >
              <CheckSquare className="h-4 w-4" />
              {pendingApprovalsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 font-mono text-[10px] font-bold text-slate-950">
                  {pendingApprovalsCount}
                </span>
              )}
            </Link>
            <Link
              href="/admin/orders"
              className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 transition"
              title="New Orders & Leads"
            >
              <Bell className="h-4 w-4" />
              {unreadOrdersCount + unreadInquiriesCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#d4181f] px-1 font-mono text-[10px] font-bold text-white">
                  {unreadOrdersCount + unreadInquiriesCount}
                </span>
              )}
            </Link>
            <Link
              href="/"
              target="_blank"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
            >
              <span>Storefront</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <div className="hidden desk:flex items-center gap-2 rounded-xl bg-white/10 border border-white/10 px-2.5 py-1 text-xs font-semibold">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-extrabold ${
                  isSuperAdmin
                    ? "bg-gradient-to-br from-[#D91A1A] to-[#8F1D1E] text-white"
                    : "bg-[#462022] text-white border border-white/15"
                }`}
              >
                {(adminUser?.username || "AD").slice(0, 2).toUpperCase()}
              </span>
              <div className="leading-tight">
                <div className="text-[11px] font-bold text-white">
                  {adminUser?.username || "Admin"}
                </div>
                <div className="text-[9px] text-slate-300 uppercase">
                  {isSuperAdmin ? "Super Admin" : "Admin"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-[#d4181f] text-slate-200 hover:text-white transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Body Grid — Full Laptop Layout on Tablet Landscape (desk:) & Desktop */}
        <div className="flex flex-1 min-h-[calc(100vh-3.5rem)]">
          <aside className="hidden desk:block w-56 xl:w-64 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)]">
            {SidebarContent}
          </aside>

          {sidebarOpen && (
            <div
              className="fixed inset-0 z-50 flex desk:hidden bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            >
              <div className="w-64 h-full pt-14" onClick={(e) => e.stopPropagation()}>
                {SidebarContent}
              </div>
            </div>
          )}

          <main className="admin-studio-main flex-1 min-w-0 p-4 sm:p-6 lg:p-7 max-w-[1800px] mx-auto w-full">
            {children}
          </main>
        </div>

        <ChristmasOfferPopup autoOpen={false} />
        <TouchKeypadOverlay />
        <AdminHelpAssistant
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          isSuperAdmin={isSuperAdmin}
          adminUsername={adminUser?.username || "Admin"}
          pendingApprovalsCount={pendingApprovalsCount}
          unreadOrdersCount={unreadOrdersCount}
        />
      </div>
    </TouchKeypadProvider>
  );
}
