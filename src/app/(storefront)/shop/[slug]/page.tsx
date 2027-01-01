"use client";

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
        <Package className="mx-auto h-12 w-12 text-slate-300" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#0d1117]">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This item may have been moved or updated in our inventory.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0d1117] px-6 py-3 text-sm font-bold text-white"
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
    <div className="mx-auto max-w-[1800px] lg:px-8 px-3 sm:px-6 py-5 sm:py-10">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-zinc-400 mb-6">
        <Link href="/" className="hover:text-white transition">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-white transition">
          Shop
        </Link>
        {getCategoryBreadcrumb(categories, product.categorySlug).map((crumb) => (
          <React.Fragment key={crumb.id}>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/shop?category=${crumb.slug}`} className="hover:text-white transition">
              {crumb.name}
            </Link>
          </React.Fragment>
        ))}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-white font-semibold truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Product Top Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Pure-White High-Res Studio Gallery Framed in Dark Glass */}
        <div className="lg:col-span-6 space-y-4">
          <div className="techno-card rounded-3xl p-3 sm:p-4">
            <div className="product-stage-bg relative aspect-square overflow-hidden rounded-2xl p-6">
              <img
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
                <span className="absolute right-4 top-4 rounded-xl bg-[#D91A1A] px-3 py-1.5 font-mono text-xs font-extrabold text-white">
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
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white p-1.5 transition cursor-pointer ${
                    activeImage === i
                      ? "border-[#D91A1A] shadow-[0_0_16px_-4px_rgba(217,26,26,0.7)]"
                      : "border-white/20 hover:border-white/50"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Request Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              <span className="rounded-md bg-[#D91A1A]/20 border border-[#D91A1A]/45 px-2.5 py-1 uppercase tracking-wider text-[#ff7a82] font-bold">
                {product.brand}
              </span>
              {product.itemCode && (
                <span className="rounded-md bg-white/10 border border-white/15 px-2.5 py-1 font-mono text-xs font-bold text-white">
                  ITEM CODE: {product.itemCode}
                </span>
              )}
              <span className="font-mono text-zinc-400">SKU: {product.sku}</span>
              <span className="inline-flex items-center gap-1 text-amber-400">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
                <strong className="text-white">{product.rating.toFixed(1)}</strong>
                <span className="text-zinc-400">({product.reviewCount} verified)</span>
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {isPriceOnRequest ? (
                <div className="rounded-2xl border border-amber-400/35 bg-amber-400/12 px-4 py-3 space-y-0.5">
                  <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-300">
                    <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                    <span>Price on Request</span>
                  </div>
                  <p className="text-[11px] font-medium text-amber-100/85">
                    Add to Cart or submit a quick Request to Buy — our Negombo team will contact you
                    shortly via WhatsApp or phone call with confirmed pricing &amp; delivery.
                  </p>
                </div>
              ) : (
                <>
                  <span className="font-mono text-3xl sm:text-4xl font-extrabold text-white">
                    {formatLKR(product.priceLKR)}
                  </span>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                    <>
                      <span className="font-mono text-lg text-zinc-500 line-through">
                        {formatLKR(product.compareAtLKR)}
                      </span>
                      <span className="rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 text-xs font-bold text-emerald-300">
                        You save {formatLKR(product.compareAtLKR - product.priceLKR)}
                      </span>
                    </>
                  )}
                </>
              )}
            </div>

            <p className="mt-4 text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
              {product.description}
            </p>

            {/* Stock & Warranty */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3 py-1.5 text-xs font-bold text-emerald-300">
                <Check className="h-4 w-4" />
                {product.stock > 0
                  ? `In Stock (${product.stock} units available)`
                  : "Pre-Order Available"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] border border-white/14 px-3 py-1.5 text-xs font-bold text-zinc-200">
                <ShieldCheck className="h-4 w-4 text-[#ff5a63]" />
                {product.warranty}
              </span>
            </div>
          </div>

          {/* Delivery & Quantity Arrangement Box */}
          <div className="techno-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                Arrange Quantity &amp; Delivery
              </span>
              <div className="inline-flex items-center rounded-xl border border-white/14 bg-black/50">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-2 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[38px] text-center font-mono text-sm font-bold text-white">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="p-2 text-zinc-300 hover:text-white cursor-pointer"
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
                    : "border-white/14 bg-white/[0.05] text-zinc-300 hover:text-white"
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
                    : "border-white/14 bg-white/[0.05] text-zinc-300 hover:text-white"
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
                  className="rounded-xl border border-white/14 bg-[#0b0d12] px-3 py-2.5 text-xs font-semibold text-white"
                >
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between rounded-xl bg-black/45 border border-white/12 px-3.5 py-2.5 text-xs">
                  <span className="text-zinc-400">Est. Shipping:</span>
                  <span className="font-mono font-bold text-white">
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-400">FREE</span>
                    ) : (
                      formatLKR(deliveryFee)
                    )}
                  </span>
                </div>
              </div>
            )}

            <p className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#ff5a63] shrink-0" />
              <span>{estimateDeliveryETA(district, deliveryMethod)}</span>
            </p>

            {/* Request Confirmation Feedback */}
            {submittedOrder && (
              <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/12 p-4 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-100 space-y-1.5">
                  <div className="font-bold text-sm text-white">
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
                className="rounded-2xl border border-[#D91A1A]/45 bg-[#D91A1A]/10 p-4 space-y-3"
              >
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#ff8b92]">
                  Quick Request to Buy — We Will Contact You Soon
                </div>
                <p className="text-[11px] text-zinc-300 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5">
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
                    className="rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone / WhatsApp Number *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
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
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#D91A1A] focus:outline-none"
                    />
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white focus:border-[#D91A1A] focus:outline-none"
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
                className="flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#D91A1A] px-5 py-3.5 text-sm font-extrabold text-[#08090c] hover:text-white transition cursor-pointer"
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
                className="flex items-center justify-center gap-2 rounded-xl border border-[#D91A1A]/75 bg-[#D91A1A]/15 hover:bg-[#D91A1A] text-white px-5 py-3.5 text-sm font-bold transition cursor-pointer"
              >
                <Zap className="h-4 w-4 text-[#ff6b72]" />
                <span>Request to Buy Now</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white shadow-md transition cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Request Directly on WhatsApp (SKU Pre-Filled)</span>
            </button>
          </div>

          {/* Technical Specifications */}
          {product.specs.length > 0 && (
            <div className="techno-card rounded-2xl overflow-hidden">
              <div className="border-b border-white/10 bg-white/[0.05] px-5 py-3.5 font-display text-sm font-bold text-white">
                Technical Specifications
              </div>
              <div className="divide-y divide-white/8">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-5 gap-3 px-5 py-3 text-xs sm:text-sm"
                  >
                    <span className="col-span-2 font-semibold text-zinc-400">{spec.label}</span>
                    <span className="col-span-3 font-medium text-white">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-white/10">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mb-5 sm:mb-6">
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
