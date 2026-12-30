import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { serializeSiteSettings } from "@/lib/serializers";
import { INITIAL_SITE_CONTENT } from "@/lib/seed-data";
import type { BadgeColorTone, ProductBadgeOption, ProductSettingsConfig, ProductStatus } from "@/lib/types";

const VALID_TONES = new Set<BadgeColorTone>([
  "crimson",
  "obsidian",
  "amber",
  "indigo",
  "emerald",
  "violet",
]);

export async function PUT(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as Partial<ProductSettingsConfig>;
    const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const base = existing ? serializeSiteSettings(existing) : INITIAL_SITE_CONTENT;

    const cleanBadges: ProductBadgeOption[] = Array.isArray(body.badges)
      ? body.badges
          .map((b, idx) => ({
            id: String(b.id || `bdg-${Date.now()}-${idx}`),
            label: String(b.label || "").trim(),
            tone: VALID_TONES.has(b.tone) ? b.tone : ("obsidian" as BadgeColorTone),
            active: b.active !== undefined ? Boolean(b.active) : true,
          }))
          .filter((b) => b.label.length > 0)
      : base.productSettings.badges;

    const cleanWarranties = Array.isArray(body.warrantyPresets)
      ? body.warrantyPresets.map((w) => String(w || "").trim()).filter(Boolean)
      : base.productSettings.warrantyPresets;

    const cleanBrands = Array.isArray(body.brandPresets)
      ? body.brandPresets.map((b) => String(b || "").trim()).filter(Boolean)
      : base.productSettings.brandPresets;

    const nextSettings: ProductSettingsConfig = {
      badges: cleanBadges.length > 0 ? cleanBadges : INITIAL_SITE_CONTENT.productSettings.badges,
      warrantyPresets:
        cleanWarranties.length > 0
          ? cleanWarranties
          : INITIAL_SITE_CONTENT.productSettings.warrantyPresets,
      defaultWarranty:
        body.defaultWarranty !== undefined
          ? String(body.defaultWarranty).trim() || "1 Year Official Warranty"
          : base.productSettings.defaultWarranty,
      defaultSkuPrefix:
        body.defaultSkuPrefix !== undefined
          ? String(body.defaultSkuPrefix).trim().toUpperCase() || "HH-"
          : base.productSettings.defaultSkuPrefix,
      defaultStock:
        typeof body.defaultStock === "number" && Number.isFinite(body.defaultStock)
          ? Math.max(0, Math.round(body.defaultStock))
          : base.productSettings.defaultStock,
      defaultStatus:
        body.defaultStatus === "draft" || body.defaultStatus === "active"
          ? (body.defaultStatus as ProductStatus)
          : base.productSettings.defaultStatus,
      lowStockThreshold:
        typeof body.lowStockThreshold === "number" && Number.isFinite(body.lowStockThreshold)
          ? Math.max(0, Math.round(body.lowStockThreshold))
          : base.productSettings.lowStockThreshold,
      brandPresets:
        cleanBrands.length > 0 ? cleanBrands : INITIAL_SITE_CONTENT.productSettings.brandPresets,
    };

    const saved = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {
        productSettingsJson: JSON.stringify(nextSettings),
      },
      create: {
        id: "default",
        announcementEnabled: base.announcementEnabled,
        announcementText: base.announcementText,
        announcementCta: base.announcementCta,
        announcementLink: base.announcementLink,
        heroBadge: base.heroBadge,
        heroTitle: base.heroTitle,
        heroHighlight: base.heroHighlight,
        heroSubtitle: base.heroSubtitle,
        heroPrimaryCta: base.heroPrimaryCta,
        heroSecondaryCta: base.heroSecondaryCta,
        heroVideo: base.heroVideo,
        heroImage: base.heroImage,
        logoUrl: base.logoUrl,
        shopIntroTitle: base.shopIntroTitle,
        shopIntroBody: base.shopIntroBody,
        storeName: base.storeName,
        tagline: base.tagline,
        whatsappNumber: base.whatsappNumber,
        serviceWhatsappNumber: base.serviceWhatsappNumber,
        secondaryPhone: base.secondaryPhone,
        servicePhone: base.servicePhone,
        altMobile: base.altMobile,
        email: base.email,
        salesEmail: base.salesEmail,
        websiteUrl: base.websiteUrl,
        footerAbout: base.footerAbout,
        address: base.address,
        openingHours: base.openingHours,
        deliveryRatesJson: JSON.stringify(base.deliveryRates),
        bankDetailsJson: JSON.stringify(base.bankDetails),
        brandMarqueeJson: JSON.stringify(base.brandMarquee),
        socialLinksJson: JSON.stringify(base.socialLinks),
        invoiceConfigJson: JSON.stringify(base.invoiceConfig),
        mapCoordsJson: JSON.stringify(base.mapCoords),
        productSettingsJson: JSON.stringify(nextSettings),
      },
    });

    return NextResponse.json({ siteContent: serializeSiteSettings(saved) });
  } catch (err) {
    console.error("PUT /api/admin/product-settings error:", err);
    return NextResponse.json({ error: "Failed to save product settings." }, { status: 400 });
  }
}
