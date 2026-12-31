import { DeliveryMethod, DeliveryRates, Invoice, Order, Product, ServiceInquiry } from "./types";

export const SRI_LANKA_DISTRICTS = [
  "Negombo / Gampaha",
  "Colombo",
  "Kalutara",
  "Kandy",
  "Galle",
  "Matara",
  "Kurunegala",
  "Puttalam",
  "Anuradhapura",
  "Jaffna",
  "Kegalle",
  "Ratnapura",
  "Badulla",
  "Matale",
  "Nuwara Eliya",
  "Batticaloa",
  "Trincomalee",
  "Ampara",
  "Hambantota",
  "Polonnaruwa",
] as const;

export function formatLKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-LK")}`;
}

export function getDiscountPercent(price: number, compareAt?: number): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

/**
 * Normalizes Sri Lankan phone numbers (e.g., "+94 72 202 2402", "072-202-2402", "722022402")
 * into a canonical 10-digit local format "0722022402" for reliable Existing Customer detection.
 */
export function normalizePhoneNumber(phone: string): string {
  const digits = (phone || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("94") && digits.length >= 11) {
    return `0${digits.slice(2, 11)}`;
  }
  if (digits.startsWith("0") && digits.length >= 10) {
    return digits.slice(0, 10);
  }
  if (digits.length === 9 && (digits.startsWith("7") || digits.startsWith("3") || digits.startsWith("1"))) {
    return `0${digits}`;
  }
  return digits;
}

/**
 * Strictly checks whether a district / delivery area is eligible for Cash on Delivery (Negombo area only).
 */
export function isNegomboCodArea(district: string): boolean {
  const lower = (district || "").toLowerCase();
  return lower.includes("negombo");
}

export function calculateDeliveryFee(
  district: string,
  method: DeliveryMethod,
  subtotalLKR: number,
  rates: DeliveryRates
): number {
  if (method === "pickup") return 0;
  if (
    rates.freeDeliveryEnabled === true &&
    rates.freeThreshold > 0 &&
    subtotalLKR >= rates.freeThreshold
  ) {
    return 0;
  }
  const lower = district.toLowerCase();
  if (lower.includes("negombo") || lower.includes("gampaha")) {
    return rates.negombo;
  }
  if (lower.includes("colombo")) {
    return rates.colombo;
  }
  return rates.islandWide;
}

