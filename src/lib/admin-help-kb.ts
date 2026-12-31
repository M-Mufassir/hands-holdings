export interface AdminHelpRouteLink {
  label: string;
  href: string;
  breadcrumb: string;
  action?: "open_keypad";
}

export interface AdminHelpGuide {
  id: string;
  title: string;
  category:
    | "Content & Banners"
    | "Offers & Popups"
    | "Products & Categories"
    | "Orders & Invoices"
    | "Services & Reviews"
    | "Settings & Roles"
    | "Tablet POS & Support";
  summary: string;
  keywords: string[];
  phrases: string[];
  steps: string[];
  requiresSuperAdminApproval?: boolean;
  routes: AdminHelpRouteLink[];
  relatedPrompts?: string[];
}

export const ADMIN_HELP_GUIDES: AdminHelpGuide[] = [
  {
    id: "grand-launch-ceremony",
    title: "Grand Launch Ceremony, Website Lock, Chief Guest & Ribbon Cutting",
    category: "Settings & Roles",
    summary:
      "Super Admin can lock the entire website behind the White & Gold New Year Launch Ceremony overlay, enter the Chief Guest details, rehearse the ribbon cut & sound effects, and enable live ribbon cutting for launch day.",
    keywords: [
      "launch",
      "ceremony",
      "ribbon",
      "cut",
      "scissors",
      "lock",
      "unlock",
      "coming soon",
      "chief guest",
      "new year",
      "2027",
      "rehearse",
      "stage",
    ],
    phrases: [
      "enable ribbon cutting",
      "unlock website",
      "lock website",
      "add chief guest",
      "grand launch ceremony",
      "start launch",
    ],
    steps: [
      "Sign in as Super Admin and open Grand Launch from the left sidebar (/admin/launch).",
      "Enter the Chief Guest Name, Designation, and small description whenever ready, then click Save Launch Ceremony Details (if left blank, the Chief Guest section stays hidden).",
      "Click Rehearse Ceremony to preview the full ribbon cutting, sound effects, confetti, and website unblur reveal without unlocking the public site.",
      "Right before the inauguration moment, switch Stage Control to Enable Ribbon Cutting — open screens activate the golden scissors live without refreshing.",
    ],
    routes: [
      {
        label: "Open Grand Launch Console",
        href: "/admin/launch",
        breadcrumb: "Sidebar → Storefront & Pages → Grand Launch",
      },
      {
        label: "Rehearse Launch Ceremony",
        href: "/?rehearse=1",
        breadcrumb: "Dry-run ribbon cutting (Super Admin only)",
      },
    ],
    relatedPrompts: ["Preview website while locked", "Add Chief Guest name"],
  },
  {
    id: "change-banners",
    title: "Change Homepage Promo Banners, Hero Video & Offer Popup Banner",
    category: "Content & Banners",
    summary:
      "Hands Holding has three banner areas: Mid-Page Promo Banners, the Top Hero Video/Announcement Bar, and the Special Offer Popup Banner.",
    keywords: [
      "banner",
      "banners",
      "promo",
      "hero",
      "video",
      "poster",
      "slider",
      "slide",
      "announcement",
      "topbar",
      "header",
      "change",
      "upload",
      "replace",
      "image",
    ],
    phrases: [
      "change the banner",
      "change banner",
      "edit banner",
      "upload banner",
      "promo banner",
      "hero video",
      "popup banner",
      "announcement bar",
    ],
    steps: [
      "For Homepage Mid-Page Promo Banners: Open Page Content Studio → Home Page → Promo Banners, upload a new image or toggle active/delete.",
      "For Hero Heading, Hero Video, or Top Announcement Bar: Open Page Content Studio → Home Page → Hero & Announcement and click Save.",
      "For the Special Offer Popup Banner: Open Special Offers & Popup, edit your active campaign, upload a new banner image, and Save.",
    ],
    requiresSuperAdminApproval: true,
    routes: [
      {
        label: "Open Promo Banners Manager",
        href: "/admin/content?page=home&section=banners",
        breadcrumb: "Admin → Page Content Studio → Home Page → Promo Banners",
      },
      {
        label: "Edit Hero Video & Announcement",
        href: "/admin/content?page=home&section=hero",
        breadcrumb: "Admin → Page Content Studio → Home Page → Hero & Announcement",
      },
      {
        label: "Edit Offer Popup Banner",
        href: "/admin/offers",
        breadcrumb: "Admin → Special Offers & Popup",
      },
    ],
    relatedPrompts: [
      "How to pause or activate an offer?",
      "How to edit page-by-page website text?",
      "How do Admin approvals work?",
    ],
  },
  {
    id: "page-by-page-content",
    title: "Edit Page-by-Page Website Content (Home, Shop, Services, Gallery, About, Contact)",
    category: "Content & Banners",
    summary:
      "Every public storefront page now has its own dedicated editor inside the Page Content Studio so you can update headings, descriptions, and highlights cleanly.",
    keywords: [
      "page",
      "pages",
      "content",
      "text",
      "heading",
      "title",
      "about",
      "services",
      "contact",
      "shop",
      "home",
      "gallery",
      "copy",
      "wording",
      "story",
      "description",
      "footer",
    ],
    phrases: [
      "edit page",
      "change page content",
      "about us",
      "about page",
      "services page",
      "contact page",
      "shop page text",
      "home page text",
      "page by page",
    ],
    steps: [
      "Go to Page Content Studio from the left sidebar.",
      "Pick the exact page card you want to update: Home, Shop, Services, Gallery, About Us, Contact, or Header/Footer.",
      "Edit the headings, intro text, or media and click Save Changes — updates reflect live on the website.",
    ],
    requiresSuperAdminApproval: true,
    routes: [
      {
        label: "Home Page Editor",
        href: "/admin/content?page=home",
        breadcrumb: "Admin → Page Content Studio → Home Page",
      },
      {
        label: "Shop Page Editor",
        href: "/admin/content?page=shop",
        breadcrumb: "Admin → Page Content Studio → Shop Page",
      },
      {
        label: "Services Page Editor",
        href: "/admin/content?page=services",
        breadcrumb: "Admin → Page Content Studio → Services Page",
      },
      {
        label: "About Us Page Editor",
        href: "/admin/content?page=about",
        breadcrumb: "Admin → Page Content Studio → About Us Page",
      },
      {
        label: "Contact & Map Page Editor",
        href: "/admin/content?page=contact",
        breadcrumb: "Admin → Page Content Studio → Contact Page",
      },
    ],
    relatedPrompts: [
      "How to edit Homepage Departments?",
      "How to update phone numbers & address?",
    ],
  },
  {
    id: "offers-campaigns",
    title: "Create, Activate, Pause/Hold, or Delete Special Offers",
    category: "Offers & Popups",
    summary:
      "Control your live special offer campaigns, countdown timer, popup modal, and selected offer products in one place — pausing hides all offers site-wide.",
    keywords: [
      "offer",
      "offers",
      "discount",
      "sale",
      "popup",
      "pop",
      "campaign",
      "pause",
      "hold",
      "stop",
      "activate",
      "enable",
      "disable",
      "christmas",
      "deal",
      "deals",
    ],
    phrases: [
      "create offer",
      "pause offer",
      "hold offer",
      "stop offer",
      "activate offer",
      "special offers",
      "popup offer",
      "re-enable last offer",
    ],
    steps: [
      "Open Special Offers & Popup in the left sidebar.",
      "Click + New Offer Campaign to upload a banner, set dates, and pick which products belong to the offer.",
      "Use Activate, Hold / Pause, or Resume Last Used Campaign to turn offers on or completely hide them across Home, Navbar, Shop & Offers page.",
    ],
    requiresSuperAdminApproval: true,
    routes: [
      {
        label: "Open Special Offers & Popup",
        href: "/admin/offers",
        breadcrumb: "Admin → Special Offers & Popup",
      },
    ],
    relatedPrompts: [
      "How do Admin approvals work?",
      "How to change product prices or Price on Request?",
    ],
  },
  {
    id: "products-add-edit",
    title: "Add, Edit, Duplicate, or Delete Products & Item Codes",
    category: "Products & Categories",
    summary:
      "Manage all electronics, lighting, robotics, and spare part SKUs, item codes, photos, specs, stock counts, and badges.",
    keywords: [
      "product",
      "products",
      "item",
      "sku",
      "code",
      "stock",
      "inventory",
      "add",
      "create",
      "edit",
      "delete",
      "photo",
      "catalog",
    ],
    phrases: [
      "add product",
      "new product",
      "edit product",
      "delete product",
      "update stock",
      "item code",
    ],
    steps: [
      "Go to Products in the left sidebar (or click + Add Product below).",
      "Enter the Item Code, Product Name, Category (Parent → Group → Part), Brand, Stock, and upload a product photo (auto-optimized to WebP on Cloudinary).",
      "Toggle Price on Request ON if you want customers to request a quote first, or enter a fixed LKR price, then click Save.",
    ],
    routes: [
      {
        label: "Add New Product Now",
        href: "/admin/products?new=1",
        breadcrumb: "Admin → Products → + Add Product",
      },
      {
        label: "Open Products Catalog",
        href: "/admin/products",
        breadcrumb: "Admin → Products",
      },
    ],
    relatedPrompts: [
      "How to switch all products to Price on Request?",
      "How to manage Categories & Sub-Categories?",
      "How to edit Product Design Badges?",
    ],
  },
  {
    id: "price-on-request",
    title: "Switch Products Between 'Price on Request' & Fixed LKR Prices",
    category: "Products & Categories",
    summary:
      "You can toggle Price on Request per product or bulk-switch the entire catalog in one click.",
    keywords: [
      "price",
      "pricing",
      "request",
      "quote",
      "quotation",
      "bulk",
      "lkr",
      "cost",
      "amount",
      "fixed",
      "hide",
    ],
    phrases: [
      "price on request",
      "hide prices",
      "show prices",
      "bulk price",
      "request quote",
      "change price",
    ],
    steps: [
      "Open Products in the left sidebar.",
      "For a single item: click Edit on the product and toggle 'Price on Request (Customer requests quote first)'.",
      "For all products at once: use the Bulk Pricing toolbar at the top of Products (or set the default for new items in Products → Product Settings).",
    ],
    routes: [
      {
        label: "Open Products & Bulk Pricing",
        href: "/admin/products",
        breadcrumb: "Admin → Products",
      },
      {
        label: "Product Default Pricing Settings",
        href: "/admin/products?tab=settings",
        breadcrumb: "Admin → Products → Product Settings",
      },
    ],
    relatedPrompts: [
      "How to respond to a Price Request & send a Quote?",
      "How to edit Invoices & request a Price Override?",
    ],
  },
  {
    id: "categories-hierarchy",
    title: "Manage Main Categories, Sub-Categories, Parts & Category Icons",
    category: "Products & Categories",
    summary:
      "Build your 3-level category tree (Main Category → Product Group → Part) with custom icons that appear automatically in the Shop page.",
    keywords: [
      "category",
      "categories",
      "sub",
      "subcategory",
      "parent",
      "child",
      "tree",
      "icon",
      "icons",
      "department",
      "group",
    ],
    phrases: [
      "add category",
      "edit category",
      "sub category",
      "parent category",
      "category icon",
      "delete category",
    ],
    steps: [
      "Open Products → Categories tab.",
      "Click + Add Category, pick a Parent Category (leave empty for a Main Top-Level Category), choose an Icon from the 31-icon picker, and Save.",
      "Any changes sync live to the Shop page Main Categories bar and expandable left filter tree.",
    ],
    routes: [
      {
        label: "Open Category Tree Manager",
        href: "/admin/products?tab=categories",
        breadcrumb: "Admin → Products → Categories",
      },
    ],
    relatedPrompts: [
      "How to edit Homepage Colored Departments?",
      "How to add a new product?",
    ],
  },
  {
    id: "product-badges-settings",
    title: "Manage Product Design Badges ('For Orders', 'On Request', 'New Arrival') & Defaults",
    category: "Products & Categories",
    summary:
      "Customize colored product badges (which also power the colored toggle filter pills on the Home Page), default SKU prefix, warranty presets, and low-stock threshold.",
    keywords: [
      "badge",
      "badges",
      "label",
      "tag",
      "warranty",
      "preset",
      "presets",
      "for orders",
      "on request",
      "new arrival",
      "best seller",
      "color",
    ],
    phrases: [
      "product badge",
      "design badge",
      "product settings",
      "for orders badge",
      "warranty preset",
    ],
    steps: [
      "Open Products → Product Settings tab.",
      "Add, rename, recolor, toggle, or remove Product Design Badges — active badges appear both in the Product Editor and as colored filter buttons on the Home Page.",
      "Configure default SKU prefix, warranty presets, low-stock threshold, and default Price on Request mode, then click Save.",
    ],
    routes: [
      {
        label: "Open Product Settings & Badges",
        href: "/admin/products?tab=settings",
        breadcrumb: "Admin → Products → Product Settings",
      },
    ],
    relatedPrompts: ["How to add or edit products?"],
  },
  {
    id: "homepage-departments",
    title: "Edit Homepage Colored Departments & Catalog Redirect Links",
    category: "Content & Banners",
    summary:
      "Customize the colorful Retail & Wholesale Department bento cards on the Home Page — titles, color themes, wide/compact size, order, and destination URLs.",
    keywords: [
      "department",
      "departments",
      "bento",
      "card",
      "cards",
      "redirect",
      "link",
      "wholesale",
      "retail",
      "color",
      "theme",
    ],
    phrases: [
      "edit departments",
      "homepage departments",
      "department cards",
      "department colors",
      "change redirect",
    ],
    steps: [
      "Open Page Content Studio → Home Page → Departments section.",
      "Pick a color theme (8 vibrant themes), card width (Wide / Compact), linked Category, custom Redirect URL, or reorder cards with ↑ / ↓.",
      "Click Save Departments to publish live (Admins will queue for Super Admin approval).",
    ],
    requiresSuperAdminApproval: true,
    routes: [
      {
        label: "Open Homepage Departments Editor",
        href: "/admin/content?page=home&section=departments",
        breadcrumb: "Admin → Page Content Studio → Home Page → Departments",
      },
    ],
    relatedPrompts: [
      "How to change scrolling electronics brands?",
      "How to manage Categories & Sub-Categories?",
    ],
  },
  {
    id: "brands-marquee",
    title: "Edit Scrolling Electronics Brands Bar (Arduino, ESP32, SHARP, UNI-T)",
    category: "Content & Banners",
    summary:
      "Add, reorder, upload custom logos, or hide brands in the animated horizontal brands strip on the Home Page.",
    keywords: [
      "brand",
      "brands",
      "marquee",
      "scrolling",
      "arduino",
      "esp32",
      "sharp",
      "logos",
      "strip",
      "ticker",
    ],
    phrases: [
      "scrolling brands",
      "brand marquee",
      "add brand",
      "change brand logo",
      "electronics brands",
    ],
    steps: [
      "Open Page Content Studio → Home Page → Electronics Brands section.",
      "Upload a cutout logo image for any brand, reorder with ↑ / ↓, toggle visibility, or add a new brand.",
      "Click Save Brands to update the homepage marquee.",
    ],
    requiresSuperAdminApproval: true,
    routes: [
      {
        label: "Open Electronics Brands Manager",
        href: "/admin/content?page=home&section=brands",
        breadcrumb: "Admin → Page Content Studio → Home Page → Electronics Brands",
      },
    ],
    relatedPrompts: ["How to change the main company logo?"],
  },
  {
    id: "gallery-manager",
    title: "Upload or Delete Gallery Photos",
    category: "Content & Banners",
    summary:
      "Add showroom photos, new arrivals, lighting & robotics shots, or AC/lift project photos directly to the live Gallery page.",
    keywords: ["gallery", "photo", "photos", "picture", "pictures", "showroom", "album", "media"],
    phrases: ["add photo", "gallery photo", "upload gallery", "delete gallery"],
    steps: [
      "Open Page Content Studio → Gallery Page.",
      "Choose a category, enter a title & caption, upload your image (automatically optimized to WebP), and click Add to Gallery.",
      "Gallery additions publish immediately for both Admin and Super Admin roles.",
    ],
    routes: [
      {
        label: "Open Gallery Manager",
        href: "/admin/content?page=gallery",
        breadcrumb: "Admin → Page Content Studio → Gallery Page",
      },
    ],
  },
  {
    id: "orders-quotes-slips",
    title: "Handle Purchase Requests, POS Billing & WhatsApp Direct Sales",
    category: "Orders & Invoices",
    summary:
      "Inspect customer purchase requests, call or WhatsApp the customer, type unit prices by hand in POS Billing, mark Payment Received, create new WhatsApp/Walk-In POS bills, and share the PDF invoice.",
    keywords: [
      "order",
      "orders",
      "request",
      "delivery",
      "dispatch",
      "courier",
      "tracking",
      "pos",
      "bill",
      "paid",
      "unpaid",
      "quote",
      "price request",
      "whatsapp",
      "invoice",
    ],
    phrases: [
      "send quote",
      "price request",
      "new pos bill",
      "whatsapp sale",
      "payment received",
      "mark as paid",
      "arrange delivery",
      "customer request",
    ],
    steps: [
      "Open Requests & Delivery in the left sidebar to see every incoming website Request to Buy.",
      "Click any request to inspect Item Codes, Call or WhatsApp the customer directly, and type unit prices by hand to update the invoice.",
      "Once payment is arranged offline, toggle Payment Received (PAID) and click Share Invoice on WhatsApp or download the PDF.",
      "For direct WhatsApp or walk-in sales, click '+ New POS Bill (WhatsApp / Walk-In)' in Requests or POS Billing & Invoices to pick inventory items (auto-deducting stock), enter prices by hand, and issue the PDF invoice.",
    ],
    routes: [
      {
        label: "Open Requests & Delivery",
        href: "/admin/orders",
        breadcrumb: "Admin → Requests & Delivery",
      },
      {
        label: "Open POS Billing & Invoices",
        href: "/admin/invoices",
        breadcrumb: "Admin → POS Billing & Invoices",
      },
    ],
    relatedPrompts: [
      "How to create or edit a PDF Invoice?",
      "How to use the Tablet POS Numpad?",
    ],
  },
  {
    id: "invoices-billing",
    title: "Create / Edit PDF Invoices, Discounts & Price Override Approvals",
    category: "Orders & Invoices",
    summary:
      "Build official Hands Holding branded PDF invoices with auto-suggested catalog products, discounts, repeat-customer lookup, and Super Admin price-override approval.",
    keywords: [
      "invoice",
      "invoices",
      "bill",
      "billing",
      "pdf",
      "print",
      "download",
      "discount",
      "override",
      "pos",
      "estimate",
    ],
    phrases: [
      "create invoice",
      "edit invoice",
      "download pdf",
      "price override",
      "give discount",
      "billing page",
    ],
    steps: [
      "Open Invoices & Billing from the left sidebar.",
      "Click + New Invoice (or Edit on an existing order's invoice). Type customer mobile to auto-check if they are an existing repeat customer.",
      "Search and click catalog items to add them automatically — catalog prices stay locked for Admins (click 'Req. Override' to submit a custom price for Super Admin approval).",
      "Click Download PDF or Send via WhatsApp once saved.",
    ],
    routes: [
      {
        label: "Open Invoices & Billing Studio",
        href: "/admin/invoices",
        breadcrumb: "Admin → Invoices & Billing",
      },
      {
        label: "Customize Invoice Letterhead & Terms",
        href: "/admin/settings?section=invoice",
        breadcrumb: "Admin → Settings → Invoice Letterhead",
      },
    ],
    relatedPrompts: [
      "How to use the Tablet POS Numpad without system keyboard?",
      "How to view Customer CRM history?",
    ],
  },
  {
    id: "customers-crm",
    title: "View & Manage Saved Customers (CRM)",
    category: "Orders & Invoices",
    summary:
      "Look up returning buyers by mobile number, inspect total orders & lifetime spend, and start a pre-filled invoice in one click.",
    keywords: ["customer", "customers", "crm", "client", "clients", "buyer", "phone", "repeat"],
    phrases: ["find customer", "customer list", "existing customer", "customer history"],
    steps: [
      "Open Customers CRM in the left sidebar.",
      "Search by name, mobile number, or district to see total orders, total LKR spent, and saved address.",
      "Edit customer notes or launch a new pre-filled invoice directly from their profile.",
    ],
    routes: [
      {
        label: "Open Customers CRM",
        href: "/admin/customers",
        breadcrumb: "Admin → Customers CRM",
      },
    ],
  },
  {
    id: "service-requests",
    title: "Manage AC Servicing, Lift Inquiries & Contact Form Messages",
    category: "Services & Reviews",
    summary:
      "Track incoming AC wash/repair bookings, elevator quotations, and Contact page messages, assign teams, and update ticket status.",
    keywords: [
      "service",
      "services",
      "ac",
      "air",
      "elevator",
      "lift",
      "inquiry",
      "inquiries",
      "lead",
      "leads",
      "ticket",
      "message",
      "contact form",
    ],
    phrases: [
      "service request",
      "ac service",
      "elevator inquiry",
      "contact messages",
      "customer inquiry",
    ],
    steps: [
      "Open Service Requests in the left sidebar.",
      "Click any ticket to read details, reply via WhatsApp Hotline, assign a technician team, and move status from New → Site Visit → Quoted → Completed.",
    ],
    routes: [
      {
        label: "Open Service Requests",
        href: "/admin/inquiries",
        breadcrumb: "Admin → Service Requests",
      },
    ],
  },
  {
    id: "reviews-moderation",
    title: "Approve, Feature, Add, or Reject Customer & Google Reviews",
    category: "Services & Reviews",
    summary:
      "Moderate customer reviews submitted on the website before they appear in the live footer reviews carousel.",
    keywords: ["review", "reviews", "rating", "stars", "google review", "testimonial", "feedback"],
    phrases: ["approve review", "customer review", "google reviews", "moderate reviews"],
    steps: [
      "Open Reviews in the left sidebar.",
      "Review pending submissions from website visitors and click Approve to publish live, Feature to highlight, or Reject/Delete.",
      "You can also manually add verified Google Maps reviews here.",
    ],
    routes: [
      {
        label: "Open Reviews Manager",
        href: "/admin/reviews",
        breadcrumb: "Admin → Reviews",
      },
    ],
  },
  {
    id: "approvals-roles",
    title: "How Admin vs Super Admin Approvals Work",
    category: "Settings & Roles",
    summary:
      "Super Admins publish all changes live immediately. Admins manage Orders, Invoices, Products, Categories, Inquiries & Gallery directly, while Offers, Logo, Banners, Main Settings & Invoice Price Overrides queue for Super Admin approval.",
    keywords: [
      "approval",
      "approvals",
      "approve",
      "reject",
      "pending",
      "super admin",
      "role",
      "roles",
      "permission",
      "permissions",
      "access",
    ],
    phrases: [
      "pending approvals",
      "approve request",
      "why not published",
      "admin role",
      "super admin",
    ],
    steps: [
      "Open Approvals in the left sidebar (or check the Recent Approvals section on the Super Admin Dashboard).",
      "Super Admins can inspect the exact before/after diff and click Approve & Publish Live or Reject with a reason.",
      "Admins can track the real-time status (Pending / Approved / Rejected + reviewer notes) of every submitted change.",
    ],
    routes: [
      {
        label: "Open Approvals Queue",
        href: "/admin/approvals",
        breadcrumb: "Admin → Approvals",
      },
    ],
  },
  {
    id: "logo-branding-social",
    title: "Change Company Logo, Phone Numbers, Social Links & 3D Map GPS",
    category: "Settings & Roles",
    summary:
      "Update your uploaded brand logo, store tagline, separate Order/Hotline/Contact numbers, Facebook/Instagram/WhatsApp/TikTok cards, and Negombo 3D map coordinates.",
    keywords: [
      "logo",
      "branding",
      "phone",
      "mobile",
      "hotline",
      "number",
      "whatsapp",
      "social",
      "facebook",
      "instagram",
      "tiktok",
      "map",
      "gps",
      "location",
      "address",
      "hours",
      "email",
    ],
    phrases: [
      "change logo",
      "upload logo",
      "change phone number",
      "social media",
      "map coordinates",
      "opening hours",
    ],
    steps: [
      "Open Settings → Logo & Identity to upload a new PNG/WebP logo or update store name, domain & footer bio.",
      "Switch to Settings → Phones & Channels to update the hidden Orders WhatsApp, public Hotline (072 204 2204), Contact number, Social Media links, and 3D Map GPS coordinates.",
      "Click Save Settings to publish across the entire site & SEO metadata.",
    ],
    requiresSuperAdminApproval: true,
    routes: [
      {
        label: "Logo & Identity Settings",
        href: "/admin/settings?section=identity",
        breadcrumb: "Admin → Settings → Logo & Identity",
      },
      {
        label: "Phones, Socials & 3D Map GPS",
        href: "/admin/settings?section=channels",
        breadcrumb: "Admin → Settings → Phones & Channels",
      },
    ],
  },
  {
    id: "delivery-bank",
    title: "Update Delivery Charges, Free Delivery Threshold & Bank Account",
    category: "Settings & Roles",
    summary:
      "Configure Negombo, Colombo & Island-Wide courier fees, Negombo-only COD rules, optional free delivery threshold, and Bank Transfer account shown at checkout & quote pages.",
    keywords: [
      "delivery",
      "shipping",
      "fee",
      "charge",
      "charges",
      "rate",
      "rates",
      "bank",
      "account",
      "transfer",
      "cod",
      "free delivery",
    ],
    phrases: [
      "delivery charge",
      "delivery fee",
      "bank details",
      "bank account",
      "free delivery",
    ],
    steps: [
      "Open Settings → Delivery & Bank tab.",
      "Update Negombo/Gampaha, Colombo, and Island-Wide LKR courier rates (or toggle optional Free Delivery threshold).",
      "Update Bank Name, Branch, Account Holder, and Account Number, then click Save.",
    ],
    requiresSuperAdminApproval: true,
    routes: [
      {
        label: "Open Delivery & Bank Settings",
        href: "/admin/settings?section=delivery",
        breadcrumb: "Admin → Settings → Delivery & Bank",
      },
    ],
  },
  {
    id: "users-passwords",
    title: "Change Password or Add New Admin / Super Admin Accounts",
    category: "Settings & Roles",
    summary:
      "Any logged-in admin can securely update their own password; Super Admins can also create new Admin or Super Admin staff logins.",
    keywords: [
      "password",
      "reset",
      "login",
      "account",
      "user",
      "users",
      "staff",
      "security",
      "add admin",
      "create user",
    ],
    phrases: [
      "change password",
      "reset password",
      "add staff",
      "new admin",
      "create account",
    ],
    steps: [
      "Open Settings → Team & Security tab.",
      "To change your own password: enter Current Password + New Password (min 6 chars) and click Update Password.",
      "Super Admins can also add new staff accounts with either Admin (Approval Flow) or Super Admin (Full Access) role.",
    ],
    routes: [
      {
        label: "Open Team & Security Settings",
        href: "/admin/settings?section=security",
        breadcrumb: "Admin → Settings → Team & Security",
      },
    ],
  },
  {
    id: "tablet-pos-keypad",
    title: "Use Tablet POS Touch Numpad & Block System On-Screen Keyboard",
    category: "Tablet POS & Support",
    summary:
      "Use the built-in display POS Numpad + expandable QWERTY ABC keyboard on tablets — with automatic System Keyboard blocking so the tablet OS keyboard never blocks your screen.",
    keywords: [
      "keypad",
      "keyboard",
      "numpad",
      "pos",
      "pad",
      "tablet",
      "touch",
      "system keyboard",
      "typing",
      "abc",
    ],
    phrases: [
      "pos pad",
      "touch numpad",
      "disable system keyboard",
      "tablet keyboard",
      "open numpad",
    ],
    steps: [
      "Tap the 'POS Numpad' button in the bottom-right corner on Tablet/Desktop (or click 'Open POS Numpad Now' below).",
      "Ensure 'Sys Kbd Off' (green shield) is active in the POS Pad header — tapping any field highlights it in red and blocks the tablet's built-in system keyboard.",
      "Tap 'ABC' inside the POS Pad whenever you need rare text typing, or tap 'Sys Kbd Off' to re-enable the native tablet keyboard anytime.",
    ],
    routes: [
      {
        label: "Open POS Numpad Now",
        href: "#open-keypad",
        breadcrumb: "Floating Bottom-Right POS Touch Numpad",
        action: "open_keypad",
      },
      {
        label: "Open Invoices & Billing",
        href: "/admin/invoices",
        breadcrumb: "Admin → Invoices & Billing",
      },
    ],
  },
  {
    id: "developer-support",
    title: "Contact Technical Support (TechTitude Labs)",
    category: "Tablet POS & Support",
    summary:
      "Need a custom feature, bug fix, database recovery, or technical assistance? Reach the Hands Holding engineering partner directly.",
    keywords: [
      "support",
      "help",
      "developer",
      "bug",
      "error",
      "issue",
      "problem",
      "techtitude",
      "contact",
      "call",
    ],
    phrases: ["contact support", "contact developer", "report bug", "need help"],
    steps: [
      "Email Technical Support: info@techtitudelabs.com",
      "WhatsApp / Hotline: +94 74 074 7677",
      "Website: https://techtitudelabs.com",
    ],
    routes: [
      {
        label: "Open Admin Overview",
        href: "/admin",
        breadcrumb: "Admin → Store Overview",
      },
    ],
  },
];

