import { prisma } from "./db";
import { deleteStoredMedia } from "./media-storage";
import {
  serializeOfferCampaign,
  serializePopup,
  serializeProduct,
} from "./serializers";
import { INITIAL_CHRISTMAS_POPUP } from "./seed-data";
import type { OfferCampaign, OfferPopupConfig, Product } from "./types";

export interface OfferCampaignInput {
  name?: string;
  status?: "active" | "paused" | "draft";
  showOverlayText?: boolean;
  badgeText?: string;
  title?: string;
  highlightText?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  endDate?: string;
  showCountdown?: boolean;
  bannerImage?: string;
  productIds?: string[];
}

export interface SyncedOfferState {
  offerCampaigns: OfferCampaign[];
  activeOffer: OfferCampaign | null;
  christmasPopup: OfferPopupConfig;
  products: Product[];
}

function normalizeProductIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  return Array.from(
    new Set(
      ids
        .map((id) => String(id || "").trim())
        .filter(Boolean)
    )
  );
}

/**
 * Ensures at least one OfferCampaign exists if the legacy OfferPopupConfig is present
 * (seamless first-run migration on existing SQLite / Turso databases).
 */
export async function ensureInitialOfferCampaign(): Promise<void> {
  const count = await prisma.offerCampaign.count();
  if (count > 0) return;

  const [popup, dealProducts] = await Promise.all([
    prisma.offerPopupConfig.findUnique({ where: { id: "default" } }),
    prisma.product.findMany({
      where: { christmasDeal: true },
      select: { id: true },
    }),
  ]);

  const base = popup ? serializePopup(popup) : INITIAL_CHRISTMAS_POPUP;
  const dealIds = dealProducts.map((p) => p.id);

  await prisma.offerCampaign.create({
    data: {
      id: "camp-default-offer",
      name: base.title || "Mega Electronics & Robotics Sale",
      status: base.enabled ? "active" : "paused",
      showOverlayText: base.showOverlayText,
      badgeText: base.badgeText,
      title: base.title,
      highlightText: base.highlightText,
      subtitle: base.subtitle,
      ctaText: base.ctaText,
      ctaLink: base.ctaLink || "/offers",
      endDate: base.endDate,
      showCountdown: base.showCountdown,
      bannerImage: base.bannerImage,
      productIdsJson: JSON.stringify(dealIds),
      lastUsedAt: new Date(),
    },
  });
}

/**
 * Atomically syncs the entire system (OfferPopupConfig + Product.christmasDeal flags)
 * strictly from the single currently "active" OfferCampaign.
 * When NO campaign is active (all paused/held/deleted), disables popup AND clears all offer deals globally.
 */