export function estimateDeliveryETA(district: string, method: DeliveryMethod): string {
  if (method === "pickup") return "Ready in 30 mins at Deen Junction, Negombo";
  const lower = district.toLowerCase();
  if (lower.includes("negombo") || lower.includes("gampaha")) {
    return "Same-Day / Next-Day via Hands Holding Negombo Fleet";
  }
  if (lower.includes("colombo")) {
    return "Next-Day Express Delivery (24 Hours)";
  }
  return "1–3 Business Days Island-Wide Courier";
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(
  product: Product,
  quantity: number,
  district: string,
  deliveryMethod: DeliveryMethod
): string {
  const onRequest = Boolean(product.priceOnRequest);
  const total = product.priceLKR * quantity;
  return [
    `Hello Hands Holding! 👋`,
    onRequest
      ? `I would like to request the latest price & availability from your website:`
      : `I would like to order from your website:`,
    ``,
    `📦 *Product:* ${product.name}`,
    product.itemCode ? `🏷️ *Item Code:* ${product.itemCode}` : "",
    `🔖 *SKU:* ${product.sku}`,
    `🔢 *Quantity:* ${quantity}`,
    onRequest
      ? `💰 *Price:* Price on Request (Please quote)`
      : `💰 *Unit Price:* ${formatLKR(product.priceLKR)}`,
    onRequest ? "" : `🧾 *Items Subtotal:* ${formatLKR(total)}`,
    `🚚 *Delivery Option:* ${
      deliveryMethod === "pickup"
        ? "Negombo Store Pickup (156/1 Mirigama Rd — Free)"
        : `Delivery to ${district} (Delivery charges apply)`
    }`,
    ``,
    onRequest
      ? `Please share the confirmed price so I can proceed with payment/slip upload. Thank you!`
      : `Please confirm availability and delivery schedule. Thank you!`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function isPdfReceiptUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return clean.endsWith(".pdf") || clean.includes("/raw/upload/");
}

/**
 * Returns a safe, ACL-proof URL for viewing or sharing any uploaded receipt.
 * Routes Cloudinary PDF / raw files through our signed `/api/receipts/view` proxy
 * so customers and admins never hit Cloudinary's `401 deny or ACL failure`.
 */
export function getReceiptViewerUrl(
  url: string | null | undefined,
  options?: { download?: boolean; originUrl?: string }
): string {
  if (!url) return "";
  const needsProxy =
    url.includes("res.cloudinary.com/") &&
    (isPdfReceiptUrl(url) || options?.download);
  if (needsProxy) {
    const pathUrl = `/api/receipts/view?url=${encodeURIComponent(url)}${
      options?.download ? "&download=1" : ""
    }`;
    return options?.originUrl ? `${options.originUrl}${pathUrl}` : pathUrl;
  }
  if (url.startsWith("/") && options?.originUrl) {
    return `${options.originUrl}${url}`;
  }
  return url;
}

export function buildOrderWhatsAppMessage(
  order: Order,
  originUrl?: string
): string {
  const awaitingQuote =
    Boolean(order.isPriceRequest) &&
    (order.paymentStatus === "awaiting_quote" || order.orderStatus === "quote_requested");

  const itemLines = order.items
    .map((item, idx) => {
      const codeTag = item.itemCode ? `Code: ${item.itemCode}` : item.sku;
      if (awaitingQuote || item.priceOnRequest) {
        return `${idx + 1}. [${codeTag}] ${item.name} × ${item.quantity} — *Price on Request*`;
      }
      return `${idx + 1}. [${codeTag}] ${item.name} × ${item.quantity} — ${formatLKR(
        item.priceLKR * item.quantity
      )}`;
    })
    .join("\n");

  const quotePortalLink = originUrl ? `${originUrl}/quote/${order.orderNumber}` : "";

  if (awaitingQuote) {
    return [
      `Hello Hands Holding! 📋`,
      `Price Quote Request: *${order.orderNumber}*`,
      ``,
      `👤 *Customer:* ${order.customerName}`,
      `📞 *Mobile:* ${order.phone}`,
      `🚚 *Preferred Fulfillment:* ${
        order.deliveryMethod === "pickup"
          ? "Showroom Pickup (156/1 Mirigama Rd, Negombo)"
          : `Delivery to ${order.address}, ${order.city} (${order.district})`
      }`,
      order.deliveryDate ? `📅 *Preferred Date:* ${order.deliveryDate}` : "",
      ``,
      `*Requested Items:*`,
      itemLines,
      ``,
      `Please confirm the item prices & delivery charge so I can upload my payment slip and complete the order.`,
      quotePortalLink ? `🔗 *Quote & Slip Upload Link:* ${quotePortalLink}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  const statusLabel =
    order.paymentStatus === "paid"
      ? "PAID"
      : order.paymentStatus === "slip_uploaded"
      ? "PAYMENT PENDING VERIFICATION (Receipt Uploaded)"
      : "PAYMENT PENDING";

  const receiptLink = order.paymentReceiptUrl
    ? getReceiptViewerUrl(order.paymentReceiptUrl, { originUrl })
    : "";

  const invoicePdfLink =
    order.invoiceId && originUrl
      ? `${originUrl}/api/invoices/${order.invoiceId}/pdf`
      : "";

  return [
    `Hello Hands Holding! 🛍️`,
    `New Order: *${order.orderNumber}*`,
    order.invoiceNumber ? `🧾 *Invoice Ref:* ${order.invoiceNumber} (*${statusLabel}*)` : `📌 *Status:* ${statusLabel}`,
    ``,
    `👤 *Customer:* ${order.customerName}`,
    `📞 *Mobile:* ${order.phone}`,
    `🚚 *Fulfillment:* ${
      order.deliveryMethod === "pickup"
        ? "Showroom Pickup (156/1 Mirigama Rd, Negombo)"
        : `Delivery to ${order.address}, ${order.city} (${order.district})`
    }`,
    order.deliveryDate ? `📅 *Preferred Date:* ${order.deliveryDate}` : "",
    `💳 *Payment Method:* ${
      order.paymentMethod === "BANK_TRANSFER"
        ? "Online Bank / Mobile Transfer"
        : order.paymentMethod === "COD"
        ? "Cash on Delivery (Negombo Area)"
        : order.paymentMethod
    }`,
    ``,
    `*Ordered Items:*`,
    itemLines,
    ``,
    `Subtotal: ${formatLKR(order.subtotalLKR)}`,
    order.discountLKR > 0
      ? `Discount${order.promoCode ? ` (${order.promoCode})` : ""}: -${formatLKR(order.discountLKR)}`
      : "",
    `Delivery Charge: ${
      order.deliveryMethod === "pickup"
        ? "Rs. 0 (Showroom Pickup)"
        : order.deliveryFeeLKR === 0
        ? "FREE"
        : formatLKR(order.deliveryFeeLKR)
    }`,
    `✅ *Grand Total: ${formatLKR(order.totalLKR)}*`,
    ``,
    receiptLink ? `📎 *Payment Receipt Uploaded:* ${receiptLink}` : "",
    invoicePdfLink ? `📄 *Invoice PDF (${statusLabel}):* ${invoicePdfLink}` : "",
    quotePortalLink ? `🔗 *Order / Slip Portal:* ${quotePortalLink}` : "",
    order.paymentMethod === "BANK_TRANSFER" && !receiptLink
      ? `📎 *Note:* I will attach my bank/mobile transfer receipt right here for verification.`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildConfirmedQuoteWhatsAppMessage(
  order: Order,
  bankDetails: { bankName: string; branch: string; accountName: string; accountNumber: string },
  originUrl?: string
): string {
  const itemLines = order.items
    .map((item, idx) => {
      const codeTag = item.itemCode ? `Code: ${item.itemCode}` : item.sku;
      return `${idx + 1}. [${codeTag}] ${item.name} × ${item.quantity} = ${formatLKR(
        item.priceLKR * item.quantity
      )}`;
    })
    .join("\n");

  const quotePortalLink = originUrl ? `${originUrl}/quote/${order.orderNumber}` : "";
  const pdfLink =
    order.invoiceId && originUrl ? `${originUrl}/api/invoices/${order.invoiceId}/pdf` : "";

  return [
    `Hello ${order.customerName}! 👋`,
    `*HANDS HOLDING — CONFIRMED PRICE QUOTATION*`,
    `🔖 *Ref:* ${order.orderNumber}${order.invoiceNumber ? ` | *Invoice:* ${order.invoiceNumber}` : ""}`,
    ``,
    `*Confirmed Prices:*`,
    itemLines,
    ``,
    `Subtotal: ${formatLKR(order.subtotalLKR)}`,
    order.discountLKR > 0 ? `Discount: -${formatLKR(order.discountLKR)}` : "",
    `Delivery Charge: ${
      order.deliveryMethod === "pickup" ? "Rs. 0 (Showroom Pickup)" : formatLKR(order.deliveryFeeLKR)
    }`,
    `💰 *Total Payable: ${formatLKR(order.totalLKR)}*`,
    ``,
    `🏦 *Bank Transfer Details:*`,
    `${bankDetails.bankName} (${bankDetails.branch})`,
    `Account Name: ${bankDetails.accountName}`,
    `Account No: ${bankDetails.accountNumber}`,
    ``,
    quotePortalLink
      ? `📤 *Proceed & Upload Payment Slip Online:*\n${quotePortalLink}`
      : "",
    pdfLink ? `📄 *Download Official Quotation PDF:*\n${pdfLink}` : "",
    ``,
    `Thank you for choosing Hands Holding Negombo!`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildInvoiceWhatsAppMessage(invoice: Invoice, originUrl?: string): string {
  const statusLabel =
    invoice.paymentStatus === "paid"
      ? "PAID"
      : invoice.paymentStatus === "slip_uploaded"
      ? "PENDING VERIFICATION"
      : invoice.paymentStatus === "partial"
      ? "PARTIALLY PAID"
      : "PAYMENT PENDING";

  const lines = invoice.items
    .map(
      (item, idx) =>
        `${idx + 1}. [${item.itemCode || item.sku || "-"}] ${item.name} × ${item.quantity} = ${formatLKR(
          item.totalLKR
        )}`
    )
    .join("\n");

  const pdfLink = originUrl ? `${originUrl}/api/invoices/${invoice.id}/pdf` : "";

  return [
    `*HANDS HOLDING — OFFICIAL INVOICE*`,
    `🧾 *Invoice No:* ${invoice.invoiceNumber}`,
    `📌 *Payment Status:* ${statusLabel}`,
    ``,
    `👤 *Customer:* ${invoice.customerName}`,
    `📞 *Mobile:* ${invoice.customerPhone}`,
    `📍 *Address:* ${invoice.customerAddress} (${invoice.district})`,
    ``,
    `*Items:*`,
    lines,
    ``,
    `Subtotal: ${formatLKR(invoice.subtotalLKR)}`,
    invoice.discountLKR > 0 ? `Discount: -${formatLKR(invoice.discountLKR)}` : "",
    `Delivery Charge: ${formatLKR(invoice.deliveryFeeLKR)}`,
    `💰 *Total Payable: ${formatLKR(invoice.totalLKR)}*`,
    invoice.notes ? `📝 *Notes:* ${invoice.notes}` : "",
    ``,
    pdfLink ? `📄 *Download PDF Invoice:* ${pdfLink}` : "",
    `Thank you for choosing Hands Holding, Negombo!`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildServiceWhatsAppMessage(inquiry: ServiceInquiry): string {
  return [
    `Hello Hands Holding Technical Team! 🛠️`,
    `Service Request Reference: *${inquiry.ticketNumber}*`,
    ``,
    `🏢 *Customer / Company:* ${inquiry.companyName} (${inquiry.contactPerson})`,
    `⚙️ *Service:* ${inquiry.serviceType.replace(/_/g, " ")}`,
    `📋 *Request Type:* ${inquiry.requestType.replace(/_/g, " ")}`,
    `📍 *Location:* ${inquiry.projectLocation}`,
    inquiry.floorsOrCapacity ? `📐 *Specs / Units:* ${inquiry.floorsOrCapacity}` : "",
    `📝 *Details:* ${inquiry.details}`,
    ``,
    `Please arrange an inspection / service quotation.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-LK", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