export const QUICK_ASK_PROMPTS = [
  "I need to change the Banner, how?",
  "How to edit page-by-page website content?",
  "How to add a new product or set Price on Request?",
  "How to create a POS Bill & handle Purchase Requests?",
  "How to manage Categories & Icons?",
  "How to pause or activate Special Offers?",
  "How to use Tablet POS Pad without system keyboard?",
  "How to update delivery fees & bank details?",
];

const SYNONYMS: Record<string, string[]> = {
  hw: ["how"],
  chnge: ["change"],
  chg: ["change"],
  baner: ["banner"],
  bannr: ["banner"],
  prod: ["product"],
  prods: ["products"],
  cat: ["category"],
  cats: ["categories"],
  inv: ["invoice"],
  ofr: ["offer"],
  ofrs: ["offers"],
  deliv: ["delivery"],
  pwd: ["password"],
  pass: ["password"],
  pic: ["photo", "image"],
  pics: ["photos", "image"],
  img: ["image", "photo"],
  wa: ["whatsapp"],
  kbd: ["keyboard"],
  num: ["numpad", "number"],
  abt: ["about"],
  svc: ["service", "services"],
  rev: ["review", "reviews"],
  appr: ["approval", "approve"],
};

function normalizeQuery(raw: string): { normalized: string; tokens: string[] } {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const baseTokens = cleaned.split(" ").filter((t) => t.length >= 2);
  const expanded = new Set<string>();
  for (const t of baseTokens) {
    expanded.add(t);
    if (SYNONYMS[t]) {
      for (const s of SYNONYMS[t]) expanded.add(s);
    }
  }
  return { normalized: cleaned, tokens: Array.from(expanded) };
}

export function searchAdminHelp(query: string): AdminHelpGuide[] {
  const { normalized, tokens } = normalizeQuery(query);
  if (!normalized || tokens.length === 0) return [];

  const scored = ADMIN_HELP_GUIDES.map((guide) => {
    let score = 0;

    // Exact phrase matches (highest weight)
    for (const phrase of guide.phrases) {
      if (normalized.includes(phrase)) score += 18;
    }

    const titleLower = guide.title.toLowerCase();
    const summaryLower = guide.summary.toLowerCase();

    for (const tok of tokens) {
      if (guide.keywords.includes(tok)) {
        score += 10;
      } else if (guide.keywords.some((kw) => kw.startsWith(tok) || (tok.length >= 4 && kw.includes(tok)))) {
        score += 6;
      }
      if (titleLower.includes(tok)) score += 5;
      if (summaryLower.includes(tok)) score += 2;
    }

    return { guide, score };
  })
    .filter((item) => item.score >= 6)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((s) => s.guide);
}
