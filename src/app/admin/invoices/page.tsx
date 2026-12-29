"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Download,
  Edit3,
  Trash2,
  X,
  FileText,
  CheckCircle2,
  MessageCircle,
  UserCheck,
  UserPlus,
  Percent,
  Banknote,
  Receipt,
  Save,
  PackagePlus,
  Sparkles,
  ExternalLink,
  Loader2,
  Lock,
  RotateCcw,
  Crown,
  ShieldAlert,
  Calculator,
} from "lucide-react";
import { useStore, InvoiceMutationInput } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useTouchKeypad } from "@/components/admin/TouchKeypadOverlay";
import { Invoice, InvoiceItem, PaymentMethod, PaymentStatus } from "@/lib/types";
import {
  SRI_LANKA_DISTRICTS,
  buildInvoiceWhatsAppMessage,
  buildWhatsAppUrl,
  formatLKR,
  formatShortDate,
  getReceiptViewerUrl,
  isPdfReceiptUrl,
} from "@/lib/utils";

const BLANK_INVOICE: InvoiceMutationInput = {
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  customerAddress: "",
  district: "Negombo / Gampaha",
  deliveryMethod: "delivery",
  paymentMethod: "BANK_TRANSFER",
  paymentStatus: "pending",
  paymentReceiptUrl: "",
  discountType: "fixed",
  discountValue: 0,
  deliveryFeeLKR: 350,
  notes: "",
  items: [],
};

interface PriceOverrideModalState {
  itemIndex: number;
  item: InvoiceItem;
  actualPriceLKR: number;
  requestedPrice: string;
  reason: string;
  submitting: boolean;
  error: string;
}

