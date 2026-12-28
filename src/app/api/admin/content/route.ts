import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serializeSiteSettings } from "@/lib/serializers";
import { INITIAL_SITE_CONTENT } from "@/lib/seed-data";

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const base = existing ? serializeSiteSettings(existing) : INITIAL_SITE_CONTENT;

    const merged = {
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
      shopIntroTitle:
        body.shopIntroTitle !== undefined ? String(body.shopIntroTitle) : base.shopIntroTitle,
      shopIntroBody:
        body.shopIntroBody !== undefined ? String(body.shopIntroBody) : base.shopIntroBody,
      storeName: body.storeName !== undefined ? String(body.storeName) : base.storeName,
      tagline: body.tagline !== undefined ? String(body.tagline) : base.tagline,
      whatsappNumber:
        body.whatsappNumber !== undefined ? String(body.whatsappNumber) : base.whatsappNumber,
      secondaryPhone:
        body.secondaryPhone !== undefined ? String(body.secondaryPhone) : base.secondaryPhone,
      servicePhone:
        body.servicePhone !== undefined ? String(body.servicePhone) : base.servicePhone,
      altMobile: body.altMobile !== undefined ? String(body.altMobile) : base.altMobile,
      email: body.email !== undefined ? String(body.email) : base.email,
      address: body.address !== undefined ? String(body.address) : base.address,
      openingHours:
        body.openingHours !== undefined ? String(body.openingHours) : base.openingHours,
      deliveryRatesJson: JSON.stringify(body.deliveryRates || base.deliveryRates),
      bankDetailsJson: JSON.stringify(body.bankDetails || base.bankDetails),
    };

    const saved = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: merged,
      create: { id: "default", ...merged },
    });

    return NextResponse.json({ siteContent: serializeSiteSettings(saved) });
  } catch (err) {
    console.error("PUT /api/admin/content error:", err);
    return NextResponse.json({ error: "Failed to save site settings." }, { status: 400 });
  }
}
