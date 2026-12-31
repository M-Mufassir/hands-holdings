import "dotenv/config";
import { createPrismaClient, isTursoConfigured } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth";
import {
  DEPRECATED_CATEGORY_IDS,
  DEPRECATED_PRODUCT_IDS,
  INITIAL_BANNERS,
  INITIAL_BRAND_MARQUEE,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_INQUIRIES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SITE_CONTENT,
} from "../src/lib/seed-data";
import { normalizePhoneNumber } from "../src/lib/utils";

const prisma = createPrismaClient();

async function main() {
  console.log(
    `Seeding Hands Holding database (${
      isTursoConfigured() ? "Turso Cloud libSQL" : "Local SQLite"
    })...`
  );

  // 1. Admin & Super Admin Accounts (passwords preserved if already created)
  const existingSuper = await prisma.adminUser.findUnique({
    where: { username: "SuperAdmin" },
  });
  if (!existingSuper) {
    await prisma.adminUser.create({
      data: {
        username: "SuperAdmin",
        passwordHash: hashPassword("SuperAdmin123"),
        role: "SUPER_ADMIN",
      },
    });
    console.log("  ✓ Seeded SuperAdmin user (role: SUPER_ADMIN)");
  } else {
    console.log("  • SuperAdmin user already exists (password preserved)");
  }

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { username: "Admin" },
  });
  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        username: "Admin",
        passwordHash: hashPassword("Admin123"),
        role: "ADMIN",
      },
    });
    console.log("  ✓ Seeded Admin user (role: ADMIN)");
  } else if (existingAdmin.role !== "ADMIN") {
    await prisma.adminUser.update({
      where: { username: "Admin" },
      data: { role: "ADMIN" },
    });
    console.log("  ✓ Updated Admin user role to ADMIN (password preserved)");
  } else {
    console.log("  • Admin user already exists (password preserved)");
  }

  // 2. Remove deprecated grouped placeholder categories & products
  await prisma.product.deleteMany({
    where: { id: { in: DEPRECATED_PRODUCT_IDS } },
  });
  await prisma.category.deleteMany({
    where: { id: { in: DEPRECATED_CATEGORY_IDS } },
  });

  // 3. Categories (hierarchical multi-level tree: Parent -> Child -> Sub-Child)
  for (let i = 0; i < INITIAL_CATEGORIES.length; i++) {
    const cat = INITIAL_CATEGORIES[i];
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {
        name: cat.name,
        slug: cat.slug,
        parentId: cat.parentId ?? null,
        iconKey: cat.iconKey || "cpu",
        description: cat.description,
        shortTag: cat.shortTag,
        image: cat.image,
        featured: cat.featured,
        sortOrder: cat.sortOrder ?? i,
      },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        parentId: cat.parentId ?? null,
        iconKey: cat.iconKey || "cpu",
        description: cat.description,
        shortTag: cat.shortTag,
        image: cat.image,
        featured: cat.featured,
        sortOrder: cat.sortOrder ?? i,
      },
    });
  }
  console.log(`  ✓ Seeded ${INITIAL_CATEGORIES.length} categories`);

  // 4. Products (10 flagship + 96 official Arduino Education Catalogue 2026 products = 106 real SKUs)
  for (const prod of INITIAL_PRODUCTS) {
    await prisma.product.upsert({
      where: { id: prod.id },
      update: {
        itemCode: prod.itemCode,
        categorySlug: prod.categorySlug,
        imagesJson: JSON.stringify(prod.images),
        specsJson: JSON.stringify(prod.specs),
      },
      create: {
        id: prod.id,
        itemCode: prod.itemCode,
        sku: prod.sku,
        name: prod.name,
        slug: prod.slug,
        categorySlug: prod.categorySlug,
        brand: prod.brand,
        priceLKR: prod.priceLKR,
        compareAtLKR: prod.compareAtLKR ?? null,
        priceOnRequest: prod.priceOnRequest !== undefined ? Boolean(prod.priceOnRequest) : true,
        stock: prod.stock,
        status: prod.status,
        availability: prod.availability,
        badge: prod.badge || "",
        featured: prod.featured,
        christmasDeal: prod.christmasDeal,
        warranty: prod.warranty,
        shortDescription: prod.shortDescription,
        description: prod.description,
        imagesJson: JSON.stringify(prod.images),
        specsJson: JSON.stringify(prod.specs),
        rating: prod.rating,
        reviewCount: prod.reviewCount,
        createdAt: new Date(prod.createdAt),
      },
    });
  }
  console.log(`  ✓ Seeded ${INITIAL_PRODUCTS.length} authentic item-coded products`);

  // 5. Orders, Customers CRM & Linked Invoices
  for (let idx = 0; idx < INITIAL_ORDERS.length; idx++) {
    const ord = INITIAL_ORDERS[idx];
    const normPhone = normalizePhoneNumber(ord.phone);

    const customer = await prisma.customer.upsert({
      where: { normalizedPhone: normPhone },
      update: {
        name: ord.customerName,
        phone: ord.phone,
        email: ord.email ?? undefined,
        address: ord.address,
        city: ord.city,
        district: ord.district,
      },
      create: {
        name: ord.customerName,
        phone: ord.phone,
        normalizedPhone: normPhone,
        email: ord.email ?? null,
        address: ord.address,
        city: ord.city,
        district: ord.district,
        totalOrders: 1,
        totalSpentLKR: ord.totalLKR,
        lastOrderAt: new Date(ord.createdAt),
      },
    });

    const existingOrder = await prisma.order.findUnique({ where: { id: ord.id } });
    if (!existingOrder) {
      await prisma.order.create({
        data: {
          id: ord.id,
          orderNumber: ord.orderNumber,
          source: ord.source,
          customerId: customer.id,
          customerName: ord.customerName,
          phone: ord.phone,
          email: ord.email ?? null,
          address: ord.address,
          city: ord.city,
          district: ord.district,
          deliveryMethod: ord.deliveryMethod,
          deliveryDate: ord.deliveryDate ?? null,
          deliveryNotes: ord.deliveryNotes ?? null,
          courier: ord.courier ?? null,
          trackingNumber: ord.trackingNumber ?? null,
          paymentMethod: ord.paymentMethod,
          paymentStatus: ord.paymentStatus,
          orderStatus: ord.orderStatus,
          subtotalLKR: ord.subtotalLKR,
          discountLKR: ord.discountLKR,
          promoCode: ord.promoCode ?? null,
          deliveryFeeLKR: ord.deliveryFeeLKR,
          totalLKR: ord.totalLKR,
          isReadByAdmin: ord.isReadByAdmin,
          createdAt: new Date(ord.createdAt),
          items: {
            create: ord.items.map((item) => ({
              productId: item.productId,
              itemCode: item.itemCode || "",
              sku: item.sku,
              name: item.name,
              image: item.image,
              priceLKR: item.priceLKR,
              quantity: item.quantity,
            })),
          },
        },
      });
    } else {
      await prisma.order.update({
        where: { id: ord.id },
        data: {
          customerId: customer.id,
          paymentMethod: ord.paymentMethod,
          deliveryFeeLKR: ord.deliveryFeeLKR,
          totalLKR: ord.totalLKR,
        },
      });
    }

    // Ensure every seeded order has a linked Invoice record
    const existingInv = await prisma.invoice.findUnique({ where: { orderId: ord.id } });
    if (!existingInv) {
      await prisma.invoice.create({
        data: {
          invoiceNumber: `INV-2026-${1042 - idx}`,
          orderId: ord.id,
          customerId: customer.id,
          customerName: ord.customerName,
          customerPhone: ord.phone,
          customerEmail: ord.email ?? null,
          customerAddress: `${ord.address}, ${ord.city}`,
          district: ord.district,
          deliveryMethod: ord.deliveryMethod,
          paymentMethod: ord.paymentMethod,
          paymentStatus: ord.paymentStatus,
          subtotalLKR: ord.subtotalLKR,
          discountType: "fixed",
          discountValue: ord.discountLKR,
          discountLKR: ord.discountLKR,
          deliveryFeeLKR: ord.deliveryFeeLKR,
          totalLKR: ord.totalLKR,
          notes: ord.deliveryNotes ?? null,
          issuedBy: "System",
          createdAt: new Date(ord.createdAt),
          items: {
            create: ord.items.map((item) => ({
              productId: item.productId,
              itemCode: item.itemCode || "",
              sku: item.sku,
              name: item.name,
              quantity: item.quantity,
              unitPriceLKR: item.priceLKR,
              totalLKR: item.priceLKR * item.quantity,
            })),
          },
        },
      });
    }
  }
  console.log(`  ✓ Seeded ${INITIAL_ORDERS.length} sample orders, customers & linked invoices`);

  // 6. Service Inquiries
  for (const inq of INITIAL_INQUIRIES) {
    await prisma.serviceInquiry.upsert({
      where: { id: inq.id },
      update: {},
      create: {
        id: inq.id,
        ticketNumber: inq.ticketNumber,
        companyName: inq.companyName,
        contactPerson: inq.contactPerson,
        phone: inq.phone,
        email: inq.email,
        region: inq.region,
        serviceType: inq.serviceType,
        requestType: inq.requestType,
        projectLocation: inq.projectLocation,
        floorsOrCapacity: inq.floorsOrCapacity ?? null,
        details: inq.details,
        status: inq.status,
        assignedTeam: inq.assignedTeam ?? null,
        adminNotes: inq.adminNotes ?? null,
        isReadByAdmin: inq.isReadByAdmin,
        createdAt: new Date(inq.createdAt),
      },
    });
  }
  console.log(`  ✓ Seeded ${INITIAL_INQUIRIES.length} engineering & AC service leads`);

  // 7. Promo Banners
  for (let i = 0; i < INITIAL_BANNERS.length; i++) {
    const b = INITIAL_BANNERS[i];
    await prisma.promoBanner.upsert({
      where: { id: b.id },
      update: {
        title: b.title,
        subtitle: b.subtitle,
        ctaLink: b.ctaLink,
        image: b.image,
      },
      create: {
        id: b.id,
        tag: b.tag,
        title: b.title,
        subtitle: b.subtitle,
        ctaText: b.ctaText,
        ctaLink: b.ctaLink,
        image: b.image,
        active: b.active,
        position: b.position,
        sortOrder: i,
      },
    });
  }
  console.log(`  ✓ Seeded ${INITIAL_BANNERS.length} banners`);

  // 8. Gallery
  for (const g of INITIAL_GALLERY) {
    await prisma.galleryItem.upsert({
      where: { id: g.id },
      update: {
        title: g.title,
        caption: g.caption,
        image: g.image,
      },
      create: {
        id: g.id,
        title: g.title,
        category: g.category,
        caption: g.caption,
        image: g.image,
      },
    });
  }
  console.log(`  ✓ Seeded ${INITIAL_GALLERY.length} gallery items`);

  // 9. Offer Popup Singleton & Initial Offer Campaign
  await prisma.offerPopupConfig.upsert({
    where: { id: "default" },
    update: {
      badgeText: INITIAL_CHRISTMAS_POPUP.badgeText,
      title: INITIAL_CHRISTMAS_POPUP.title,
      subtitle: INITIAL_CHRISTMAS_POPUP.subtitle,
      endDate: INITIAL_CHRISTMAS_POPUP.endDate,
    },
    create: {
      id: "default",
      enabled: INITIAL_CHRISTMAS_POPUP.enabled,
      showOverlayText: INITIAL_CHRISTMAS_POPUP.showOverlayText,
      badgeText: INITIAL_CHRISTMAS_POPUP.badgeText,
      title: INITIAL_CHRISTMAS_POPUP.title,
      highlightText: INITIAL_CHRISTMAS_POPUP.highlightText,
      subtitle: INITIAL_CHRISTMAS_POPUP.subtitle,
      ctaText: INITIAL_CHRISTMAS_POPUP.ctaText,
      ctaLink: INITIAL_CHRISTMAS_POPUP.ctaLink,
      endDate: INITIAL_CHRISTMAS_POPUP.endDate,
      showCountdown: INITIAL_CHRISTMAS_POPUP.showCountdown,
      bannerImage: INITIAL_CHRISTMAS_POPUP.bannerImage,
    },
  });

  const existingCampaignCount = await prisma.offerCampaign.count();
  if (existingCampaignCount === 0) {
    const activePopup = await prisma.offerPopupConfig.findUnique({ where: { id: "default" } });
    const dealProducts = await prisma.product.findMany({
      where: { christmasDeal: true },
      select: { id: true },
    });
    await prisma.offerCampaign.create({
      data: {
        id: "camp-default-offer",
        name: activePopup?.title || INITIAL_CHRISTMAS_POPUP.title,
        status: activePopup?.enabled === false ? "paused" : "active",
        showOverlayText: activePopup?.showOverlayText ?? INITIAL_CHRISTMAS_POPUP.showOverlayText,
        badgeText: activePopup?.badgeText || INITIAL_CHRISTMAS_POPUP.badgeText,
        title: activePopup?.title || INITIAL_CHRISTMAS_POPUP.title,
        highlightText: activePopup?.highlightText || INITIAL_CHRISTMAS_POPUP.highlightText,
        subtitle: activePopup?.subtitle || INITIAL_CHRISTMAS_POPUP.subtitle,
        ctaText: activePopup?.ctaText || INITIAL_CHRISTMAS_POPUP.ctaText,
        ctaLink: activePopup?.ctaLink || INITIAL_CHRISTMAS_POPUP.ctaLink,
        endDate: activePopup?.endDate || INITIAL_CHRISTMAS_POPUP.endDate,
        showCountdown: activePopup?.showCountdown ?? INITIAL_CHRISTMAS_POPUP.showCountdown,
        bannerImage: activePopup?.bannerImage || INITIAL_CHRISTMAS_POPUP.bannerImage,
        productIdsJson: JSON.stringify(dealProducts.map((p) => p.id)),
        lastUsedAt: new Date(),
      },
    });
    console.log(`  ✓ Seeded initial OfferCampaign (${dealProducts.length} offer products)`);
  }

  // 10. Site Settings Singleton (sync updated delivery rates with freeDeliveryEnabled: false)
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      announcementText: INITIAL_SITE_CONTENT.announcementText,
      heroBadge: INITIAL_SITE_CONTENT.heroBadge,
      heroTitle: INITIAL_SITE_CONTENT.heroTitle,
      heroHighlight: INITIAL_SITE_CONTENT.heroHighlight,
      heroSubtitle: INITIAL_SITE_CONTENT.heroSubtitle,
      heroSecondaryCta: INITIAL_SITE_CONTENT.heroSecondaryCta,
      shopIntroBody: INITIAL_SITE_CONTENT.shopIntroBody,
      whatsappNumber: INITIAL_SITE_CONTENT.whatsappNumber,
      serviceWhatsappNumber: INITIAL_SITE_CONTENT.serviceWhatsappNumber,
      secondaryPhone: INITIAL_SITE_CONTENT.secondaryPhone,
      servicePhone: INITIAL_SITE_CONTENT.servicePhone,
      altMobile: INITIAL_SITE_CONTENT.altMobile,
      deliveryRatesJson: JSON.stringify(INITIAL_SITE_CONTENT.deliveryRates),
      brandMarqueeJson: JSON.stringify(INITIAL_BRAND_MARQUEE),
    },
    create: {
      id: "default",
      announcementEnabled: INITIAL_SITE_CONTENT.announcementEnabled,
      announcementText: INITIAL_SITE_CONTENT.announcementText,
      announcementCta: INITIAL_SITE_CONTENT.announcementCta,
      announcementLink: INITIAL_SITE_CONTENT.announcementLink,
      heroBadge: INITIAL_SITE_CONTENT.heroBadge,
      heroTitle: INITIAL_SITE_CONTENT.heroTitle,
      heroHighlight: INITIAL_SITE_CONTENT.heroHighlight,
      heroSubtitle: INITIAL_SITE_CONTENT.heroSubtitle,
      heroPrimaryCta: INITIAL_SITE_CONTENT.heroPrimaryCta,
      heroSecondaryCta: INITIAL_SITE_CONTENT.heroSecondaryCta,
      heroVideo: INITIAL_SITE_CONTENT.heroVideo,
      heroImage: INITIAL_SITE_CONTENT.heroImage,
      logoUrl: INITIAL_SITE_CONTENT.logoUrl,
      shopIntroTitle: INITIAL_SITE_CONTENT.shopIntroTitle,
      shopIntroBody: INITIAL_SITE_CONTENT.shopIntroBody,
      storeName: INITIAL_SITE_CONTENT.storeName,
      tagline: INITIAL_SITE_CONTENT.tagline,
      whatsappNumber: INITIAL_SITE_CONTENT.whatsappNumber,
      serviceWhatsappNumber: INITIAL_SITE_CONTENT.serviceWhatsappNumber,
      secondaryPhone: INITIAL_SITE_CONTENT.secondaryPhone,
      servicePhone: INITIAL_SITE_CONTENT.servicePhone,
      altMobile: INITIAL_SITE_CONTENT.altMobile,
      email: INITIAL_SITE_CONTENT.email,
      salesEmail: INITIAL_SITE_CONTENT.salesEmail,
      websiteUrl: INITIAL_SITE_CONTENT.websiteUrl,
      footerAbout: INITIAL_SITE_CONTENT.footerAbout,
      address: INITIAL_SITE_CONTENT.address,
      openingHours: INITIAL_SITE_CONTENT.openingHours,
      deliveryRatesJson: JSON.stringify(INITIAL_SITE_CONTENT.deliveryRates),
      bankDetailsJson: JSON.stringify(INITIAL_SITE_CONTENT.bankDetails),
      brandMarqueeJson: JSON.stringify(INITIAL_BRAND_MARQUEE),
      socialLinksJson: JSON.stringify(INITIAL_SITE_CONTENT.socialLinks),
      invoiceConfigJson: JSON.stringify(INITIAL_SITE_CONTENT.invoiceConfig),
      mapCoordsJson: JSON.stringify(INITIAL_SITE_CONTENT.mapCoords),
      productSettingsJson: JSON.stringify(INITIAL_SITE_CONTENT.productSettings),
      homepageDepartmentsJson: JSON.stringify(INITIAL_SITE_CONTENT.homepageDepartments),
    },
  });

  console.log("  ✓ Seeded Site Settings & synced Negombo delivery defaults");

  // 11. Customer & Google Maps Reviews (idempotent seed if empty)
  const existingReviewCount = await prisma.customerReview.count();
  if (existingReviewCount === 0) {
    for (const rev of INITIAL_REVIEWS) {
      await prisma.customerReview.create({
        data: {
          id: rev.id,
          authorName: rev.authorName,
          authorRole: rev.authorRole,
          rating: rev.rating,
          comment: rev.comment,
          source: rev.source,
          status: rev.status,
          featured: rev.featured,
          reviewedBy: rev.reviewedBy ?? null,
          createdAt: new Date(rev.createdAt),
        },
      });
    }
    console.log(`  ✓ Seeded ${INITIAL_REVIEWS.length} customer & Google Maps review previews`);
  } else {
    console.log(`  • Reviews already present (${existingReviewCount} records)`);
  }

  console.log("Database seed completed successfully!");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
