import { DeliveryMethod, DeliveryRates, Order, Product, ServiceInquiry } from "./types";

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

export function calculateDeliveryFee(
  district: string,
  method: DeliveryMethod,
  subtotalLKR: number,
  rates: DeliveryRates
): number {
  if (method === "pickup") return 0;
  if (subtotalLKR >= rates.freeThreshold && rates.freeThreshold > 0) return 0;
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
    return "Same-Day / Next-Day via Hands Holding Express";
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
  const total = product.priceLKR * quantity;
  return [
    `Hello Hands Holding! 👋`,
    `I would like to order from your website:`,
    ``,
    `📦 *Product:* ${product.name}`,
    `🔖 *SKU:* ${product.sku}`,
    `🔢 *Quantity:* ${quantity}`,
    `💰 *Unit Price:* ${formatLKR(product.priceLKR)}`,
    `🧾 *Estimated Total:* ${formatLKR(total)}`,
    `🚚 *Delivery Option:* ${
      deliveryMethod === "pickup"
        ? "Negombo Store Pickup (156/A Mirigama Rd)"
        : `Delivery to ${district}`
    }`,
    ``,
    `Please confirm availability and delivery schedule. Thank you!`,
  ].join("\n");
}

export function buildOrderWhatsAppMessage(order: Order): string {
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.sku}) × ${item.quantity} — ${formatLKR(
          item.priceLKR * item.quantity
        )}`
    )
    .join("\n");

  return [
    `Hello Hands Holding! 🛍️`,
    `New Order Confirmation: *${order.orderNumber}*`,
    ``,
    `👤 *Customer:* ${order.customerName}`,
    `📞 *Phone:* ${order.phone}`,
    `🚚 *Fulfillment:* ${
      order.deliveryMethod === "pickup"
        ? "Showroom Pickup (Deen Junction, Negombo)"
        : `Delivery to ${order.address}, ${order.city} (${order.district})`
    }`,
    order.deliveryDate ? `📅 *Preferred Date:* ${order.deliveryDate}` : "",
    `💳 *Payment:* ${order.paymentMethod.replace("_", " ")}`,
    ``,
    `*Ordered Items:*`,
    itemLines,
    ``,
    `Subtotal: ${formatLKR(order.subtotalLKR)}`,
    order.discountLKR > 0 ? `Discount (${order.promoCode}): -${formatLKR(order.discountLKR)}` : "",
    `Delivery: ${order.deliveryFeeLKR === 0 ? "FREE" : formatLKR(order.deliveryFeeLKR)}`,
    `✅ *Grand Total: ${formatLKR(order.totalLKR)}*`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildServiceWhatsAppMessage(inquiry: ServiceInquiry): string {
  return [
    `Hello Hands Holding Engineering Team! 🛠️`,
    `Service Inquiry Reference: *${inquiry.ticketNumber}*`,
    ``,
    `🏢 *Company / Name:* ${inquiry.companyName} (${inquiry.contactPerson})`,
    `🌍 *Region:* ${inquiry.region}`,
    `⚙️ *Service:* ${inquiry.serviceType.replace(/_/g, " ")}`,
    `📋 *Request Type:* ${inquiry.requestType.replace(/_/g, " ")}`,
    `📍 *Project Site:* ${inquiry.projectLocation}`,
    inquiry.floorsOrCapacity ? `📐 *Specs / Scale:* ${inquiry.floorsOrCapacity}` : "",
    `📝 *Details:* ${inquiry.details}`,
    ``,
    `Please arrange an engineering consultation / quotation.`,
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
