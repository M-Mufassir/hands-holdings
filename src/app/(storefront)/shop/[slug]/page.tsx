"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronRight,
  ShoppingCart,
  MessageCircle,
  Truck,
  Store,
  ShieldCheck,
  Check,
  Star,
  Plus,
  Minus,
  Zap,
  CheckCircle2,
  Package,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/storefront/ProductCard";
import {
  SRI_LANKA_DISTRICTS,
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  calculateDeliveryFee,
  estimateDeliveryETA,
  formatLKR,
  getDiscountPercent,
  isNegomboCodArea,
} from "@/lib/utils";
import { getCategoryBreadcrumb, resolveBadgeClass } from "@/lib/category-tree";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { products, categories, addToCart, siteContent, christmasPopup, submitOrder } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === params.slug),
    [products, params.slug]
  );

  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  const [district, setDistrict] = useState<string>("Negombo / Gampaha");
  const [showExpressForm, setShowExpressForm] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderNumber: string;
    invoiceId?: string;
  } | null>(null);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <Package className="mx-auto h-12 w-12 text-slate-500" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#0b0809]">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This item may have been moved or updated in our inventory.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-6 py-3 text-sm font-extrabold text-white shadow-md transition"
        >
          Back to Shop Catalog
        </Link>
      </div>
    );
  }

  const related = products
    .filter((p) => p.id !== product.id && p.status === "active")
    .sort(
      (a, b) =>
        Number(b.categorySlug === product.categorySlug) -
        Number(a.categorySlug === product.categorySlug)
    )
    .slice(0, 4);

  const isPriceOnRequest = Boolean(product.priceOnRequest);
  const offersLive = Boolean(christmasPopup.enabled);
  const rawBadge = product.badge || "";
  const isOfferBadge =
    rawBadge.toLowerCase().includes("offer") || rawBadge.toLowerCase().includes("christmas");
  const visibleBadge = isOfferBadge ? (offersLive && product.christmasDeal ? rawBadge : "") : rawBadge;
  const discountPct = isPriceOnRequest ? 0 : getDiscountPercent(product.priceLKR, product.compareAtLKR);
  const subtotal = isPriceOnRequest ? 0 : product.priceLKR * qty;
  const deliveryFee = calculateDeliveryFee(
    district,
    deliveryMethod,
    subtotal,
    siteContent.deliveryRates
  );

  const codAllowed = deliveryMethod === "pickup" || isNegomboCodArea(district);

  const handleWhatsAppOrder = async () => {
    setSubmitting(true);
    const res = await submitOrder({
      source: "whatsapp",
      customerName: customerName || "WhatsApp Product Customer",
      phone: phone || "Direct WhatsApp Chat",
      address:
        deliveryMethod === "pickup"
          ? "Negombo Showroom Pickup"
          : address || `${district} (WhatsApp Delivery)`,
      city: district.split(" / ")[0],
      district,
      deliveryMethod,
      deliveryDate: deliveryDate || undefined,
      paymentMethod: codAllowed ? "COD" : "BANK_TRANSFER",
      isPriceRequest: isPriceOnRequest,
      paymentStatus: isPriceOnRequest ? "awaiting_quote" : "pending",
      items: [
        {
          productId: product.id,
          itemCode: product.itemCode,
          sku: product.sku,
          name: product.name,
          image: product.images[0],
          priceLKR: isPriceOnRequest ? 0 : product.priceLKR,
          priceOnRequest: isPriceOnRequest,
          quantity: qty,
        },
      ],
      subtotalLKR: subtotal,
      discountLKR: 0,
      deliveryFeeLKR: deliveryFee,
      totalLKR: isPriceOnRequest ? 0 : subtotal + deliveryFee,
    });
    setSubmitting(false);

    const refNum = res.order?.orderNumber || "Pending";
    const msg = `${buildProductWhatsAppMessage(
      product,
      qty,
      district,
      deliveryMethod
    )}\n\nOrder Reference: *${refNum}*`;
    window.open(buildWhatsAppUrl(siteContent.whatsappNumber, msg), "_blank", "noopener,noreferrer");
    setSubmittedOrder({ orderNumber: refNum, invoiceId: res.invoice?.id });
  };

  const handleExpressOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || submitting) return;
    setSubmitting(true);
    const res = await submitOrder({
      source: "express",
      customerName: customerName.trim(),
      phone: phone.trim(),
      address:
        deliveryMethod === "pickup"
          ? "Negombo Showroom Pickup"
          : address.trim() || district,
      city: district.split(" / ")[0],
      district,
      deliveryMethod,
      deliveryDate: deliveryDate || undefined,
      paymentMethod: codAllowed ? "COD" : "BANK_TRANSFER",
      isPriceRequest: isPriceOnRequest,
      paymentStatus: isPriceOnRequest ? "awaiting_quote" : "pending",
      items: [
        {
          productId: product.id,
          itemCode: product.itemCode,
          sku: product.sku,
          name: product.name,
          image: product.images[0],
          priceLKR: isPriceOnRequest ? 0 : product.priceLKR,
          priceOnRequest: isPriceOnRequest,
          quantity: qty,
        },
      ],
      subtotalLKR: subtotal,
      discountLKR: 0,
      deliveryFeeLKR: deliveryFee,
      totalLKR: isPriceOnRequest ? 0 : subtotal + deliveryFee,
    });
    setSubmitting(false);
    if (res.ok && res.order) {
      setSubmittedOrder({ orderNumber: res.order.orderNumber, invoiceId: res.invoice?.id });
      setShowExpressForm(false);
    }
  };

  return (
    <div className="storefront-product-detail mx-auto max-w-[1800px] lg:px-8 px-3 sm:px-6 py-5 sm:py-10">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 mb-6">
        <Link href="/" className="hover:text-[#ff8b92] transition">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-[#ff8b92] transition">
          Shop
        </Link>
        {getCategoryBreadcrumb(categories, product.categorySlug).map((crumb) => (
          <React.Fragment key={crumb.id}>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/shop?category=${crumb.slug}`} className="hover:text-[#ff8b92] transition">
              {crumb.name}
            </Link>
          </React.Fragment>
        ))}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[#140c0e] font-semibold truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Product Top Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* High-Res Studio Gallery inside Dark-Titanium Hardware Frame */}
        <div className="lg:col-span-6 space-y-4">
          <div className="techno-card rounded-3xl p-3 sm:p-4">
            <div className="product-stage-bg border border-white/10 relative aspect-square overflow-hidden rounded-2xl p-4 sm:p-6">
              <OptimizedImage
                src={product.images[activeImage] || product.images[0]}
                alt={product.name}
                className="h-full w-full object-contain mix-blend-multiply"
              />
              {visibleBadge && (
                <span
                  className={`absolute left-4 top-4 rounded-xl px-3 py-1.5 text-xs font-bold uppercase tracking-wider shadow ${resolveBadgeClass(
                    visibleBadge,
                    siteContent.productSettings?.badges
                  )}`}
                >
                  {visibleBadge}
                </span>
              )}
              {discountPct > 0 && (
                <span className="absolute right-4 top-4 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#B01220] px-3 py-1.5 font-mono text-xs font-extrabold text-white shadow">
                  SAVE {discountPct}%
                </span>
              )}
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`View product image ${i + 1}`}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-[#1c1113] p-1.5 transition cursor-pointer ${
                    activeImage === i
                      ? "border-[#E11D2E] shadow-[0_0_18px_-5px_rgba(225,29,46,0.75)]"
                      : "border-white/10 hover:border-cyan-300/50"
                  }`}
                >
                  <OptimizedImage src={img} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Request Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              <span className="rounded-md bg-red-50 border border-red-200 px-2.5 py-1 uppercase tracking-wider text-[#B41C1C] font-bold">
                {product.brand}
              </span>
              {product.itemCode && (
                <span className="rounded-md bg-[#0b0d12] px-2.5 py-1 font-mono text-xs font-bold text-white">
                  ITEM CODE: {product.itemCode}
                </span>
              )}
              <span className="font-mono text-slate-500">SKU: {product.sku}</span>
              <span className="inline-flex items-center gap-1 text-amber-500">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <strong className="text-[#0b0d12]">{product.rating.toFixed(1)}</strong>
                <span className="text-slate-500">({product.reviewCount} verified)</span>
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#0b0d12] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {isPriceOnRequest ? (
                <div className="rounded-2xl border border-rose-300/25 bg-rose-500/10 px-4 py-3 space-y-0.5">
                  <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#9d1017]">
                    <span className="h-2 w-2 rounded-full bg-[#E11D2E]" />
                    <span>Price on Request</span>
                  </div>
                  <p className="text-[11px] font-medium text-[#554a4c]">
                    Add to Cart or submit a quick Request to Buy — our Negombo team will contact you
                    shortly via WhatsApp or phone call with confirmed pricing &amp; delivery.
                  </p>
                </div>
              ) : (
                <>
                  <span className="font-mono text-3xl sm:text-4xl font-extrabold text-[#0b0d12]">
                    {formatLKR(product.priceLKR)}
                  </span>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                    <>
                      <span className="font-mono text-lg text-slate-400 line-through">
                        {formatLKR(product.compareAtLKR)}
                      </span>
                      <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        You save {formatLKR(product.compareAtLKR - product.priceLKR)}
                      </span>
                    </>
                  )}
                </>
              )}
            </div>

            <p className="mt-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {product.description}
            </p>

            {/* Stock & Warranty */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700">
                <Check className="h-4 w-4" />
                {product.stock > 0
                  ? `In Stock (${product.stock} units available)`
                  : "Pre-Order Available"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#e2dcdc] px-3 py-1.5 text-xs font-bold text-[#251b1d]">
                <ShieldCheck className="h-4 w-4 text-[#D91A1A]" />
                {product.warranty}
              </span>
            </div>
          </div>

          {/* Delivery & Quantity Arrangement Box */}
          <div className="techno-card rounded-2xl p-5 space-y-4 lg:sticky lg:top-24 self-start">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Arrange Quantity &amp; Delivery
              </span>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-2 text-[#251b1d] hover:text-[#d71920] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[38px] text-center font-mono text-sm font-bold text-[#0b0d12]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="p-2 text-[#251b1d] hover:text-[#d71920] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeliveryMethod("delivery")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                  deliveryMethod === "delivery"
                    ? "border-[#D91A1A] bg-[#D91A1A] text-white"
                    : "border-[#e2dcdc] bg-white text-[#251b1d] hover:border-[#0e0809]"
                }`}
              >
                <Truck className="h-4 w-4" />
                <span>Island-Wide Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                  deliveryMethod === "pickup"
                    ? "border-[#D91A1A] bg-[#D91A1A] text-white"
                    : "border-[#e2dcdc] bg-white text-[#251b1d] hover:border-[#0e0809]"
                }`}
              >
                <Store className="h-4 w-4" />
                <span>Negombo Pickup</span>
              </button>
            </div>

            {deliveryMethod === "delivery" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0b0d12]"
                >
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs">
                  <span className="text-slate-500">Est. Shipping:</span>
                  <span className="font-mono font-bold text-[#0b0d12]">
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-600">FREE</span>
                    ) : (
                      formatLKR(deliveryFee)
                    )}
                  </span>
                </div>
              </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#D91A1A] shrink-0" />
              <span>{estimateDeliveryETA(district, deliveryMethod)}</span>
            </p>

            {/* Request Confirmation Feedback */}
            {submittedOrder && (
              <div className="rounded-2xl border border-emerald-300/20 bg-emerald-500/10 p-4 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-100 space-y-1.5">
                  <div className="font-bold text-sm text-emerald-100">
                    Request Received — Ref:{" "}
                    <span className="font-mono">{submittedOrder.orderNumber}</span>
                  </div>
                  <p>
                    Thank you! Your request has been sent to our Negombo desk. We will contact you
                    soon via WhatsApp or phone call to confirm pricing, payment &amp; delivery and
                    share your official invoice.
                  </p>
                </div>
              </div>
            )}

            {/* Quick Request-to-Buy Form inside Product Page */}
            {showExpressForm && (
              <form
                onSubmit={handleExpressOrderSubmit}
                className="rounded-2xl border border-rose-300/25 bg-rose-500/[0.08] p-4 space-y-3"
              >
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#9d1017]">
                  Quick Request to Buy — We Will Contact You Soon
                </div>
                <p className="text-[11px] text-[#554a4c] bg-[#f4f2f2] border border-[#e2dcdc] rounded-lg px-2.5 py-1.5">
                  No upfront payment required. Leave your details and our Negombo team will call or
                  WhatsApp you to confirm pricing &amp; arrange delivery.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#0b0d12] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone / WhatsApp Number *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#0b0d12] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                  />
                </div>
                {deliveryMethod === "delivery" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      required
                      type="text"
                      placeholder="Delivery Address *"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#0b0d12] placeholder:text-slate-400 focus:border-[#D91A1A] focus:outline-none"
                    />
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#0b0d12] focus:border-[#D91A1A] focus:outline-none"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 disabled:opacity-60 py-3 text-xs font-extrabold text-white transition cursor-pointer"
                >
                  {submitting ? "Submitting Request..." : "Submit Request to Buy"}
                </button>
              </form>
            )}

            {/* Primary Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => addToCart(product.id, qty, true)}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D2E] via-[#D91A2A] to-[#B01220] hover:from-[#ff2a3c] hover:to-[#D91A1A] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(225,29,46,0.6)] transition active:scale-[0.98] cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>
                  {isPriceOnRequest
                    ? `Add to Cart (${qty})`
                    : `Add to Cart • ${formatLKR(subtotal)}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowExpressForm((v) => !v)}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#120c0d] to-[#0b0809] hover:from-[#1c1113] hover:to-[#120c0d] text-white ring-1 ring-cyan-300/40 px-5 py-3.5 text-sm font-extrabold shadow-[0_10px_24px_-6px_rgba(11,8,9,0.6)] transition active:scale-[0.98] cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                <span>Request to Buy Now</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#059669] hover:from-[#22c55e] hover:to-[#10b981] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(22,163,74,0.5)] transition cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Request Directly on WhatsApp (SKU Pre-Filled)</span>
            </button>
          </div>

          {/* Technical Specifications */}
          {product.specs.length > 0 && (
            <div className="techno-card rounded-2xl overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 font-display text-sm font-bold text-[#0b0d12]">
                Technical Specifications
              </div>
              <div className="divide-y divide-slate-200">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-5 gap-3 px-5 py-3 text-xs sm:text-sm"
                  >
                    <span className="col-span-2 font-semibold text-slate-500">{spec.label}</span>
                    <span className="col-span-3 font-medium text-[#0b0d12]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-slate-200">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0b0d12] mb-5 sm:mb-6">
          Customers Also Requested
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
