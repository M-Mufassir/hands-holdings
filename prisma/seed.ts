import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CHRISTMAS_POPUP,
  INITIAL_GALLERY,
  INITIAL_INQUIRIES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SITE_CONTENT,
} from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Hands Holding SQLite database...");

  // 1. Admin Account (Admin / Admin123) — only creates if not present so custom password isn't overwritten
  const existingAdmin = await prisma.adminUser.findUnique({
    where: { username: "Admin" },
  });
  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        username: "Admin",
        passwordHash: hashPassword("Admin123"),
        role: "SUPER_ADMIN",
      },
    });
    console.log("  ✓ Seeded default Admin user");
  } else {
    console.log("  • Admin user already exists (password preserved)");
  }

  // 2. Categories
  for (let i = 0; i < INITIAL_CATEGORIES.length; i++) {
    const cat = INITIAL_CATEGORIES[i];
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        shortTag: cat.shortTag,
        image: cat.image,
        featured: cat.featured,
        sortOrder: i,
      },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        shortTag: cat.shortTag,
        image: cat.image,
        featured: cat.featured,
        sortOrder: i,
      },
    });
  }
  console.log(`  ✓ Seeded ${INITIAL_CATEGORIES.length} categories`);

  // 3. Products
  for (const prod of INITIAL_PRODUCTS) {
    await prisma.product.upsert({
      where: { id: prod.id },
      update: {},
      create: {
        id: prod.id,
        sku: prod.sku,
        name: prod.name,
        slug: prod.slug,
        categorySlug: prod.categorySlug,
        brand: prod.brand,
        priceLKR: prod.priceLKR,
        compareAtLKR: prod.compareAtLKR ?? null,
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
  console.log(`  ✓ Seeded ${INITIAL_PRODUCTS.length} products`);

  // 4. Orders & Order Items
  for (const ord of INITIAL_ORDERS) {
    const exists = await prisma.order.findUnique({ where: { id: ord.id } });
    if (!exists) {
      await prisma.order.create({
        data: {
          id: ord.id,
          orderNumber: ord.orderNumber,
          source: ord.source,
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
              sku: item.sku,
              name: item.name,
              image: item.image,
              priceLKR: item.priceLKR,
              quantity: item.quantity,
            })),
          },
        },
      });
    }
  }
  console.log(`  ✓ Seeded ${INITIAL_ORDERS.length} sample orders`);

  // 5. Service Inquiries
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

  // 6. Promo Banners
  for (let i = 0; i < INITIAL_BANNERS.length; i++) {
    const b = INITIAL_BANNERS[i];
    await prisma.promoBanner.upsert({
      where: { id: b.id },
      update: {},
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

  // 7. Gallery
  for (const g of INITIAL_GALLERY) {
    await prisma.galleryItem.upsert({
      where: { id: g.id },
      update: {},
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

  // 8. Offer Popup Singleton
  await prisma.offerPopupConfig.upsert({
    where: { id: "default" },
    update: {},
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
  console.log("  ✓ Seeded Offer Popup config");

  // 9. Site Settings Singleton
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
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
      shopIntroTitle: INITIAL_SITE_CONTENT.shopIntroTitle,
      shopIntroBody: INITIAL_SITE_CONTENT.shopIntroBody,
      storeName: INITIAL_SITE_CONTENT.storeName,
      tagline: INITIAL_SITE_CONTENT.tagline,
      whatsappNumber: INITIAL_SITE_CONTENT.whatsappNumber,
      secondaryPhone: INITIAL_SITE_CONTENT.secondaryPhone,
      servicePhone: INITIAL_SITE_CONTENT.servicePhone,
      altMobile: INITIAL_SITE_CONTENT.altMobile,
      email: INITIAL_SITE_CONTENT.email,
      address: INITIAL_SITE_CONTENT.address,
      openingHours: INITIAL_SITE_CONTENT.openingHours,
      deliveryRatesJson: JSON.stringify(INITIAL_SITE_CONTENT.deliveryRates),
      bankDetailsJson: JSON.stringify(INITIAL_SITE_CONTENT.bankDetails),
    },
  });
  console.log("  ✓ Seeded Site Settings");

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
