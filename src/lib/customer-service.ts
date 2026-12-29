import { prisma } from "./db";
import { normalizePhoneNumber } from "./utils";

interface UpsertCustomerInput {
  name: string;
  phone: string;
  email?: string | null;
  address?: string;
  city?: string;
  district?: string;
  orderTotalLKR?: number;
  incrementOrderCount?: boolean;
}

/**
 * Safely finds or creates a Customer record keyed by normalized Sri Lankan mobile number.
 * Returns { customer, isExistingCustomer } so Admin & Orders immediately know if this is a returning customer.
 */
export async function upsertCustomerProfile(input: UpsertCustomerInput) {
  const normalizedPhone = normalizePhoneNumber(input.phone);
  if (!normalizedPhone) {
    return { customer: null, isExistingCustomer: false };
  }

  const existing = await prisma.customer.findUnique({
    where: { normalizedPhone },
  });

  if (existing) {
    const updated = await prisma.customer.update({
      where: { id: existing.id },
      data: {
        name: input.name?.trim() || existing.name,
        phone: input.phone?.trim() || existing.phone,
        email: input.email?.trim() || existing.email,
        address: input.address?.trim() || existing.address,
        city: input.city?.trim() || existing.city,
        district: input.district?.trim() || existing.district,
        totalOrders: input.incrementOrderCount
          ? existing.totalOrders + 1
          : existing.totalOrders,
        totalSpentLKR: input.orderTotalLKR
          ? existing.totalSpentLKR + Math.max(0, Math.round(input.orderTotalLKR))
          : existing.totalSpentLKR,
        lastOrderAt: input.incrementOrderCount ? new Date() : existing.lastOrderAt,
      },
    });
    return { customer: updated, isExistingCustomer: true };
  }

  const created = await prisma.customer.create({
    data: {
      name: input.name.trim(),
      phone: input.phone.trim(),
      normalizedPhone,
      email: input.email?.trim() || null,
      address: input.address?.trim() || "",
      city: input.city?.trim() || "",
      district: input.district?.trim() || "Negombo / Gampaha",
      totalOrders: input.incrementOrderCount ? 1 : 0,
      totalSpentLKR: input.orderTotalLKR ? Math.max(0, Math.round(input.orderTotalLKR)) : 0,
      lastOrderAt: input.incrementOrderCount ? new Date() : null,
    },
  });

  return { customer: created, isExistingCustomer: false };
}

export async function recalculateCustomerMetrics(customerId: string) {
  const [orders, standaloneInvoices] = await Promise.all([
    prisma.order.findMany({
      where: { customerId, orderStatus: { not: "cancelled" } },
      select: { totalLKR: true, createdAt: true },
    }),
    prisma.invoice.findMany({
      where: { customerId, orderId: null },
      select: { totalLKR: true, createdAt: true },
    }),
  ]);

  const allEntries = [...orders, ...standaloneInvoices];
  const totalOrders = allEntries.length;
  const totalSpentLKR = allEntries.reduce((sum, e) => sum + e.totalLKR, 0);
  const lastOrderAt =
    allEntries.length > 0
      ? new Date(Math.max(...allEntries.map((e) => e.createdAt.getTime())))
      : null;

  return prisma.customer.update({
    where: { id: customerId },
    data: { totalOrders, totalSpentLKR, lastOrderAt },
  });
}