export async function syncActiveOfferState(): Promise<SyncedOfferState> {
  const campaigns = await prisma.offerCampaign.findMany({
    orderBy: [{ lastUsedAt: "desc" }, { updatedAt: "desc" }],
  });

  const activeCampaigns = campaigns.filter((c) => c.status === "active");
  const primaryActive = activeCampaigns[0] || null;

  // Enforce at most 1 active campaign
  if (activeCampaigns.length > 1) {
    const extraIds = activeCampaigns.slice(1).map((c) => c.id);
    await prisma.offerCampaign.updateMany({
      where: { id: { in: extraIds } },
      data: { status: "paused" },
    });
  }

  let savedPopup;
  if (primaryActive) {
    let productIds: string[] = [];
    try {
      productIds = normalizeProductIds(JSON.parse(primaryActive.productIdsJson));
    } catch {
      productIds = [];
    }

    savedPopup = await prisma.offerPopupConfig.upsert({
      where: { id: "default" },
      update: {
        enabled: true,
        showOverlayText: primaryActive.showOverlayText,
        badgeText: primaryActive.badgeText,
        title: primaryActive.title,
        highlightText: primaryActive.highlightText,
        subtitle: primaryActive.subtitle,
        ctaText: primaryActive.ctaText,
        ctaLink: primaryActive.ctaLink || "/offers",
        endDate: primaryActive.endDate,
        showCountdown: primaryActive.showCountdown,
        bannerImage: primaryActive.bannerImage,
      },
      create: {
        id: "default",
        enabled: true,
        showOverlayText: primaryActive.showOverlayText,
        badgeText: primaryActive.badgeText,
        title: primaryActive.title,
        highlightText: primaryActive.highlightText,
        subtitle: primaryActive.subtitle,
        ctaText: primaryActive.ctaText,
        ctaLink: primaryActive.ctaLink || "/offers",
        endDate: primaryActive.endDate,
        showCountdown: primaryActive.showCountdown,
        bannerImage: primaryActive.bannerImage,
      },
    });

    // Sync Product.christmasDeal exclusively to the active campaign's productIds
    if (productIds.length > 0) {
      await prisma.$transaction([
        prisma.product.updateMany({
          where: { id: { notIn: productIds }, christmasDeal: true },
          data: { christmasDeal: false },
        }),
        prisma.product.updateMany({
          where: { id: { in: productIds } },
          data: { christmasDeal: true },
        }),
      ]);
    } else {
      await prisma.product.updateMany({
        where: { christmasDeal: true },
        data: { christmasDeal: false },
      });
    }
  } else {
    // NO active campaign -> globally pause/disable all offers across the entire system
    const existingPopup = await prisma.offerPopupConfig.findUnique({ where: { id: "default" } });
    const fallback = existingPopup ? serializePopup(existingPopup) : INITIAL_CHRISTMAS_POPUP;

    savedPopup = await prisma.offerPopupConfig.upsert({
      where: { id: "default" },
      update: { enabled: false },
      create: {
        id: "default",
        ...fallback,
        enabled: false,
      },
    });

    await prisma.product.updateMany({
      where: { christmasDeal: true },
      data: { christmasDeal: false },
    });
  }

  const [freshCampaigns, freshProducts] = await Promise.all([
    prisma.offerCampaign.findMany({
      orderBy: [{ lastUsedAt: "desc" }, { updatedAt: "desc" }],
    }),
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  const serializedCampaigns = freshCampaigns.map(serializeOfferCampaign);
  const activeOffer = serializedCampaigns.find((c) => c.status === "active") || null;

  return {
    offerCampaigns: serializedCampaigns,
    activeOffer,
    christmasPopup: serializePopup(savedPopup),
    products: freshProducts.map(serializeProduct),
  };
}

export async function createOfferCampaignLive(
  input: OfferCampaignInput
): Promise<SyncedOfferState & { campaign: OfferCampaign }> {
  const activateNow = input.status === "active";
  const productIds = normalizeProductIds(input.productIds);

  if (activateNow) {
    await prisma.offerCampaign.updateMany({
      where: { status: "active" },
      data: { status: "paused" },
    });
  }

  const title = (input.title || input.name || "Seasonal Special Offer").trim();
  const name = (input.name || title).trim();
  const status = activateNow ? "active" : input.status === "draft" ? "draft" : "paused";

  const created = await prisma.offerCampaign.create({
    data: {
      name,
      status,
      showOverlayText: input.showOverlayText !== undefined ? Boolean(input.showOverlayText) : true,
      badgeText: (input.badgeText || "LIMITED-TIME SPECIAL OFFERS").trim(),
      title,
      highlightText: (input.highlightText || "").trim(),
      subtitle: (input.subtitle || "").trim(),
      ctaText: (input.ctaText || "Explore Special Offers").trim(),
      ctaLink: (input.ctaLink || "/offers").trim(),
      endDate: (input.endDate || "").trim(),
      showCountdown: input.showCountdown !== undefined ? Boolean(input.showCountdown) : true,
      bannerImage:
        (input.bannerImage || INITIAL_CHRISTMAS_POPUP.bannerImage).trim() ||
        INITIAL_CHRISTMAS_POPUP.bannerImage,
      productIdsJson: JSON.stringify(productIds),
      lastUsedAt: activateNow ? new Date() : null,
    },
  });

  const synced = await syncActiveOfferState();
  const serialized =
    synced.offerCampaigns.find((c) => c.id === created.id) || serializeOfferCampaign(created);

  return { ...synced, campaign: serialized };
}

export async function updateOfferCampaignLive(
  id: string,
  patch: OfferCampaignInput
): Promise<SyncedOfferState & { campaign: OfferCampaign }> {
  const existing = await prisma.offerCampaign.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Offer campaign not found.");
  }

  const activating = patch.status === "active" && existing.status !== "active";
  if (activating) {
    await prisma.offerCampaign.updateMany({
      where: { status: "active", id: { not: id } },
      data: { status: "paused" },
    });
  }

  const data: Record<string, unknown> = {};
  if (patch.name !== undefined) data.name = String(patch.name).trim() || existing.name;
  if (patch.status !== undefined) {
    data.status =
      patch.status === "active" || patch.status === "draft" ? patch.status : "paused";
  }
  if (patch.showOverlayText !== undefined) data.showOverlayText = Boolean(patch.showOverlayText);
  if (patch.badgeText !== undefined) data.badgeText = String(patch.badgeText);
  if (patch.title !== undefined) data.title = String(patch.title).trim();
  if (patch.highlightText !== undefined) data.highlightText = String(patch.highlightText);
  if (patch.subtitle !== undefined) data.subtitle = String(patch.subtitle);
  if (patch.ctaText !== undefined) data.ctaText = String(patch.ctaText);
  if (patch.ctaLink !== undefined) data.ctaLink = String(patch.ctaLink) || "/offers";
  if (patch.endDate !== undefined) data.endDate = String(patch.endDate);
  if (patch.showCountdown !== undefined) data.showCountdown = Boolean(patch.showCountdown);
  if (patch.bannerImage !== undefined) data.bannerImage = String(patch.bannerImage);
  if (patch.productIds !== undefined) {
    data.productIdsJson = JSON.stringify(normalizeProductIds(patch.productIds));
  }
  if (activating || patch.status === "active") {
    data.lastUsedAt = new Date();
  }

  const updated = await prisma.offerCampaign.update({
    where: { id },
    data,
  });

  const synced = await syncActiveOfferState();
  const serialized =
    synced.offerCampaigns.find((c) => c.id === updated.id) || serializeOfferCampaign(updated);

  return { ...synced, campaign: serialized };
}

export async function activateOfferCampaignLive(
  id: string
): Promise<SyncedOfferState & { campaign: OfferCampaign }> {
  const existing = await prisma.offerCampaign.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Offer campaign not found.");
  }

  await prisma.$transaction([
    prisma.offerCampaign.updateMany({
      where: { status: "active", id: { not: id } },
      data: { status: "paused" },
    }),
    prisma.offerCampaign.update({
      where: { id },
      data: {
        status: "active",
        lastUsedAt: new Date(),
      },
    }),
  ]);

  const synced = await syncActiveOfferState();
  const serialized =
    synced.offerCampaigns.find((c) => c.id === id) || serializeOfferCampaign(existing);

  return { ...synced, campaign: serialized };
}

