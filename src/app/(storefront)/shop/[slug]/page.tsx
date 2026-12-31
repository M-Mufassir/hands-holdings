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
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 mb-6">
        <Link href="/" className="hover:text-[#0d1117]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-[#0d1117]">
          Shop
        </Link>
        {getCategoryBreadcrumb(categories, product.categorySlug).map((crumb) => (
          <React.Fragment key={crumb.id}>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/shop?category=${crumb.slug}`}
              className="hover:text-[#0d1117]"
            >
              {crumb.name}
            </Link>
          </React.Fragment>
        ))}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[#0d1117] font-semibold truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Product Top Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="techno-card product-stage-bg relative aspect-square overflow-hidden rounded-3xl p-6">
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={product.name}
              className="h-full w-full object-contain"
            />
            {visibleBadge && (
              <span
                className={`absolute left-5 top-5 rounded-xl px-3 py-1.5 text-xs font-bold uppercase tracking-wider shadow ${resolveBadgeClass(
                  visibleBadge,
                  siteContent.productSettings?.badges
                )}`}
              >
                {visibleBadge}
              </span>
            )}
            {discountPct > 0 && (
              <span className="absolute right-5 top-5 rounded-xl bg-[#0d1117] px-3 py-1.5 font-mono text-xs font-bold text-white">
                SAVE {discountPct}%
              </span>
            )}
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
                      ? "border-[#d4181f] shadow-sm"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Order Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              <span className="rounded-md bg-red-50 px-2.5 py-1 uppercase tracking-wider text-[#d4181f] font-bold">
                {product.brand}
              </span>
              {product.itemCode && (
                <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                  ITEM CODE: {product.itemCode}
                </span>
              )}
              <span className="font-mono text-slate-500">SKU: {product.sku}</span>
              <span className="inline-flex items-center gap-1 text-amber-500">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
                <strong className="text-slate-800">{product.rating.toFixed(1)}</strong>
                <span className="text-slate-400">({product.reviewCount} verified)</span>
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#0d1117] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {isPriceOnRequest ? (
                <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 px-4 py-2.5 space-y-0.5">
                  <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-950">
                    <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                    <span>Price on Request</span>
                  </div>
                  <p className="text-[11px] font-medium text-amber-900/90">
                    Submit a quick quote request — Hands Holding confirms exact pricing &amp; sends
                    your online slip upload link.
                  </p>
                </div>
              ) : (
                <>
                  <span className="font-mono text-3xl sm:text-4xl font-extrabold text-[#0d1117]">
                    {formatLKR(product.priceLKR)}
                  </span>
                  {product.compareAtLKR && product.compareAtLKR > product.priceLKR && (
                    <>
                      <span className="font-mono text-lg text-slate-400 line-through">
                        {formatLKR(product.compareAtLKR)}
                      </span>
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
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
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">
                <ShieldCheck className="h-4 w-4 text-[#d4181f]" />
                {product.warranty}
              </span>
            </div>
          </div>

          {/* Delivery & Quantity Arrangement Box */}
          <div className="techno-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Arrange Quantity &amp; Delivery
              </span>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-2 text-slate-600 hover:text-black cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[38px] text-center font-mono text-sm font-bold">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="p-2 text-slate-600 hover:text-black cursor-pointer"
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
                    ? "border-[#0d1117] bg-[#0d1117] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700"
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
                    ? "border-[#0d1117] bg-[#0d1117] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700"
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
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800"
                >
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs">
                  <span className="text-slate-500">Shipping:</span>
                  <span className="font-mono font-bold text-[#0d1117]">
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
              <Truck className="h-3.5 w-3.5 text-[#d4181f] shrink-0" />
              <span>
                {estimateDeliveryETA(district, deliveryMethod)} •{" "}
                <strong className="text-slate-700">COD available in Negombo area only</strong>
              </span>
            </p>

            {/* Order Confirmation Feedback */}
            {submittedOrder && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900 space-y-2">
                  <div className="font-bold text-sm">
                    {isPriceOnRequest ? "Price Request Logged: " : "Order Request Logged: "}
                    <span className="font-mono">{submittedOrder.orderNumber}</span>
                  </div>
                  <p>
                    {isPriceOnRequest
                      ? "Your price request is now in our Admin queue. Once we confirm the exact price, open your personal Quote Portal below to upload your payment slip or confirm delivery."
                      : "Your order has been received by our Negombo dispatch team. An invoice (Payment Pending) has been generated for your records."}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/quote/${submittedOrder.orderNumber}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d1117] hover:bg-[#d4181f] px-3 py-1.5 text-xs font-bold text-white transition"
                    >
                      {isPriceOnRequest ? "Open Quote & Slip Portal →" : "Track Order & Slip →"}
                    </Link>
                    {!isPriceOnRequest && submittedOrder.invoiceId && (
                      <a
                        href={`/api/invoices/${submittedOrder.invoiceId}/pdf?download=1`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4181f] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Download Invoice PDF (Payment Pending)
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Express Order Drawer inside Product Page */}
            {showExpressForm && (
              <form
                onSubmit={handleExpressOrderSubmit}
                className="rounded-2xl border border-[#d4181f]/30 bg-red-50/40 p-4 space-y-3"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[#d4181f]">
                  {isPriceOnRequest
                    ? "Instant Price Request (Admin Confirms Price → Upload Slip)"
                    : codAllowed
                    ? "Direct Express Order — COD (Negombo Area)"
                    : "Direct Express Order — Bank Transfer (COD is Negombo Only)"}
                </div>
                {!codAllowed && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    Cash on Delivery is available only in the Negombo area. For {district}, please
                    use full Checkout to upload your bank/mobile transfer slip, or submit here to
                    receive a Pending Invoice PDF.
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs focus:border-[#0d1117] focus:outline-none"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone / WhatsApp Number *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs focus:border-[#0d1117] focus:outline-none"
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
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs focus:border-[#0d1117] focus:outline-none"
                    />
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs focus:border-[#0d1117] focus:outline-none"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#d4181f] hover:bg-[#b51218] disabled:opacity-60 py-3 text-xs font-bold text-white transition cursor-pointer"
                >
                  {submitting
                    ? "Submitting..."
                    : isPriceOnRequest
                    ? "Submit Official Price Request (No Payment Required Now)"
                    : `${codAllowed ? "Confirm COD Order" : "Confirm Bank Transfer Order"} • Total ${formatLKR(
                        subtotal + deliveryFee
                      )}`}
                </button>
              </form>
            )}

            {/* Primary Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => addToCart(product.id, qty, true)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0d1117] hover:bg-[#1e293b] px-5 py-3.5 text-sm font-bold text-white transition cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>
                  {isPriceOnRequest
                    ? `Add to Quote Cart (${qty})`
                    : `Add to Cart • ${formatLKR(subtotal)}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowExpressForm((v) => !v)}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#d4181f] bg-red-50/40 hover:bg-[#d4181f] text-[#d4181f] hover:text-white px-5 py-3.5 text-sm font-bold transition cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                <span>{isPriceOnRequest ? "Instant Price Request" : "Quick Order & Delivery"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/15 transition cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Order Directly on WhatsApp (SKU Pre-Filled)</span>
            </button>
          </div>

          {/* Technical Specifications */}
          {product.specs.length > 0 && (
            <div className="techno-card rounded-2xl overflow-hidden">
              <div className="border-b border-slate-300/70 bg-slate-200/60 px-5 py-3.5 font-display text-sm font-bold text-[#0a0e16]">
                Technical Specifications
              </div>
              <div className="divide-y divide-slate-100">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-5 gap-3 px-5 py-3 text-xs sm:text-sm"
                  >
                    <span className="col-span-2 font-semibold text-slate-500">
                      {spec.label}
                    </span>
                    <span className="col-span-3 font-medium text-[#0d1117]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-slate-200">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0d1117] mb-5 sm:mb-6">
          Customers Also Ordered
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
