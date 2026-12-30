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
  Image as ImageIcon,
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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";
import { ChristmasOfferPopup } from "@/components/storefront/ChristmasOfferPopup";
import { TouchKeypadOverlay, TouchKeypadProvider } from "@/components/admin/TouchKeypadOverlay";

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
    { label: "Home", href: "/admin", icon: Home, badge: 0 },
    { label: "Orders & Delivery", href: "/admin/orders", icon: ShoppingBag, badge: unreadOrdersCount },
    {
      label: "Invoices & Billing",
      href: "/admin/invoices",
      icon: FileText,
      badge: pendingVerificationCount,
    },
    { label: "Customers CRM", href: "/admin/customers", icon: Users, badge: 0 },
    { label: "Products", href: "/admin/products", icon: Package, badge: 0 },
    { label: "Service Requests", href: "/admin/inquiries", icon: Wrench, badge: unreadInquiriesCount },
    { label: "Reviews", href: "/admin/reviews", icon: Star, badge: pendingReviewsCount },
    { label: "Approvals", href: "/admin/approvals", icon: CheckSquare, badge: pendingApprovalsCount },
  ];

  const storeNav = [
    { label: "Content, Brands & Banners", href: "/admin/content", icon: ImageIcon },
    { label: "Special Offers & Popup", href: "/admin/offers", icon: Percent },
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
      (c) => c.phone.toLowerCase().includes(q) || c.normalizedPhone.includes(q.replace(/[^\d]/g, ""))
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
    <div className="flex h-full flex-col justify-between bg-[#ebebeb] border-r border-[#dcdcdc] text-[#303030]">
      <div className="p-3 space-y-5 overflow-y-auto">
        {/* Store Selector + Role Pill */}
        <div className="rounded-xl bg-white px-3 py-2.5 shadow-2xs border border-[#e3e3e3] space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <HandsHoldingLogo variant="compact" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1a1a1a] truncate">
                  {siteContent.storeName}
                </div>
                <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 truncate">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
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
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-black"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${
              isSuperAdmin
                ? "bg-amber-100/90 text-amber-950 border border-amber-300"
                : "bg-slate-100 text-slate-700 border border-slate-200"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {isSuperAdmin ? (
                <Crown className="h-3 w-3 text-amber-600" />
              ) : (
                <Shield className="h-3 w-3 text-blue-600" />
              )}
              <span>{isSuperAdmin ? "Super Admin" : "Admin Role"}</span>
            </span>
            <span className="font-mono text-[9px] opacity-80">
              {isSuperAdmin ? "Full Access" : "Approval Flow"}
            </span>
          </div>
        </div>

        {/* Core Commerce Nav */}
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
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
                  active
                    ? "bg-white text-[#1a1a1a] shadow-2xs"
                    : "text-[#4a4a4a] hover:bg-black/5 hover:text-[#1a1a1a]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon
                    className={`h-4 w-4 ${active ? "text-[#1a1a1a]" : "text-[#616161]"}`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold text-white ${
                      item.href === "/admin/approvals" ? "bg-amber-600" : "bg-[#d4181f]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Sales Channel: Online Store */}
        <div>
          <div className="px-3 mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#6b6b6b]">
            <span>Storefront &amp; Offers</span>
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
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
                    active
                      ? "bg-white text-[#1a1a1a] shadow-2xs"
                      : "text-[#4a4a4a] hover:bg-black/5 hover:text-[#1a1a1a]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon
                      className={`h-4 w-4 ${active ? "text-[#1a1a1a]" : "text-[#616161]"}`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {!isSuperAdmin && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                      Req. Appr.
                    </span>
                  )}
                </Link>
              );
            })}
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-semibold text-[#4a4a4a] hover:bg-black/5 hover:text-[#1a1a1a] transition"
            >
              <span className="flex items-center gap-2.5">
                <Store className="h-4 w-4 text-[#616161]" />
                <span>View Live Website</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-[#7a7a7a]" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Settings & Sign Out */}
      <div className="border-t border-[#dcdcdc] p-3 space-y-1">
        <Link
          href="/admin/settings"
          onClick={() => setSidebarOpen(false)}
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
            pathname.startsWith("/admin/settings")
              ? "bg-white text-[#1a1a1a] shadow-2xs"
              : "text-[#4a4a4a] hover:bg-black/5 hover:text-[#1a1a1a]"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Settings className="h-4 w-4" />
            <span>Logo, Settings &amp; Roles</span>
          </span>
          {!isSuperAdmin && (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
              Appr.
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-red-700 hover:bg-red-50 transition cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <TouchKeypadProvider>
    <div className="min-h-screen flex flex-col bg-[#f1f2f4] text-[#1a1a1a]">
      {/* Top Obsidian Command Bar */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-3 bg-[#1a1a1a] px-3 sm:px-5 text-white border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/15 cursor-pointer"
            aria-label="Toggle admin sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#d4181f] font-display text-xs font-extrabold text-white">
              HH
            </span>
            <span className="font-display text-sm font-bold tracking-tight hidden sm:inline">
              Hands Holding <span className="text-slate-400 font-normal">Admin</span>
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
              className="w-full rounded-lg border border-white/15 bg-[#2c2c2c] py-1.5 pl-9 pr-3 text-xs text-white placeholder:text-slate-400 focus:border-white/40 focus:bg-[#333333] focus:outline-none"
            />
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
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
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 font-mono text-[10px] font-bold text-black">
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
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
          >
            <span>Storefront</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          <div className="hidden md:flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-extrabold ${
                isSuperAdmin ? "bg-amber-400 text-black" : "bg-sky-500 text-white"
              }`}
            >
              {(adminUser?.username || "AD").slice(0, 2).toUpperCase()}
            </span>
            <div className="leading-tight">
              <div className="text-[11px] font-bold">{adminUser?.username || "Admin"}</div>
              <div className="text-[9px] text-slate-300 uppercase">
                {isSuperAdmin ? "Super Admin" : "Admin"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-red-600 text-slate-200 hover:text-white transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Body Grid */}
      <div className="flex flex-1 min-h-[calc(100vh-3.5rem)]">
        <aside className="hidden lg:block w-60 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)]">
          {SidebarContent}
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden bg-black/50"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="w-64 h-full pt-14" onClick={(e) => e.stopPropagation()}>
              {SidebarContent}
            </div>
          </div>
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1800px] mx-auto w-full">
          {children}
        </main>
      </div>
      <ChristmasOfferPopup autoOpen={false} />
      <TouchKeypadOverlay />
    </div>
    </TouchKeypadProvider>
  );
}