export async function pauseOfferCampaignLive(id?: string): Promise<SyncedOfferState> {
  if (id) {
    const existing = await prisma.offerCampaign.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("Offer campaign not found.");
    }
    await prisma.offerCampaign.update({
      where: { id },
      data: {
        status: "paused",
        // Keep lastUsedAt populated so "Activate Last Used" remembers this campaign!
        lastUsedAt: existing.lastUsedAt || new Date(),
      },
    });
  } else {
    const activeOnes = await prisma.offerCampaign.findMany({ where: { status: "active" } });
    for (const c of activeOnes) {
      await prisma.offerCampaign.update({
        where: { id: c.id },
        data: {
          status: "paused",
          lastUsedAt: c.lastUsedAt || new Date(),
        },
      });
    }
  }

  return syncActiveOfferState();
}

export async function deleteOfferCampaignLive(
  id: string
): Promise<SyncedOfferState & { deletedCampaignId: string }> {
  const existing = await prisma.offerCampaign.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Offer campaign not found.");
  }

  await prisma.offerCampaign.delete({ where: { id } });

  // Clean up Cloudinary / uploaded banner only if not referenced by other campaigns or banners
  if (existing.bannerImage && !existing.bannerImage.startsWith("/images/")) {
    const [otherCampCount, otherBannerCount] = await Promise.all([
      prisma.offerCampaign.count({ where: { bannerImage: existing.bannerImage } }),
      prisma.promoBanner.count({ where: { image: existing.bannerImage } }),
    ]);
    if (otherCampCount === 0 && otherBannerCount === 0) {
      await deleteStoredMedia(existing.bannerImage);
    }
  }

  const synced = await syncActiveOfferState();
  return { ...synced, deletedCampaignId: id };
}