function AdminInvoicesContent() {
  const searchParams = useSearchParams();
  const confirm = useConfirm();
  const {
    open: touchKeypadOpen,
    setOpen: setTouchKeypadOpen,
    textPadOpen: touchTextPadOpen,
  } = useTouchKeypad();
  const {
    isSuperAdmin,
    invoices,
    products,
    siteContent,
    createInvoice,
    updateInvoice,
    requestInvoicePriceOverride,
    deleteInvoice,
    lookupCustomerByPhone,
    uploadPaymentReceipt,
  } = useStore();

  const [tab, setTab] = useState<"all" | "verify" | "pending" | "paid">("all");
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingNumber, setEditingNumber] = useState<string>("");
  const [initialPaymentStatus, setInitialPaymentStatus] = useState<PaymentStatus>("pending");
  const [form, setForm] = useState<InvoiceMutationInput>(BLANK_INVOICE);
  const [saving, setSaving] = useState(false);
  const [uploadingSlip, setUploadingSlip] = useState(false);

  // Price override approval modal
  const [overrideModal, setOverrideModal] = useState<PriceOverrideModalState | null>(null);

  // Catalog picker inside Billing Editor
  const [prodQuery, setProdQuery] = useState("");
  const [showCustomRow, setShowCustomRow] = useState(false);
  const [customItem, setCustomItem] = useState({
    itemCode: "",
    name: "",
    quantity: 1,
    unitPriceLKR: 0,
  });

  // Customer mobile lookup status inside Billing Editor
  const [custLookupState, setCustLookupState] = useState<
    | { status: "idle" }
    | { status: "checking" }
    | { status: "existing"; totalOrders: number; totalSpentLKR: number; name: string }
    | { status: "new" }
  >({ status: "idle" });

  const openEdit = (inv: Invoice) => {
    setEditingId(inv.id);
    setEditingNumber(inv.invoiceNumber);
    setInitialPaymentStatus(inv.paymentStatus);
    setForm({
      customerName: inv.customerName,
      customerPhone: inv.customerPhone,
      customerEmail: inv.customerEmail || "",
      customerAddress: inv.customerAddress,
      district: inv.district,
      deliveryMethod: inv.deliveryMethod,
      paymentMethod: inv.paymentMethod,
      paymentStatus: inv.paymentStatus,
      paymentReceiptUrl: inv.paymentReceiptUrl || "",
      discountType: inv.discountType,
      discountValue: inv.discountValue,
      deliveryFeeLKR: inv.deliveryFeeLKR,
      notes: inv.notes || "",
      items: inv.items.map((i) => ({ ...i })),
    });
    setCustLookupState({ status: "idle" });
    setProdQuery("");
    setShowCustomRow(false);
    setEditorOpen(true);
  };

  const openCreate = (prefill?: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    district?: string;
  }) => {
    setEditingId(null);
    setEditingNumber("NEW INVOICE");
    setInitialPaymentStatus("pending");
    setForm({
      ...BLANK_INVOICE,
      customerName: prefill?.name || "",
      customerPhone: prefill?.phone || "",
      customerEmail: prefill?.email || "",
      customerAddress: prefill?.address || "",
      district: prefill?.district || "Negombo / Gampaha",
      deliveryFeeLKR: siteContent.deliveryRates.negombo,
    });
    setCustLookupState({ status: "idle" });
    setProdQuery("");
    setShowCustomRow(false);
    setEditorOpen(true);
  };

  useEffect(() => {
    const editId = searchParams.get("edit");
    if (editId && invoices.length > 0) {
      const found = invoices.find((i) => i.id === editId);
      if (found) openEdit(found);
    } else if (searchParams.get("new") === "1") {
      openCreate({
        name: searchParams.get("name") || undefined,
        phone: searchParams.get("phone") || undefined,
        address: searchParams.get("address") || undefined,
        district: searchParams.get("district") || undefined,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, invoices.length]);

  const handleCheckPhone = async (phoneValue: string) => {
    if (!phoneValue || phoneValue.replace(/[^\d]/g, "").length < 7) {
      setCustLookupState({ status: "idle" });
      return;
    }
    setCustLookupState({ status: "checking" });
    const res = await lookupCustomerByPhone(phoneValue);
    if (res.exists && res.customer) {
      setCustLookupState({
        status: "existing",
        totalOrders: res.customer.totalOrders,
        totalSpentLKR: res.customer.totalSpentLKR,
        name: res.customer.name,
      });
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || res.customer!.name,
        customerEmail: prev.customerEmail || res.customer!.email || "",
        customerAddress:
          prev.customerAddress ||
          [res.customer!.address, res.customer!.city].filter(Boolean).join(", "),
        district: res.customer!.district || prev.district,
      }));
    } else {
      setCustLookupState({ status: "new" });
    }
  };

  // Matching catalog products for the main quick-add bar
  const matchedProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 8);
    return products
      .filter(
        (p) =>
          (p.itemCode || "").toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [products, prodQuery]);

  // Auto-fetch / live suggestions when typing Code or Name inside the Custom/Quick Row too!
  const customRowSuggestions = useMemo(() => {
    const codeQ = customItem.itemCode.trim().toLowerCase();
    const nameQ = customItem.name.trim().toLowerCase();
    if (!codeQ && !nameQ) return [];
    return products
      .filter((p) => {
        const matchCode =
          codeQ &&
          ((p.itemCode || "").toLowerCase().includes(codeQ) ||
            p.sku.toLowerCase().includes(codeQ));
        const matchName = nameQ && p.name.toLowerCase().includes(nameQ);
        return Boolean(matchCode || matchName);
      })
      .slice(0, 6);
  }, [products, customItem.itemCode, customItem.name]);

  const addCatalogProduct = (p: (typeof products)[number]) => {
    setForm((prev) => {
      const existingIdx = prev.items.findIndex((i) => i.productId === p.id);
      if (existingIdx >= 0) {
        const next = [...prev.items];
        const cur = next[existingIdx];
        const nextQty = cur.quantity + 1;
        next[existingIdx] = {
          ...cur,
          quantity: nextQty,
          totalLKR: nextQty * cur.unitPriceLKR,
        };
        return { ...prev, items: next };
      }
      const newItem: InvoiceItem = {
        productId: p.id,
        itemCode: p.itemCode || "",
        sku: p.sku,
        name: p.name,
        quantity: Math.max(1, Number(customItem.quantity) || 1),
        unitPriceLKR: p.priceLKR,
        totalLKR: p.priceLKR * Math.max(1, Number(customItem.quantity) || 1),
      };
      return { ...prev, items: [...prev.items, newItem] };
    });
    setProdQuery("");
    setCustomItem({ itemCode: "", name: "", quantity: 1, unitPriceLKR: 0 });
  };

  const addCustomLineItem = () => {
    if (!customItem.name.trim()) return;
    // If customItem code exactly matches a single catalog product, enforce catalog pricing automatically!
    const exactMatch = products.find(
      (p) =>
        customItem.itemCode.trim() &&
        (p.itemCode.toLowerCase() === customItem.itemCode.trim().toLowerCase() ||
          p.sku.toLowerCase() === customItem.itemCode.trim().toLowerCase()) &&
        p.name.toLowerCase() === customItem.name.trim().toLowerCase()
    );
    if (exactMatch) {
      addCatalogProduct(exactMatch);
      setShowCustomRow(false);
      return;
    }

    const qty = Math.max(1, Math.round(Number(customItem.quantity) || 1));
    const unit = Math.max(0, Math.round(Number(customItem.unitPriceLKR) || 0));
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          itemCode: customItem.itemCode.trim() || "CUSTOM",
          sku: customItem.itemCode.trim() || "CUSTOM",
          name: customItem.name.trim(),
          quantity: qty,
          unitPriceLKR: unit,
          totalLKR: qty * unit,
        },
      ],
    }));
    setCustomItem({ itemCode: "", name: "", quantity: 1, unitPriceLKR: 0 });
    setShowCustomRow(false);
  };

  const updateItemField = (
    idx: number,
    patch: Partial<Pick<InvoiceItem, "itemCode" | "name" | "quantity" | "unitPriceLKR">>
  ) => {
    setForm((prev) => {
      const next = [...prev.items];
      const cur = { ...next[idx], ...patch };
      cur.quantity = Math.max(1, Math.round(Number(cur.quantity) || 1));
      cur.unitPriceLKR = Math.max(0, Math.round(Number(cur.unitPriceLKR) || 0));
      cur.totalLKR = cur.quantity * cur.unitPriceLKR;
      next[idx] = cur;
      return { ...prev, items: next };
    });
  };

  const removeItem = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const openPriceOverrideModal = (idx: number) => {
    const item = form.items[idx];
    const catProd = item.productId ? products.find((p) => p.id === item.productId) : undefined;
    const actualPriceLKR = item.originalPriceLKR ?? catProd?.priceLKR ?? item.unitPriceLKR;
    setOverrideModal({
      itemIndex: idx,
      item,
      actualPriceLKR,
      requestedPrice: String(item.unitPriceLKR),
      reason: "",
      submitting: false,
      error: "",
    });
  };

  const handleSubmitPriceOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideModal) return;
    const newPrice = Math.max(0, Math.round(Number(overrideModal.requestedPrice)));
    if (Number.isNaN(newPrice) || newPrice === overrideModal.item.unitPriceLKR) {
      setOverrideModal((m) =>
        m ? { ...m, error: "Enter a new price different from the current price." } : null
      );
      return;
    }
    if (!isSuperAdmin && overrideModal.reason.trim().length < 3) {
      setOverrideModal((m) =>
        m ? { ...m, error: "Please enter a clear reason for Super Admin approval." } : null
      );
      return;
    }

    // If Super Admin editing a brand-new unsaved invoice, apply directly into form state with strikethrough
    if (isSuperAdmin && !editingId) {
      setForm((prev) => {
        const next = [...prev.items];
        const cur = next[overrideModal.itemIndex];
        next[overrideModal.itemIndex] = {
          ...cur,
          originalPriceLKR:
            overrideModal.actualPriceLKR !== newPrice ? overrideModal.actualPriceLKR : undefined,
          unitPriceLKR: newPrice,
          totalLKR: cur.quantity * newPrice,
        };
        return { ...prev, items: next };
      });
      setOverrideModal(null);
      return;
    }

    // Ensure invoice & item are saved in DB first so approval has an exact invoiceId/itemId
    setOverrideModal((m) => (m ? { ...m, submitting: true, error: "" } : null));
    let targetInvoiceId = editingId;
    let targetItemId = overrideModal.item.id;

    if (!targetInvoiceId || !targetItemId) {
      const saved = targetInvoiceId
        ? await updateInvoice(targetInvoiceId, { ...form, deliveryFeeLKR: liveDelivery })
        : await createInvoice({ ...form, deliveryFeeLKR: liveDelivery });
      if (!saved) {
        setOverrideModal((m) =>
          m ? { ...m, submitting: false, error: "Please fill customer details & save invoice first." } : null
        );
        return;
      }
      targetInvoiceId = saved.id;
      setEditingId(saved.id);
      setEditingNumber(saved.invoiceNumber);
      setForm((prev) => ({ ...prev, items: saved.items.map((it) => ({ ...it })) }));
      const matched = saved.items[overrideModal.itemIndex];
      targetItemId = matched?.id;
    }

    const res = await requestInvoicePriceOverride(targetInvoiceId!, {
      itemId: targetItemId,
      itemCode: overrideModal.item.itemCode,
      itemName: overrideModal.item.name,
      requestedPriceLKR: newPrice,
      reason: overrideModal.reason.trim(),
    });

    if (!res.ok) {
      setOverrideModal((m) =>
        m ? { ...m, submitting: false, error: res.error || "Override request failed." } : null
      );
      return;
    }

    if (res.invoice) {
      setForm((prev) => ({ ...prev, items: res.invoice!.items.map((it) => ({ ...it })) }));
    }
    setOverrideModal(null);
  };

  // Live financial preview
  const liveSubtotal = useMemo(
    () => form.items.reduce((sum, i) => sum + i.quantity * i.unitPriceLKR, 0),
    [form.items]
  );
  const liveDiscount = useMemo(() => {
    const val = Math.max(0, Number(form.discountValue) || 0);
    if (form.discountType === "percent") {
      return Math.min(liveSubtotal, Math.round((liveSubtotal * Math.min(100, val)) / 100));
    }
    return Math.min(liveSubtotal, Math.round(val));
  }, [liveSubtotal, form.discountType, form.discountValue]);
  const liveDelivery =
    form.deliveryMethod === "pickup" ? 0 : Math.max(0, Number(form.deliveryFeeLKR) || 0);
  const liveGrandTotal = Math.max(0, liveSubtotal - liveDiscount + liveDelivery);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.customerPhone.trim() || form.items.length === 0) return;

    let unpaidReason: string | undefined;

    // Require confirmation when switching status to PAID or reverting PAID -> Unpaid!
    if (editingId && initialPaymentStatus !== "paid" && form.paymentStatus === "paid") {
      const ok = await confirm({
        title: `Confirm Mark ${editingNumber} as PAID?`,
        description: `Have you verified the bank/mobile transfer receipt or cash payment of ${formatLKR(
          liveGrandTotal
        )}? This will stamp the PDF invoice as PAID and sync the linked order.`,
        confirmLabel: "Yes, Mark as PAID",
        variant: "success",
      });
      if (!ok.confirmed) return;
    } else if (editingId && initialPaymentStatus === "paid" && form.paymentStatus !== "paid") {
      const res = await confirm({
        title: `Revert ${editingNumber} to Unpaid / Pending?`,
        description:
          "Changing a PAID invoice back to unpaid requires an audit reason. This note will be recorded in the invoice history.",
        confirmLabel: "Confirm Mark Unpaid",
        variant: "warning",
        requireReason: true,
        reasonLabel: "Reason for Marking Unpaid *",
        reasonPlaceholder: "e.g. Transfer reversed / wrong slip uploaded / cheque bounced...",
      });
      if (!res.confirmed) return;
      unpaidReason = res.reason;
    }

    setSaving(true);
    const saved = editingId
      ? await updateInvoice(editingId, { ...form, deliveryFeeLKR: liveDelivery, unpaidReason })
      : await createInvoice({ ...form, deliveryFeeLKR: liveDelivery });
    setSaving(false);
    if (saved) {
      setEditingId(saved.id);
      setEditingNumber(saved.invoiceNumber);
      setInitialPaymentStatus(saved.paymentStatus);
      setForm((prev) => ({
        ...prev,
        notes: saved.notes || "",
        items: saved.items.map((it) => ({ ...it })),
      }));
    }
  };

  const handleQuickMarkPaid = async (inv: Invoice) => {
    const res = await confirm({
      title: `Mark ${inv.invoiceNumber} as PAID?`,
      description: `Confirm you have verified payment of ${formatLKR(inv.totalLKR)} from ${
        inv.customerName
      }. The official PDF invoice and linked order will be marked PAID.`,
      confirmLabel: "Confirm & Mark PAID",
      variant: "success",
    });
    if (!res.confirmed) return;
    await updateInvoice(inv.id, { paymentStatus: "paid" });
  };

  const handleQuickMarkUnpaid = async (inv: Invoice) => {
    const res = await confirm({
      title: `Mark ${inv.invoiceNumber} as Unpaid?`,
      description: `This reverts ${inv.customerName}'s invoice (${formatLKR(
        inv.totalLKR
      )}) from PAID back to Payment Pending and logs your reason in the audit trail.`,
      confirmLabel: "Revert to Unpaid",
      variant: "warning",
      requireReason: true,
      reasonLabel: "Mandatory Reason *",
      reasonPlaceholder: "e.g. Payment slip failed verification / marked paid by mistake / refunded...",
    });
    if (!res.confirmed) return;
    await updateInvoice(inv.id, {
      paymentStatus: "pending",
      unpaidReason: res.reason,
    });
  };

  const handleDeleteInvoice = async (inv: Invoice) => {
    const res = await confirm({
      title: `Delete Invoice ${inv.invoiceNumber}?`,
      description: `This permanently deletes invoice ${inv.invoiceNumber} for ${inv.customerName} (${formatLKR(
        inv.totalLKR
      )}). This action cannot be undone.`,
      confirmLabel: "Delete Permanently",
      variant: "danger",
    });
    if (!res.confirmed) return;
    await deleteInvoice(inv.id);
  };

  const handleUploadSlip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlip(true);
    const uploaded = await uploadPaymentReceipt(file);
    setUploadingSlip(false);
    if (uploaded?.url) {
      setForm((prev) => ({
        ...prev,
        paymentReceiptUrl: uploaded.url,
        paymentStatus: prev.paymentStatus === "pending" ? "slip_uploaded" : prev.paymentStatus,
      }));
    }
    e.target.value = "";
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (tab === "verify" && inv.paymentStatus !== "slip_uploaded") return false;
      if (tab === "pending" && inv.paymentStatus !== "pending" && inv.paymentStatus !== "partial")
        return false;
      if (tab === "paid" && inv.paymentStatus !== "paid") return false;
      if (
        q &&
        !(
          inv.invoiceNumber.toLowerCase().includes(q) ||
          (inv.orderNumber || "").toLowerCase().includes(q) ||
          inv.customerName.toLowerCase().includes(q) ||
          inv.customerPhone.toLowerCase().includes(q) ||
          inv.items.some((i) => i.itemCode.toLowerCase().includes(q))
        )
      ) {
        return false;
      }
      return true;
    });
  }, [invoices, tab, search]);

  const stats = useMemo(() => {
    const paidTotal = invoices
      .filter((i) => i.paymentStatus === "paid")
      .reduce((s, i) => s + i.totalLKR, 0);
    const pendingTotal = invoices
      .filter((i) => i.paymentStatus !== "paid")
      .reduce((s, i) => s + i.totalLKR, 0);
    const verifyCount = invoices.filter((i) => i.paymentStatus === "slip_uploaded").length;
    return { paidTotal, pendingTotal, verifyCount, count: invoices.length };
  }, [invoices]);

  const badgeStyle = (st: PaymentStatus) => {
    if (st === "paid") return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (st === "slip_uploaded") return "bg-amber-100 text-amber-900 border-amber-300";
    if (st === "partial") return "bg-blue-100 text-blue-800 border-blue-200";
    return "bg-red-50 text-[#b91c1c] border-red-200";
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1a1a1a]">
            Invoices &amp; Billing Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#616161]">
            Edit order invoices, auto-pick catalog items by Item Code, request Super Admin price
            overrides, verify receipts, and export PAID / PENDING PDFs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreate()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4181f] hover:bg-[#b51218] px-4 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Invoice</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-[#616161]">Total Invoices</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#1a1a1a]">{stats.count}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-emerald-800">Collected (PAID)</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-900">
            {formatLKR(stats.paidTotal)}
          </div>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50/40 p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-[#b91c1c]">Pending Collection</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#b91c1c]">
            {formatLKR(stats.pendingTotal)}
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-amber-900">Slips to Verify</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-amber-900">
            {stats.verifyCount}
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-[#ebebeb] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1">
            {[
              { k: "all" as const, l: `All (${invoices.length})` },
              { k: "verify" as const, l: `Verify Slips (${stats.verifyCount})` },
              { k: "pending" as const, l: "Payment Pending" },
              { k: "paid" as const, l: "Paid Invoices" },
            ].map((t) => (
              <button
                key={t.k}
                type="button"
                onClick={() => setTab(t.k)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  tab === t.k ? "bg-[#1a1a1a] text-white" : "text-[#4a4a4a] hover:bg-[#f1f2f4]"
                }`}
              >
                {t.l}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Invoice #, Order #, phone, Item Code..."
              className="w-full rounded-lg border border-[#d4d4d4] bg-[#fafafa] py-1.5 pl-8 pr-3 text-xs focus:border-[#1a1a1a] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items (Codes)</th>
                <th className="py-3 px-4">Discount / Del.</th>
                <th className="py-3 px-4">Total (LKR)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f2f4] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No matching invoices found.
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#fafafa] transition">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-[#1a1a1a]">{inv.invoiceNumber}</div>
                      <div className="text-[10px] text-[#616161]">
                        {inv.orderNumber ? `Order ${inv.orderNumber}` : "Manual Invoice"} •{" "}
                        {formatShortDate(inv.createdAt)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#1a1a1a]">{inv.customerName}</div>
                      <div className="font-mono text-[11px] text-[#616161]">
                        {inv.customerPhone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {inv.items.slice(0, 3).map((it, idx) => (
                          <span
                            key={idx}
                            className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                            title={it.name}
                          >
                            #{it.itemCode || it.sku || "-"} ×{it.quantity}
                          </span>
                        ))}
                        {inv.items.length > 3 && (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                            +{inv.items.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] whitespace-nowrap">
                      {inv.discountLKR > 0 && (
                        <div className="text-emerald-700 font-bold">
                          Disc: -{formatLKR(inv.discountLKR)}
                        </div>
                      )}
                      <div className="text-slate-500">Del: {formatLKR(inv.deliveryFeeLKR)}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-[#1a1a1a] whitespace-nowrap">
                      {formatLKR(inv.totalLKR)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${badgeStyle(
                            inv.paymentStatus
                          )}`}
                        >
                          {inv.paymentStatus === "slip_uploaded"
                            ? "VERIFY SLIP"
                            : inv.paymentStatus === "paid"
                            ? "PAID"
                            : inv.paymentStatus === "partial"
                            ? "PARTIAL"
                            : "PENDING"}
                        </span>
                        {inv.paymentReceiptUrl && (
                          <a
                            href={getReceiptViewerUrl(inv.paymentReceiptUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:underline"
                          >
                            <Receipt className="h-3 w-3" /> View Slip
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {inv.paymentStatus !== "paid" ? (
                          <button
                            type="button"
                            onClick={() => handleQuickMarkPaid(inv)}
                            title="Confirm & Mark Paid"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Mark Paid</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickMarkUnpaid(inv)}
                            title="Revert to Unpaid (Reason Required)"
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 text-[11px] font-bold text-amber-900 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Unpaid</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(inv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#d4d4d4] bg-white hover:bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-[#1a1a1a] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <a
                          href={`/api/invoices/${inv.id}/pdf?download=1`}
                          title="Download Branded Invoice PDF"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteInvoice(inv)}
                          title="Delete Invoice"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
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

      {/* FULL EDITABLE BILLING & INVOICE STUDIO MODAL (Shifts Smoothly Left When Tablet Touch Numpad Opens) */}
      {editorOpen && (
        <div
          className={`fixed inset-0 z-[110] flex bg-black/65 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto transition-all duration-300 ${
            touchKeypadOpen
              ? touchTextPadOpen
                ? "items-start justify-start md:pl-3 md:pr-[340px] md:pb-[250px]"
                : "items-center justify-start md:pl-3 md:pr-[340px]"
              : "items-center justify-center"
          }`}
          onClick={() => setEditorOpen(false)}
        >
          <div
            className={`animate-fade-scale my-auto w-full overflow-hidden rounded-2xl bg-[#f1f2f4] shadow-2xl border border-[#d4d4d4] max-h-[94vh] flex flex-col transition-all duration-300 ${
              touchKeypadOpen ? "max-w-[1020px]" : "max-w-6xl"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dcdcdc] bg-white px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4181f] text-white">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1a1a1a]">
                    {editingId ? `Edit Invoice ${editingNumber}` : "Create New Customer Invoice"}
                  </h2>
                  <p className="text-[11px] text-[#616161]">
                    Auto-fetch catalog products by Item Code • Official prices are locked (override
                    requires Super Admin approval).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTouchKeypadOpen((v) => !v)}
                  className={`hidden md:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold transition cursor-pointer ${
                    touchKeypadOpen
                      ? "border-[#d4181f] bg-red-50 text-[#d4181f]"
                      : "border-[#d4d4d4] bg-slate-50 hover:bg-slate-100 text-[#1a1a1a]"
                  }`}
                  title="Toggle Tablet POS Touch Numpad"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>{touchKeypadOpen ? "Hide Pad" : "Touch Pad"}</span>
                </button>
                {editingId && (
                  <>
                    <a
                      href={`/api/invoices/${editingId}/pdf?download=1`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4181f] hover:bg-[#b51218] px-3 py-2 text-xs font-bold text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>
                        Download PDF ({form.paymentStatus === "paid" ? "PAID" : "PENDING"})
                      </span>
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        form.customerPhone.replace(/[^\d]/g, "").startsWith("0")
                          ? `94${form.customerPhone.replace(/[^\d]/g, "").slice(1)}`
                          : form.customerPhone || siteContent.whatsappNumber,
                        buildInvoiceWhatsAppMessage(
                          {
                            id: editingId,
                            invoiceNumber: editingNumber,
                            customerName: form.customerName,
                            customerPhone: form.customerPhone,
                            customerEmail: form.customerEmail,
                            customerAddress: form.customerAddress,
                            district: form.district,
                            deliveryMethod: form.deliveryMethod,
                            paymentMethod: form.paymentMethod,
                            paymentStatus: form.paymentStatus,
                            subtotalLKR: liveSubtotal,
                            discountType: form.discountType,
                            discountValue: form.discountValue,
                            discountLKR: liveDiscount,
                            deliveryFeeLKR: liveDelivery,
                            totalLKR: liveGrandTotal,
                            notes: form.notes,
                            items: form.items,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                          },
                          typeof window !== "undefined" ? window.location.origin : ""
                        )
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] px-3 py-2 text-xs font-bold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Send WhatsApp</span>
                    </a>
                  </>
                )}
                <button
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Editor Body */}
            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              {/* LEFT 8 COLS: Customer + Line Items */}
              <div className="lg:col-span-8 space-y-4">
                {/* 1. Customer Details + Existing Customer Lookup */}
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                      Customer Information (Auto-Saved to CRM)
                    </span>
                    {custLookupState.status === "existing" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        <UserCheck className="h-3 w-3" />
                        Existing Customer • {custLookupState.totalOrders} orders (
                        {formatLKR(custLookupState.totalSpentLKR)})
                      </span>
                    )}
                    {custLookupState.status === "new" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 border border-sky-200 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-800">
                        <UserPlus className="h-3 w-3" />
                        New Customer (Will be saved safely)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-[#303030]">
                        Mobile Number * (Check Existing)
                      </label>
                      <div className="mt-1 flex gap-1">
                        <input
                          required
                          type="tel"
                          value={form.customerPhone}
                          onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                          onBlur={(e) => handleCheckPhone(e.target.value)}
                          placeholder="077 123 4567"
                          className="w-full rounded-lg border border-[#d4d4d4] px-2.5 py-2 font-mono text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleCheckPhone(form.customerPhone)}
                          className="shrink-0 rounded-lg bg-[#1a1a1a] px-2.5 py-2 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Check
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[#303030]">Customer Name *</label>
                      <input
                        required
                        type="text"
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        placeholder="Full Name / Shop"
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[#303030]">Email (Optional)</label>
                      <input
                        type="email"
                        value={form.customerEmail || ""}
                        onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                        placeholder="email@example.com"
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-[#303030]">Delivery Address</label>
                      <input
                        type="text"
                        value={form.customerAddress}
                        onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
                        placeholder="Street Address, Town / Showroom Pickup"
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[#303030]">District</label>
                      <select
                        value={form.district}
                        onChange={(e) => setForm({ ...form, district: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs"
                      >
                        {SRI_LANKA_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Add Products by Item Code or Name (Auto-Suggest + Locked Catalog Price) */}
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                      Invoice Products &amp; Line Items ({form.items.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCustomRow((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#d4d4d4] bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-[#1a1a1a] cursor-pointer"
                    >
                      <Sparkles className="h-3 w-3 text-[#d4181f]" />
                      <span>+ Add Custom Item / Service</span>
                    </button>
                  </div>

                  {/* Quick Catalog Search Bar */}
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={prodQuery}
                      onChange={(e) => setProdQuery(e.target.value)}
                      placeholder="Type Item Code (e.g. 01209, 01257) or Product Name — auto-fetches official price..."
                      className="w-full rounded-lg border border-[#1a1a1a]/30 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-[#d4181f] focus:bg-white focus:outline-none"
                    />
                    {prodQuery.trim().length > 0 && (
                      <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl divide-y divide-slate-100">
                        {matchedProducts.length === 0 ? (
                          <div className="p-3 text-xs text-slate-500">
                            No catalog product matches &ldquo;{prodQuery}&rdquo;. Click &ldquo;+ Add
                            Custom Item / Service&rdquo; for non-catalog work.
                          </div>
                        ) : (
                          matchedProducts.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => addCatalogProduct(p)}
                              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-red-50/40 cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={p.images[0]}
                                  alt=""
                                  className="h-8 w-8 rounded border border-slate-200 object-contain bg-white p-0.5 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="rounded bg-[#d4181f] px-1.5 py-0.2 font-mono text-[10px] font-bold text-white shrink-0">
                                      #{p.itemCode || p.sku}
                                    </span>
                                    <span className="text-xs font-bold text-[#1a1a1a] truncate">
                                      {p.name}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-500">
                                    Stock: {p.stock} • {p.brand} • Official Price Locked
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-mono text-xs font-bold text-[#1a1a1a]">
                                  {formatLKR(p.priceLKR)}
                                </span>
                                <PackagePlus className="h-4 w-4 text-emerald-600" />
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Custom Line Item Form WITH Auto-Fetch Catalog Suggestions! */}
                  {showCustomRow && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3 space-y-2.5">
                      <div className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-3 sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-600">Code</label>
                          <input
                            type="text"
                            value={customItem.itemCode}
                            onChange={(e) =>
                              setCustomItem({ ...customItem, itemCode: e.target.value })
                            }
                            placeholder="01257 / SRV"
                            className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs"
                          />
                        </div>
                        <div className="col-span-9 sm:col-span-5">
                          <label className="text-[10px] font-bold text-slate-600">
                            Item / Service Name *
                          </label>
                          <input
                            type="text"
                            value={customItem.name}
                            onChange={(e) => setCustomItem({ ...customItem, name: e.target.value })}
                            placeholder="Type code or name to auto-suggest..."
                            className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-1">
                          <label className="text-[10px] font-bold text-slate-600">Qty</label>
                          <input
                            type="number"
                            min={1}
                            value={customItem.quantity}
                            onChange={(e) =>
                              setCustomItem({ ...customItem, quantity: Number(e.target.value) })
                            }
                            className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs"
                          />
                        </div>
                        <div className="col-span-5 sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-600">Price (LKR)</label>
                          <input
                            type="number"
                            min={0}
                            value={customItem.unitPriceLKR}
                            onChange={(e) =>
                              setCustomItem({
                                ...customItem,
                                unitPriceLKR: Number(e.target.value),
                              })
                            }
                            className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs"
                          />
                        </div>
                        <div className="col-span-3 sm:col-span-2">
                          <button
                            type="button"
                            onClick={addCustomLineItem}
                            className="w-full rounded-lg bg-[#1a1a1a] py-1.5 text-xs font-bold text-white cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      {/* Instant Auto-Suggest Catalog Matches when typing Code or Name */}
                      {customRowSuggestions.length > 0 && (
                        <div className="rounded-lg border border-emerald-200 bg-white overflow-hidden divide-y divide-slate-100">
                          <div className="bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 flex items-center justify-between">
                            <span>Matching Catalog Products Found — Click to Auto-Add with Official Price</span>
                            <span>{customRowSuggestions.length} match(es)</span>
                          </div>
                          {customRowSuggestions.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                addCatalogProduct(p);
                                setShowCustomRow(false);
                              }}
                              className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left hover:bg-emerald-50/50 cursor-pointer text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="rounded bg-[#d4181f] px-1.5 py-0.2 font-mono text-[10px] font-bold text-white shrink-0">
                                  #{p.itemCode}
                                </span>
                                <span className="font-bold text-[#1a1a1a] truncate">{p.name}</span>
                              </div>
                              <span className="inline-flex items-center gap-1.5 shrink-0 font-mono font-bold text-emerald-800">
                                {formatLKR(p.priceLKR)}
                                <PackagePlus className="h-3.5 w-3.5" />
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Price Lock Policy Strip */}
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                    <Lock className="h-3.5 w-3.5 text-[#d4181f] shrink-0" />
                    <span>
                      {isSuperAdmin ? (
                        <>
                          <strong>Super Admin Mode:</strong> Catalog prices are protected by
                          default. Click <strong>Override</strong> on any row to cut the actual
                          price and print a new approved price.
                        </>
                      ) : (
                        <>
                          <strong>Price Protection Active:</strong> Catalog product prices are
                          locked and cannot be typed manually. Click{" "}
                          <strong>Req. Override</strong> on a row to request Super Admin approval.
                        </>
                      )}
                    </span>
                  </div>

                  {/* Editable Items Table */}
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-[10px] font-bold uppercase text-slate-600">
                          <th className="py-2 px-2.5 w-20">Code</th>
                          <th className="py-2 px-2.5">Description</th>
                          <th className="py-2 px-2.5 w-16 text-center">Qty</th>
                          <th className="py-2 px-2.5 w-40 text-right">Unit Price (LKR)</th>
                          <th className="py-2 px-2.5 w-24 text-right">Total</th>
                          <th className="py-2 px-2 w-8"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {form.items.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400">
                              Search an Item Code above (e.g. 01209) to auto-add with official
                              pricing.
                            </td>
                          </tr>
                        ) : (
                          form.items.map((item, idx) => {
                            const isCatalogItem = Boolean(item.productId);
                            const hasOverride = Boolean(
                              item.originalPriceLKR &&
                                item.originalPriceLKR > 0 &&
                                item.originalPriceLKR !== item.unitPriceLKR
                            );
                            return (
                              <tr key={idx}>
                                <td className="p-2">
                                  {isCatalogItem ? (
                                    <span className="inline-block rounded bg-red-50 border border-red-200 px-1.5 py-1 font-mono text-[11px] font-bold text-[#d4181f]">
                                      {item.itemCode || item.sku}
                                    </span>
                                  ) : (
                                    <input
                                      type="text"
                                      value={item.itemCode}
                                      onChange={(e) =>
                                        updateItemField(idx, { itemCode: e.target.value })
                                      }
                                      className="w-full rounded border border-slate-200 px-1.5 py-1 font-mono text-[11px] font-bold text-[#d4181f]"
                                    />
                                  )}
                                </td>
                                <td className="p-2">
                                  {isCatalogItem ? (
                                    <div className="font-semibold text-[#1a1a1a] leading-snug">
                                      {item.name}
                                    </div>
                                  ) : (
                                    <input
                                      type="text"
                                      value={item.name}
                                      onChange={(e) =>
                                        updateItemField(idx, { name: e.target.value })
                                      }
                                      className="w-full rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-[#1a1a1a]"
                                    />
                                  )}
                                </td>
                                <td className="p-2">
                                  <input
                                    type="number"
                                    min={1}
                                    value={item.quantity}
                                    onChange={(e) =>
                                      updateItemField(idx, { quantity: Number(e.target.value) })
                                    }
                                    className="w-full rounded border border-slate-200 px-1.5 py-1 text-center font-mono text-xs font-bold"
                                  />
                                </td>
                                <td className="p-2 text-right">
                                  {isCatalogItem ? (
                                    <div className="flex flex-col items-end gap-1">
                                      <div className="flex items-center gap-1.5 font-mono">
                                        {hasOverride && item.originalPriceLKR && (
                                          <span className="text-[11px] text-slate-400 line-through">
                                            {formatLKR(item.originalPriceLKR)}
                                          </span>
                                        )}
                                        <span
                                          className={`font-bold ${
                                            hasOverride ? "text-[#d4181f]" : "text-[#1a1a1a]"
                                          }`}
                                        >
                                          {formatLKR(item.unitPriceLKR)}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => openPriceOverrideModal(idx)}
                                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                                          isSuperAdmin
                                            ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                                            : "bg-slate-100 text-slate-700 hover:bg-amber-100 hover:text-amber-900"
                                        }`}
                                      >
                                        {isSuperAdmin ? (
                                          <>
                                            <Crown className="h-2.5 w-2.5" />
                                            <span>Override</span>
                                          </>
                                        ) : (
                                          <>
                                            <Lock className="h-2.5 w-2.5" />
                                            <span>Req. Override</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  ) : (
                                    <input
                                      type="number"
                                      min={0}
                                      value={item.unitPriceLKR}
                                      onChange={(e) =>
                                        updateItemField(idx, {
                                          unitPriceLKR: Number(e.target.value),
                                        })
                                      }
                                      className="w-full rounded border border-slate-200 px-2 py-1 text-right font-mono text-xs"
                                    />
                                  )}
                                </td>
                                <td className="p-2 text-right font-mono font-bold text-[#1a1a1a] whitespace-nowrap">
                                  {formatLKR(item.quantity * item.unitPriceLKR)}
                                </td>
                                <td className="p-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => removeItem(idx)}
                                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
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
              </div>

              {/* RIGHT 4 COLS: Payment Status, Receipt, Discounts, Totals & Save */}
              <div className="lg:col-span-4 space-y-4">
                {/* Payment & Fulfillment Controls */}
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                    Payment Status &amp; Receipt
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#303030]">
                      Invoice Payment Stamp
                    </label>
                    <select
                      value={form.paymentStatus}
                      onChange={(e) =>
                        setForm({ ...form, paymentStatus: e.target.value as PaymentStatus })
                      }
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option value="pending">PAYMENT PENDING</option>
                      <option value="slip_uploaded">PENDING VERIFICATION (Slip Uploaded)</option>
                      <option value="partial">PARTIALLY PAID</option>
                      <option value="paid">PAID &amp; VERIFIED</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-[#303030]">Method</label>
                      <select
                        value={form.paymentMethod}
                        onChange={(e) =>
                          setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs font-semibold"
                      >
                        <option value="BANK_TRANSFER">Bank / Mobile</option>
                        <option value="COD">Cash / COD</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[#303030]">Fulfillment</label>
                      <select
                        value={form.deliveryMethod}
                        onChange={(e) => {
                          const m = e.target.value as "delivery" | "pickup";
                          setForm({
                            ...form,
                            deliveryMethod: m,
                            deliveryFeeLKR:
                              m === "pickup"
                                ? 0
                                : form.deliveryFeeLKR || siteContent.deliveryRates.negombo,
                          });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-2.5 py-2 text-xs font-semibold"
                      >
                        <option value="delivery">Delivery</option>
                        <option value="pickup">Negombo Pickup</option>
                      </select>
                    </div>
                  </div>

                  {/* Payment Slip Attachment — Uses ACL-Proof Signed Receipt Viewer */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-700">Payment Receipt</span>
                      {form.paymentReceiptUrl && (
                        <a
                          href={getReceiptViewerUrl(form.paymentReceiptUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#d4181f] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" /> Open Slip
                        </a>
                      )}
                    </div>
                    {form.paymentReceiptUrl &&
                      (isPdfReceiptUrl(form.paymentReceiptUrl) ? (
                        <a
                          href={getReceiptViewerUrl(form.paymentReceiptUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50/70 p-2.5 text-xs font-bold text-[#b91c1c] hover:bg-red-100/70 transition"
                        >
                          <FileText className="h-5 w-5 shrink-0" />
                          <span className="truncate">PDF Receipt Attached — Click to View</span>
                        </a>
                      ) : (
                        <img
                          src={getReceiptViewerUrl(form.paymentReceiptUrl)}
                          alt="Receipt preview"
                          className="h-24 w-full object-contain rounded border border-slate-200 bg-white"
                        />
                      ))}
                    <label className="block text-center rounded-lg border border-dashed border-slate-300 bg-white hover:border-[#1a1a1a] py-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                      {uploadingSlip
                        ? "Uploading..."
                        : form.paymentReceiptUrl
                        ? "Replace Receipt File"
                        : "Attach WhatsApp / Bank Receipt"}
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleUploadSlip}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Discounts, Delivery Fee & Totals */}
                <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                    Discounts, Delivery &amp; Total
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#303030]">Discount</label>
                    <div className="mt-1 flex gap-1.5">
                      <div className="inline-flex rounded-lg border border-[#d4d4d4] p-0.5 bg-slate-50 shrink-0">
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, discountType: "fixed" })}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            form.discountType === "fixed"
                              ? "bg-[#1a1a1a] text-white"
                              : "text-slate-600"
                          }`}
                        >
                          <Banknote className="h-3 w-3" /> Rs.
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, discountType: "percent" })}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            form.discountType === "percent"
                              ? "bg-[#1a1a1a] text-white"
                              : "text-slate-600"
                          }`}
                        >
                          <Percent className="h-3 w-3" /> %
                        </button>
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={form.discountType === "percent" ? 100 : undefined}
                        value={form.discountValue}
                        onChange={(e) =>
                          setForm({ ...form, discountValue: Number(e.target.value) })
                        }
                        className="w-full rounded-lg border border-[#d4d4d4] px-2.5 py-1.5 font-mono text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#303030]">
                      Delivery Charge (LKR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      disabled={form.deliveryMethod === "pickup"}
                      value={liveDelivery}
                      onChange={(e) =>
                        setForm({ ...form, deliveryFeeLKR: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] disabled:bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#303030]">
                      Invoice Notes (Printed on PDF)
                    </label>
                    <textarea
                      rows={2}
                      value={form.notes || ""}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Warranty terms, delivery date, wholesale remarks..."
                      className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  {/* Live Totals Box */}
                  <div className="rounded-xl bg-slate-900 p-3.5 text-white space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Subtotal</span>
                      <span className="font-mono">{formatLKR(liveSubtotal)}</span>
                    </div>
                    {liveDiscount > 0 && (
                      <div className="flex justify-between text-emerald-400 font-bold">
                        <span>
                          Discount
                          {form.discountType === "percent" ? ` (${form.discountValue}%)` : ""}
                        </span>
                        <span className="font-mono">-{formatLKR(liveDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-300">
                      <span>Delivery Charge</span>
                      <span className="font-mono">{formatLKR(liveDelivery)}</span>
                    </div>
                    <div className="flex justify-between border-t border-white/15 pt-2 text-base font-extrabold">
                      <span>Net Total</span>
                      <span className="font-mono text-amber-300">{formatLKR(liveGrandTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving || form.items.length === 0}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] disabled:opacity-50 py-3 text-xs font-bold text-white shadow-sm cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving Invoice...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>{editingId ? "Save Invoice Changes" : "Create & Save Invoice"}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRICE OVERRIDE / SUPER ADMIN APPROVAL REQUEST MODAL */}
      {overrideModal && (
        <div
          className={`fixed inset-0 z-[150] flex bg-black/65 p-4 backdrop-blur-[2px] transition-all duration-300 ${
            touchKeypadOpen
              ? "items-center justify-start md:pl-8 md:pr-[350px]"
              : "items-center justify-center"
          }`}
          onClick={() => setOverrideModal(null)}
        >
          <div
            className="animate-fade-scale w-full max-w-md rounded-2xl border border-amber-200 bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-amber-50/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                {isSuperAdmin ? (
                  <Crown className="h-4 w-4 text-amber-600" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-amber-700" />
                )}
                <h3 className="font-display text-sm font-extrabold text-[#1a1a1a]">
                  {isSuperAdmin
                    ? "Super Admin Direct Price Override"
                    : "Request Super Admin Price Override"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOverrideModal(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitPriceOverride} className="p-5 space-y-3.5 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-[#d4181f] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    #{overrideModal.item.itemCode || overrideModal.item.sku}
                  </span>
                  <span className="font-bold text-[#1a1a1a] truncate">
                    {overrideModal.item.name}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-slate-500">Actual Catalog Price:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {formatLKR(overrideModal.actualPriceLKR)}
                  </span>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#303030]">New Unit Price (LKR) *</label>
                <input
                  required
                  autoFocus
                  type="number"
                  min={0}
                  value={overrideModal.requestedPrice}
                  onChange={(e) =>
                    setOverrideModal({ ...overrideModal, requestedPrice: e.target.value, error: "" })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-bold focus:border-[#1a1a1a] focus:outline-none"
                />
                {Number(overrideModal.requestedPrice) > 0 &&
                  Number(overrideModal.requestedPrice) !== overrideModal.actualPriceLKR && (
                    <div className="mt-1.5 inline-flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-[11px]">
                      <span className="text-slate-500">Invoice &amp; PDF Display:</span>
                      <span className="font-mono text-slate-400 line-through">
                        {formatLKR(overrideModal.actualPriceLKR)}
                      </span>
                      <span className="font-mono font-extrabold text-[#d4181f]">
                        {formatLKR(Number(overrideModal.requestedPrice))}
                      </span>
                    </div>
                  )}
              </div>

              {!isSuperAdmin && (
                <div>
                  <label className="font-bold text-[#303030]">
                    Reason for Super Admin Approval *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={overrideModal.reason}
                    onChange={(e) =>
                      setOverrideModal({ ...overrideModal, reason: e.target.value, error: "" })
                    }
                    placeholder="e.g. Wholesale school bulk order special rate agreed with manager..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#1a1a1a] focus:outline-none"
                  />
                </div>
              )}

              {overrideModal.error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-[11px] font-semibold text-red-700">
                  {overrideModal.error}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOverrideModal(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={overrideModal.submitting}
                  className="rounded-xl bg-[#d4181f] hover:bg-[#b51218] disabled:opacity-50 px-5 py-2 font-bold text-white cursor-pointer"
                >
                  {overrideModal.submitting
                    ? "Processing..."
                    : isSuperAdmin
                    ? "Apply Price Override"
                    : "Submit for Super Admin Approval"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminInvoicesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading Billing Studio...</div>}>
      <AdminInvoicesContent />
    </Suspense>
  );
}
