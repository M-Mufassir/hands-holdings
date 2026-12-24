# Hands Holding — E-Commerce & Engineering Services Platform

A unified Next.js full-stack web application built for **Hands Holding** (156/1 Mirigama Road, Deen Junction, Negombo). The platform bridges their two core business pillars: an **online retail store** for electronics, lighting, and spare parts, and a **B2B service portal** for elevator, escalator, and air conditioning solutions.

## 1. Tech Stack (Monolithic Next.js Architecture)

No separate backend server is required. Everything runs inside a single Next.js repository:
- **Framework:** Next.js 15+ (App Router, Server Components, Server Actions)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Database & ORM:** PostgreSQL (via Neon or Supabase) + Prisma or Drizzle ORM
- **Authentication:** Auth.js (NextAuth) or Clerk (for Admin Dashboard & Customer Order History)
- **File/Image Storage:** Cloudinary or UploadThing (for product photos & project galleries)
- **Payments (Sri Lanka):** PayHere / WebXPay integration + Cash on Delivery (COD) & Bank Transfer slip upload
- **Notifications:** WhatsApp Business API / Twilio or Resend (for instant order & quote alerts)

---

## 2. Core Features & Modules

### A. Retail E-Commerce Storefront (`/shop`)
- **Product Catalog:** Categorized browsing (LED & Decorative Lights, Car Audio, Electrical Spare Parts, AC Accessories).
- **Search & Filtering:** Filter by category, brand, availability (In Stock / Pre-order), and price (LKR).
- **Shopping Cart & Checkout:** Persistent cart state, island-wide delivery fee calculator, and checkout supporting COD, Bank Deposit, and Online Card Payment.
- **Quick WhatsApp Order:** One-click "Order via WhatsApp" button pre-filled with product SKU and Negombo store pickup/delivery options.

### B. Commercial Engineering & Services (`/services`)
- **Solutions Showcase:** Dedicated pages for Elevators, Escalators, Travelators, Dumbwaiters, Hydraulic Platforms, Car Parking Systems, and Commercial Air Conditioning.
- **Interactive Quote & Maintenance Request:** Multi-step form allowing commercial clients to request new installations, modernization, or urgent repair/maintenance.
- **Regional Presence:** Highlighting operations in Sri Lanka (Negombo HQ), Maldives, and U.A.E.

### C. Admin Dashboard (`/admin`)
- **Inventory & Product Manager:** Add/edit retail products, manage stock counts, and toggle featured deals.
- **Order Management:** Track incoming retail orders, verify bank transfer receipts, and update delivery statuses.
- **Service Leads:** Manage incoming B2B engineering inquiries and assign maintenance tickets.

---

## 3. Folder Structure

```text
hands-holding-web/
├── prisma/
│   └── schema.prisma          # Database models (Product, Category, Order, ServiceInquiry)
├── src/
│   ├── app/
│   │   ├── (storefront)/      # Public pages (Home, Shop, Product Details, Services, Contact)
│   │   ├── (checkout)/        # Cart, Checkout, Order Confirmation
│   │   ├── admin/             # Protected Admin Dashboard (Products, Orders, Quotes)
│   │   ├── api/
│   │   │   ├── webhooks/      # Payment gateway (PayHere) webhooks
│   │   │   └── upload/        # Image upload endpoints
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── actions/               # Next.js Server Actions (no separate backend needed)
│   │   ├── product.actions.ts # CRUD operations for products
│   │   ├── order.actions.ts   # Create orders, update payment/shipping status
│   │   └── quote.actions.ts   # Handle elevator/AC service requests
│   ├── components/
│   │   ├── ui/                # Reusable buttons, modals, inputs
│   │   ├── shop/              # ProductCard, CartDrawer, FilterSidebar
│   │   └── services/          # QuoteForm, ServiceCard
│   └── lib/
│       ├── db.ts              # Prisma client instance
│       └── utils.ts           # LKR currency formatting, validation helpers
├── .env                       # Database URL, Auth secrets, Payment keys
├── next.config.ts
└── package.json
```

---

## 4. Database Schema Overview

- **`Category`**: `id`, `name`, `slug`, `type` (`RETAIL` | `COMMERCIAL`)
- **`Product`**: `id`, `name`, `slug`, `description`, `priceLKR`, `stock`, `images[]`, `specs` (JSON), `categoryId`
- **`Order`**: `id`, `orderNumber`, `customerName`, `phone`, `address`, `city`, `paymentMethod` (`COD` | `BANK_TRANSFER` | `CARD`), `paymentStatus`, `orderStatus`, `totalLKR`, `items[]`
- **`ServiceInquiry`**: `id`, `companyName`, `contactPerson`, `phone`, `email`, `serviceType` (`ELEVATOR` | `ESCALATOR` | `AC` | `PARKING_SYSTEM`), `requestType` (`NEW_INSTALL` | `MAINTENANCE` | `REPAIR`), `details`, `status`

---

## 5. Development Roadmap

### Phase 1: Foundation & Setup (Week 1)
1. Initialize Next.js project with TypeScript and Tailwind CSS:
   ```bash
   npx create-next-app@latest hands-holding-web --typescript --tailwind --app
   ```
2. Set up PostgreSQL database and configure Prisma ORM.
3. Build core layout (Responsive Navbar with Cart badge, Footer with Negombo Deen Junction map & contact info: `+94 72 202 2402` / `info@handsholding.lk`).

### Phase 2: Service Portal & Catalog UI (Week 2)
1. Build the Home page showcasing both retail electronics and vertical transportation/AC engineering.
2. Create the `/services` pages and Server Action for submitting B2B maintenance/installation quotes.
3. Build the `/shop` grid, category filters, and single product detail pages.

### Phase 3: Cart, Checkout & Payments (Week 3)
1. Implement client-side Cart state (Zustand or React Context synced with `localStorage`).
2. Build Checkout flow supporting Cash on Delivery, Bank Slip upload, and PayHere API integration.
3. Add automated email/WhatsApp notifications when a new order or service quote is submitted.

### Phase 4: Admin Dashboard & Deployment (Week 4)
1. Protect `/admin` routes using Auth.js.
2. Build Product CRUD forms and Order/Quote status management tables.
3. Seed initial product catalog and deploy to **Vercel** (with automatic CI/CD from GitHub).

---

## 6. Local Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd hands-holding-web
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/handsholding"
   AUTH_SECRET="your-auth-secret"
   NEXT_PUBLIC_WHATSAPP_NUMBER="94722022402"
   PAYHERE_MERCHANT_ID="your-merchant-id"
   PAYHERE_SECRET="your-merchant-secret"
   ```
4. **Push Database Schema & Run Dev Server:**
   ```bash
   npx prisma db push
   npm run dev
   ```
