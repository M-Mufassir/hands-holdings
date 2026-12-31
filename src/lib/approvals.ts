import { prisma } from "./db";
import {
  serializeApproval,
  serializeBanner,
  serializeInvoice,
  serializePopup,
  serializeProduct,
  serializeSiteSettings,
} from "./serializers";
import { recalculateCustomerMetrics } from "./customer-service";
import {
  activateOfferCampaignLive,
  createOfferCampaignLive,
  deleteOfferCampaignLive,
  OfferCampaignInput,
  pauseOfferCampaignLive,
  updateOfferCampaignLive,
} from "./offer-service";
import { INITIAL_CHRISTMAS_POPUP, INITIAL_SITE_CONTENT } from "./seed-data";
import type { ApprovalActionType, ApprovalRequest } from "./types";

export async function createApprovalRequest(params: {
  actionType: ApprovalActionType;
  targetEntity: string;
  summary: string;
  payload: Record<string, unknown>;
  previous?: Record<string, unknown> | null;
  requestedBy: string;
}): Promise<ApprovalRequest> {
  const requestNumber = `APR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
  const created = await prisma.approvalRequest.create({
    data: {
      requestNumber,
      actionType: params.actionType,
      targetEntity: params.targetEntity,
      summary: params.summary,
      payloadJson: JSON.stringify(params.payload),
      previousJson: params.previous ? JSON.stringify(params.previous) : null,
      status: "pending",
      requestedBy: params.requestedBy,
    },
  });
  return serializeApproval(created);
}

/**
 * Applies a previously queued ApprovalRequest live into the database when Super Admin approves it.
 */
export async function applyApprovalRequest(
  approvalId: string,
  reviewerUsername: string,
  reviewNote?: string
) {
  const record = await prisma.approvalRequest.findUnique({ where: { id: approvalId } });
  if (!record) {
    throw new Error("Approval request not found.");
  }
  if (record.status !== "pending") {
    throw new Error(`Request is already ${record.status}.`);
  }

  const payload = JSON.parse(record.payloadJson) as Record<string, unknown>;
  let appliedResult: Record<string, unknown> = {};

  switch (record.actionType as ApprovalActionType) {
    case "OFFER_POPUP": {
      const existing = await prisma.offerPopupConfig.findUnique({ where: { id: "default" } });
      const base = existing ? serializePopup(existing) : INITIAL_CHRISTMAS_POPUP;
      const merged = {
        enabled: payload.enabled !== undefined ? Boolean(payload.enabled) : base.enabled,
        showOverlayText:
          payload.showOverlayText !== undefined
            ? Boolean(payload.showOverlayText)
            : base.showOverlayText,
        badgeText: payload.badgeText !== undefined ? String(payload.badgeText) : base.badgeText,
        title: payload.title !== undefined ? String(payload.title) : base.title,
        highlightText:
          payload.highlightText !== undefined
            ? String(payload.highlightText)
            : base.highlightText,
        subtitle: payload.subtitle !== undefined ? String(payload.subtitle) : base.subtitle,
        ctaText: payload.ctaText !== undefined ? String(payload.ctaText) : base.ctaText,
        ctaLink: payload.ctaLink !== undefined ? String(payload.ctaLink) : base.ctaLink,
        endDate: payload.endDate !== undefined ? String(payload.endDate) : base.endDate,
        showCountdown:
          payload.showCountdown !== undefined
            ? Boolean(payload.showCountdown)
            : base.showCountdown,
        bannerImage:
          payload.bannerImage !== undefined ? String(payload.bannerImage) : base.bannerImage,
      };
      const saved = await prisma.offerPopupConfig.upsert({
        where: { id: "default" },
        update: merged,
        create: { id: "default", ...merged },
      });
      appliedResult = { christmasPopup: serializePopup(saved) };
      break;
    }

    case "OFFER_PRODUCT": {
      const productId = String(payload.productId || "");
      const patch = (payload.patch || {}) as Record<string, unknown>;
      const data: Record<string, unknown> = {};
      if (patch.christmasDeal !== undefined) data.christmasDeal = Boolean(patch.christmasDeal);
      if (patch.badge !== undefined) data.badge = String(patch.badge);
      if (patch.priceLKR !== undefined) data.priceLKR = Math.max(0, Math.round(Number(patch.priceLKR)));
      if ("compareAtLKR" in patch) {
        data.compareAtLKR =
          patch.compareAtLKR && Number(patch.compareAtLKR) > 0
            ? Math.round(Number(patch.compareAtLKR))
            : null;
      }
      const updated = await prisma.product.update({ where: { id: productId }, data });
      appliedResult = { product: serializeProduct(updated) };
      break;
    }

    case "OFFER_CAMPAIGN_CREATE": {
      const synced = await createOfferCampaignLive(payload as unknown as OfferCampaignInput);
      appliedResult = {
        offerCampaigns: synced.offerCampaigns,
        christmasPopup: synced.christmasPopup,
        products: synced.products,
      };
      break;
    }

    case "OFFER_CAMPAIGN_UPDATE": {
      const campaignId = String(payload.campaignId || "");
      const patch = (payload.patch || {}) as OfferCampaignInput;
      const synced = await updateOfferCampaignLive(campaignId, patch);
      appliedResult = {
        offerCampaigns: synced.offerCampaigns,
        christmasPopup: synced.christmasPopup,
        products: synced.products,
      };
      break;
    }

    case "OFFER_CAMPAIGN_ACTIVATE": {
      const campaignId = String(payload.campaignId || "");
      const synced = await activateOfferCampaignLive(campaignId);
      appliedResult = {
        offerCampaigns: synced.offerCampaigns,
        christmasPopup: synced.christmasPopup,
        products: synced.products,
      };
      break;
    }

    case "OFFER_CAMPAIGN_PAUSE": {
      const campaignId = payload.campaignId ? String(payload.campaignId) : undefined;
      const synced = await pauseOfferCampaignLive(campaignId);
      appliedResult = {
        offerCampaigns: synced.offerCampaigns,
        christmasPopup: synced.christmasPopup,
        products: synced.products,
      };
      break;
    }

    case "OFFER_CAMPAIGN_DELETE": {
      const campaignId = String(payload.campaignId || "");
      const synced = await deleteOfferCampaignLive(campaignId);
      appliedResult = {
        offerCampaigns: synced.offerCampaigns,
        christmasPopup: synced.christmasPopup,
        products: synced.products,
      };
      break;
    }

    case "LOGO_BRANDING":
    case "SITE_SETTINGS":
    case "HERO_CONTENT":
    case "BRAND_MARQUEE":
    case "HOMEPAGE_DEPARTMENTS": {
      const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
      const base = existing ? serializeSiteSettings(existing) : INITIAL_SITE_CONTENT;
      const merged = {
        announcementEnabled:
          payload.announcementEnabled !== undefined
            ? Boolean(payload.announcementEnabled)
            : base.announcementEnabled,
        announcementText:
          payload.announcementText !== undefined
            ? String(payload.announcementText)
            : base.announcementText,
        announcementCta:
          payload.announcementCta !== undefined
            ? String(payload.announcementCta)
            : base.announcementCta,
        announcementLink:
          payload.announcementLink !== undefined
            ? String(payload.announcementLink)
            : base.announcementLink,
        heroBadge: payload.heroBadge !== undefined ? String(payload.heroBadge) : base.heroBadge,
        heroTitle: payload.heroTitle !== undefined ? String(payload.heroTitle) : base.heroTitle,
        heroHighlight:
          payload.heroHighlight !== undefined
            ? String(payload.heroHighlight)
            : base.heroHighlight,
        heroSubtitle:
          payload.heroSubtitle !== undefined ? String(payload.heroSubtitle) : base.heroSubtitle,
        heroPrimaryCta:
          payload.heroPrimaryCta !== undefined
            ? String(payload.heroPrimaryCta)
            : base.heroPrimaryCta,
        heroSecondaryCta:
          payload.heroSecondaryCta !== undefined
            ? String(payload.heroSecondaryCta)
            : base.heroSecondaryCta,
        heroVideo: payload.heroVideo !== undefined ? String(payload.heroVideo) : base.heroVideo,
        heroImage: payload.heroImage !== undefined ? String(payload.heroImage) : base.heroImage,
        logoUrl: payload.logoUrl !== undefined ? String(payload.logoUrl) : base.logoUrl,
        shopIntroTitle:
          payload.shopIntroTitle !== undefined
            ? String(payload.shopIntroTitle)
            : base.shopIntroTitle,
        shopIntroBody:
          payload.shopIntroBody !== undefined
            ? String(payload.shopIntroBody)
            : base.shopIntroBody,
        storeName: payload.storeName !== undefined ? String(payload.storeName) : base.storeName,
        tagline: payload.tagline !== undefined ? String(payload.tagline) : base.tagline,
        whatsappNumber:
          payload.whatsappNumber !== undefined
            ? String(payload.whatsappNumber)
            : base.whatsappNumber,
        serviceWhatsappNumber:
          payload.serviceWhatsappNumber !== undefined
            ? String(payload.serviceWhatsappNumber)
            : base.serviceWhatsappNumber,
        secondaryPhone:
          payload.secondaryPhone !== undefined
            ? String(payload.secondaryPhone)
            : base.secondaryPhone,
        servicePhone:
          payload.servicePhone !== undefined ? String(payload.servicePhone) : base.servicePhone,
        altMobile: payload.altMobile !== undefined ? String(payload.altMobile) : base.altMobile,
        email: payload.email !== undefined ? String(payload.email) : base.email,
        salesEmail:
          payload.salesEmail !== undefined ? String(payload.salesEmail) : base.salesEmail,
        websiteUrl:
          payload.websiteUrl !== undefined ? String(payload.websiteUrl) : base.websiteUrl,
        footerAbout:
          payload.footerAbout !== undefined ? String(payload.footerAbout) : base.footerAbout,
        address: payload.address !== undefined ? String(payload.address) : base.address,
        openingHours:
          payload.openingHours !== undefined ? String(payload.openingHours) : base.openingHours,
        deliveryRatesJson: JSON.stringify(payload.deliveryRates || base.deliveryRates),
        bankDetailsJson: JSON.stringify(payload.bankDetails || base.bankDetails),
        brandMarqueeJson: JSON.stringify(
          Array.isArray(payload.brandMarquee) ? payload.brandMarquee : base.brandMarquee
        ),
        socialLinksJson: JSON.stringify(payload.socialLinks || base.socialLinks),
        invoiceConfigJson: JSON.stringify(payload.invoiceConfig || base.invoiceConfig),
        mapCoordsJson: JSON.stringify(payload.mapCoords || base.mapCoords),
        productSettingsJson: JSON.stringify(payload.productSettings || base.productSettings),
        homepageDepartmentsJson: JSON.stringify(
          Array.isArray(payload.homepageDepartments)
            ? payload.homepageDepartments
            : base.homepageDepartments
        ),
        pageCopyJson: JSON.stringify(
          payload.pageCopy && typeof payload.pageCopy === "object"
            ? { ...base.pageCopy, ...(payload.pageCopy as Record<string, unknown>) }
            : base.pageCopy
        ),
      };
      const saved = await prisma.siteSettings.upsert({
        where: { id: "default" },
        update: merged,
        create: { id: "default", ...merged },
      });
      appliedResult = { siteContent: serializeSiteSettings(saved) };
      break;
    }

    case "PROMO_BANNER_CREATE": {
      const created = await prisma.promoBanner.create({
        data: {
          id: `ban-${Date.now()}`,
          tag: String(payload.tag || "FEATURED"),
          title: String(payload.title || "Promotional Banner").trim(),
          subtitle: String(payload.subtitle || ""),
          ctaText: String(payload.ctaText || "Explore Now"),
          ctaLink: String(payload.ctaLink || "/shop"),
          image: String(payload.image || "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530858/hands-holding/seed/banners/electrical-new-arrivals.webp"),
          active: payload.active !== undefined ? Boolean(payload.active) : true,
          position: String(payload.position || "mid_page"),
        },
      });
      appliedResult = { banner: serializeBanner(created) };
      break;
    }

    case "PROMO_BANNER_UPDATE": {
      const bannerId = String(payload.bannerId || "");
      const patch = (payload.patch || {}) as Record<string, unknown>;
      const updated = await prisma.promoBanner.update({
        where: { id: bannerId },
        data: {
          ...(patch.tag !== undefined ? { tag: String(patch.tag) } : {}),
          ...(patch.title !== undefined ? { title: String(patch.title) } : {}),
          ...(patch.subtitle !== undefined ? { subtitle: String(patch.subtitle) } : {}),
          ...(patch.ctaText !== undefined ? { ctaText: String(patch.ctaText) } : {}),
          ...(patch.ctaLink !== undefined ? { ctaLink: String(patch.ctaLink) } : {}),
          ...(patch.image !== undefined ? { image: String(patch.image) } : {}),
          ...(patch.active !== undefined ? { active: Boolean(patch.active) } : {}),
        },
      });
      appliedResult = { banner: serializeBanner(updated) };
      break;
    }

    case "PROMO_BANNER_DELETE": {
      const bannerId = String(payload.bannerId || "");
      await prisma.promoBanner.delete({ where: { id: bannerId } });
      appliedResult = { deletedBannerId: bannerId };
      break;
    }

    case "INVOICE_PRICE_OVERRIDE": {
      const invoiceId = String(payload.invoiceId || "");
      const itemId = payload.itemId ? String(payload.itemId) : null;
      const itemCode = String(payload.itemCode || "");
      const requestedPriceLKR = Math.max(0, Math.round(Number(payload.requestedPriceLKR) || 0));
      const actualPriceLKR = Math.max(0, Math.round(Number(payload.actualPriceLKR) || 0));

      const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: { items: true },
      });
      if (!invoice) {
        throw new Error("Target invoice no longer exists.");
      }

      const targetItem =
        (itemId ? invoice.items.find((it) => it.id === itemId) : undefined) ||
        invoice.items.find((it) => it.itemCode === itemCode);

      if (!targetItem) {
        throw new Error("Target line item was removed from the invoice.");
      }

      const origPrice = targetItem.originalPriceLKR ?? actualPriceLKR ?? targetItem.unitPriceLKR;
      const newLineTotal = targetItem.quantity * requestedPriceLKR;

      const updatedInvoice = await prisma.$transaction(async (tx) => {
        await tx.invoiceItem.update({
          where: { id: targetItem.id },
          data: {
            originalPriceLKR: origPrice !== requestedPriceLKR ? origPrice : null,
            unitPriceLKR: requestedPriceLKR,
            totalLKR: newLineTotal,
          },
        });

        const freshItems = await tx.invoiceItem.findMany({ where: { invoiceId } });
        const subtotalLKR = freshItems.reduce((sum, i) => sum + i.totalLKR, 0);
        const discountLKR =
          invoice.discountType === "percent"
            ? Math.min(
                subtotalLKR,
                Math.round((subtotalLKR * Math.min(100, invoice.discountValue)) / 100)
              )
            : Math.min(subtotalLKR, Math.round(invoice.discountValue));
        const totalLKR = Math.max(0, subtotalLKR - discountLKR + invoice.deliveryFeeLKR);

        const inv = await tx.invoice.update({
          where: { id: invoiceId },
          data: { subtotalLKR, discountLKR, totalLKR },
          include: { items: true, order: { select: { orderNumber: true } } },
        });

        if (inv.orderId) {
          await tx.order.update({
            where: { id: inv.orderId },
            data: { subtotalLKR, discountLKR, totalLKR },
          });
        }
        return inv;
      });

      if (updatedInvoice.customerId) {
        await recalculateCustomerMetrics(updatedInvoice.customerId);
      }

      appliedResult = { invoice: serializeInvoice(updatedInvoice) };
      break;
    }
  }

  const updatedApproval = await prisma.approvalRequest.update({
    where: { id: approvalId },
    data: {
      status: "approved",
      reviewedBy: reviewerUsername,
      reviewNote: reviewNote?.trim() || "Approved and published live.",
      reviewedAt: new Date(),
    },
  });

  return {
    approval: serializeApproval(updatedApproval),
    ...appliedResult,
  };
}
