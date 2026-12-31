import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession, isSuperAdmin } from "@/lib/auth";
import { createApprovalRequest } from "@/lib/approvals";
import { serializeSiteSettings } from "@/lib/serializers";
import { INITIAL_SITE_CONTENT } from "@/lib/seed-data";
import type { ApprovalActionType } from "@/lib/types";

export async function PUT(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const base = existing ? serializeSiteSettings(existing) : INITIAL_SITE_CONTENT;

    const mergedObj = {
      announcementEnabled:
        body.announcementEnabled !== undefined
          ? Boolean(body.announcementEnabled)
          : base.announcementEnabled,
      announcementText:
        body.announcementText !== undefined ? String(body.announcementText) : base.announcementText,
      announcementCta:
        body.announcementCta !== undefined ? String(body.announcementCta) : base.announcementCta,
      announcementLink:
        body.announcementLink !== undefined ? String(body.announcementLink) : base.announcementLink,
      heroBadge: body.heroBadge !== undefined ? String(body.heroBadge) : base.heroBadge,
      heroTitle: body.heroTitle !== undefined ? String(body.heroTitle) : base.heroTitle,
      heroHighlight:
        body.heroHighlight !== undefined ? String(body.heroHighlight) : base.heroHighlight,
      heroSubtitle:
        body.heroSubtitle !== undefined ? String(body.heroSubtitle) : base.heroSubtitle,
      heroPrimaryCta:
        body.heroPrimaryCta !== undefined ? String(body.heroPrimaryCta) : base.heroPrimaryCta,
      heroSecondaryCta:
        body.heroSecondaryCta !== undefined ? String(body.heroSecondaryCta) : base.heroSecondaryCta,
      heroVideo: body.heroVideo !== undefined ? String(body.heroVideo) : base.heroVideo,
      heroImage: body.heroImage !== undefined ? String(body.heroImage) : base.heroImage,
      logoUrl: body.logoUrl !== undefined ? String(body.logoUrl) : base.logoUrl,
      shopIntroTitle:
        body.shopIntroTitle !== undefined ? String(body.shopIntroTitle) : base.shopIntroTitle,
      shopIntroBody:
        body.shopIntroBody !== undefined ? String(body.shopIntroBody) : base.shopIntroBody,
      storeName: body.storeName !== undefined ? String(body.storeName) : base.storeName,
      tagline: body.tagline !== undefined ? String(body.tagline) : base.tagline,
      whatsappNumber:
        body.whatsappNumber !== undefined ? String(body.whatsappNumber) : base.whatsappNumber,
      serviceWhatsappNumber:
        body.serviceWhatsappNumber !== undefined
          ? String(body.serviceWhatsappNumber)
          : base.serviceWhatsappNumber,
      secondaryPhone:
        body.secondaryPhone !== undefined ? String(body.secondaryPhone) : base.secondaryPhone,
      servicePhone:
        body.servicePhone !== undefined ? String(body.servicePhone) : base.servicePhone,
      altMobile: body.altMobile !== undefined ? String(body.altMobile) : base.altMobile,
      email: body.email !== undefined ? String(body.email) : base.email,
      salesEmail: body.salesEmail !== undefined ? String(body.salesEmail) : base.salesEmail,
      websiteUrl: body.websiteUrl !== undefined ? String(body.websiteUrl) : base.websiteUrl,
      footerAbout: body.footerAbout !== undefined ? String(body.footerAbout) : base.footerAbout,
      address: body.address !== undefined ? String(body.address) : base.address,
      openingHours:
        body.openingHours !== undefined ? String(body.openingHours) : base.openingHours,
      deliveryRates: body.deliveryRates || base.deliveryRates,
      bankDetails: body.bankDetails || base.bankDetails,
      brandMarquee: Array.isArray(body.brandMarquee) ? body.brandMarquee : base.brandMarquee,
      socialLinks: body.socialLinks
        ? {
            heading: body.socialLinks.heading ?? base.socialLinks.heading,
            subheading: body.socialLinks.subheading ?? base.socialLinks.subheading,
            facebook: { ...base.socialLinks.facebook, ...(body.socialLinks.facebook || {}) },
            instagram: { ...base.socialLinks.instagram, ...(body.socialLinks.instagram || {}) },
            whatsapp: { ...base.socialLinks.whatsapp, ...(body.socialLinks.whatsapp || {}) },
            tiktok: { ...base.socialLinks.tiktok, ...(body.socialLinks.tiktok || {}) },
          }
        : base.socialLinks,
      invoiceConfig: body.invoiceConfig
        ? { ...base.invoiceConfig, ...body.invoiceConfig }
        : base.invoiceConfig,
      mapCoords: body.mapCoords
        ? {
            lat: Number(body.mapCoords.lat) || base.mapCoords.lat,
            lng: Number(body.mapCoords.lng) || base.mapCoords.lng,
            plusCode: String(body.mapCoords.plusCode ?? base.mapCoords.plusCode),
          }
        : base.mapCoords,
      productSettings: body.productSettings
        ? { ...base.productSettings, ...body.productSettings }
        : base.productSettings,
      homepageDepartments: Array.isArray(body.homepageDepartments)
        ? body.homepageDepartments
        : base.homepageDepartments,
      pageCopy:
        body.pageCopy && typeof body.pageCopy === "object"
          ? { ...base.pageCopy, ...body.pageCopy }
          : base.pageCopy,
    };

    // ADMIN edits to Logo, Main Store Settings, Hero Content, or Brand Marquee require Super Admin approval
    if (!isSuperAdmin(session)) {
      let actionType: ApprovalActionType = "SITE_SETTINGS";
      let targetEntity = "Storefront Main Settings & Contacts";
      let summary = "Update business profile, hotlines, delivery fees, or bank details";

      if (body.logoUrl !== undefined && body.logoUrl !== base.logoUrl) {
        actionType = "LOGO_BRANDING";
        targetEntity = "Brand Logo & Store Identity";
        summary = body.logoUrl
          ? "Upload / update primary storefront logo image"
          : "Reset storefront logo to default monogram";
      } else if (body.brandMarquee !== undefined) {
        actionType = "BRAND_MARQUEE";
        targetEntity = "Homepage Electronics Brands Marquee";
        summary = `Update scrolling electronics brands (${mergedObj.brandMarquee.length} brands configured)`;
      } else if (body.homepageDepartments !== undefined) {
        actionType = "HOMEPAGE_DEPARTMENTS";
        targetEntity = "Homepage Retail & Wholesale Departments";
        summary = `Update homepage department cards (${mergedObj.homepageDepartments.length} cards configured)`;
      } else if (body.pageCopy !== undefined) {
        actionType = "HERO_CONTENT";
        targetEntity = "Storefront Page-by-Page Copy";
        summary = "Update storefront page headlines & descriptions";
      } else if (
        body.heroVideo !== undefined ||
        body.heroTitle !== undefined ||
        body.announcementText !== undefined
      ) {
        actionType = "HERO_CONTENT";
        targetEntity = "Hero Video, Headings & Announcement Bar";
        summary = `Update storefront announcement / hero section ("${mergedObj.heroTitle}")`;
      }

      const approval = await createApprovalRequest({
        actionType,
        targetEntity,
        summary,
        payload: body,
        previous: base as unknown as Record<string, unknown>,
        requestedBy: session.username,
      });

      return NextResponse.json({ pendingApproval: true, approval }, { status: 202 });
    }

    const dbPayload = {
      announcementEnabled: mergedObj.announcementEnabled,
      announcementText: mergedObj.announcementText,
      announcementCta: mergedObj.announcementCta,
      announcementLink: mergedObj.announcementLink,
      heroBadge: mergedObj.heroBadge,
      heroTitle: mergedObj.heroTitle,
      heroHighlight: mergedObj.heroHighlight,
      heroSubtitle: mergedObj.heroSubtitle,
      heroPrimaryCta: mergedObj.heroPrimaryCta,
      heroSecondaryCta: mergedObj.heroSecondaryCta,
      heroVideo: mergedObj.heroVideo,
      heroImage: mergedObj.heroImage,
      logoUrl: mergedObj.logoUrl,
      shopIntroTitle: mergedObj.shopIntroTitle,
      shopIntroBody: mergedObj.shopIntroBody,
      storeName: mergedObj.storeName,
      tagline: mergedObj.tagline,
      whatsappNumber: mergedObj.whatsappNumber,
      serviceWhatsappNumber: mergedObj.serviceWhatsappNumber,
      secondaryPhone: mergedObj.secondaryPhone,
      servicePhone: mergedObj.servicePhone,
      altMobile: mergedObj.altMobile,
      email: mergedObj.email,
      salesEmail: mergedObj.salesEmail,
      websiteUrl: mergedObj.websiteUrl,
      footerAbout: mergedObj.footerAbout,
      address: mergedObj.address,
      openingHours: mergedObj.openingHours,
      deliveryRatesJson: JSON.stringify(mergedObj.deliveryRates),
      bankDetailsJson: JSON.stringify(mergedObj.bankDetails),
      brandMarqueeJson: JSON.stringify(mergedObj.brandMarquee),
      socialLinksJson: JSON.stringify(mergedObj.socialLinks),
      invoiceConfigJson: JSON.stringify(mergedObj.invoiceConfig),
      mapCoordsJson: JSON.stringify(mergedObj.mapCoords),
      productSettingsJson: JSON.stringify(mergedObj.productSettings),
      homepageDepartmentsJson: JSON.stringify(mergedObj.homepageDepartments),
      pageCopyJson: JSON.stringify(mergedObj.pageCopy),
    };

    const saved = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: dbPayload,
      create: { id: "default", ...dbPayload },
    });

    return NextResponse.json({ siteContent: serializeSiteSettings(saved) });
  } catch (err) {
    console.error("PUT /api/admin/content error:", err);
    return NextResponse.json({ error: "Failed to save site settings." }, { status: 400 });
  }
}
