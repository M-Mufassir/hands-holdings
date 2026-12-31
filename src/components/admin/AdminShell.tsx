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
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#0b1120] via-[#0f172a] to-[#111827] border-r border-slate-800 text-slate-200">
      {/* Scrollable Navigation Region with Smart Top/Bottom Scroll Arrows (Great for Landscape Tablets!) */}
      <VerticalScrollCue
        theme="dark"
        compact
        stepPx={180}
        className="flex-1 min-h-0"
        scrollClassName="p-3 space-y-5"
      >
        {/* Brand Identity + Role Status Card */}
        <div className="rounded-xl bg-gradient-to-br from-[#172036] via-[#131b2e] to-[#1f1220] px-3 py-2.5 shadow-lg border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <HandsHoldingLogo variant="compact" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-white truncate">
                  {siteContent.storeName}
                </div>
                <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400 truncate">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="truncate">
                    {systemStatus
                      ? `${systemStatus.database} • ${systemStatus.storage.split(" ")[0]}`
                      : "Cloud Connected"}
                  </span>
                </div>
              </div>
            </div>
            <Link
              href="/"
              target="_blank"
              title="Open Live Storefront"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${
              isSuperAdmin
                ? "bg-gradient-to-r from-amber-500/25 via-amber-400/20 to-orange-500/20 text-amber-200 border border-amber-400/40"
                : "bg-gradient-to-r from-sky-500/20 to-indigo-500/20 text-sky-200 border border-sky-400/35"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {isSuperAdmin ? (
                <Crown className="h-3 w-3 text-amber-400" />
              ) : (
                <Shield className="h-3 w-3 text-sky-400" />
              )}
              <span>{isSuperAdmin ? "Super Admin" : "Admin Role"}</span>
            </span>
            <span className="font-mono text-[9px] opacity-85">
              {isSuperAdmin ? "Full Control" : "Approval Flow"}
            </span>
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
                      ? "bg-gradient-to-r from-[#d4181f] to-[#b11218] text-white shadow-md shadow-red-950/60"
                      : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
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
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-950/60"
                      : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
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
      <div className="border-t border-white/10 bg-[#080d18]/90 p-3 space-y-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setHelpOpen(true);
          }}
          className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-indigo-600/25 via-violet-600/25 to-rose-600/25 hover:from-indigo-600/40 hover:to-rose-600/40 border border-indigo-400/35 px-3 py-2 text-[12.5px] font-bold text-indigo-100 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>Ask Admin Guide</span>
          </span>
          <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-white">
            Help
          </span>
        </button>

        <Link
          href="/admin/settings"
          onClick={() => setSidebarOpen(false)}
          className={`flex items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition ${
            pathname.startsWith("/admin/settings")
              ? "bg-gradient-to-r from-[#d4181f] to-[#b11218] text-white shadow-md"
              : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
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
        {/* Top Executive Command Bar */}
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-2.5 sm:gap-3 bg-gradient-to-r from-[#090e1a] via-[#10182b] to-[#1e0d16] px-3 sm:px-5 text-white border-b border-white/12 shadow-lg">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              className="desk:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/15 cursor-pointer"
              aria-label="Toggle admin sidebar"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/admin" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#d4181f] to-[#991b1b] font-display text-xs font-extrabold text-white shadow-md ring-1 ring-white/20">
                HH
              </span>
              <span className="font-display text-sm font-extrabold tracking-tight hidden sm:inline">
                Hands Holding{" "}
                <span className="text-rose-300/90 font-semibold text-xs">Studio</span>
              </span>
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-600 to-[#d4181f] hover:brightness-110 px-2.5 sm:px-3.5 py-1.5 text-xs font-extrabold text-white shadow-md shadow-indigo-950/50 ring-1 ring-white/20 transition active:scale-95 cursor-pointer"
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
                    ? "bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950"
                    : "bg-gradient-to-br from-sky-400 to-indigo-500 text-white"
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
