/**
 * Pushes the Prisma SQLite schema cleanly and idempotently to the remote Turso libSQL database.
 * Usage: npm run db:push:turso
 */
import "dotenv/config";
import dns from "dns";
import { execSync } from "child_process";
import { createClient } from "@libsql/client";

dns.setDefaultResultOrder("ipv4first");

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url || !authToken) {
    console.error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN in .env");
    process.exit(1);
  }

  console.log(`Connecting to Turso: ${url}`);
  const client = createClient({ url, authToken });

  // Generate authoritative SQLite DDL straight from prisma/schema.prisma
  const rawSql = execSync(
    "npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script",
    { encoding: "utf8" }
  );

  // Convert CREATE TABLE / CREATE [UNIQUE] INDEX to idempotent IF NOT EXISTS
  const idempotentSql = rawSql
    .replace(/CREATE TABLE\s+"([^"]+)"/g, 'CREATE TABLE IF NOT EXISTS "$1"')
    .replace(/CREATE UNIQUE INDEX\s+"([^"]+)"/g, 'CREATE UNIQUE INDEX IF NOT EXISTS "$1"')
    .replace(/CREATE INDEX\s+"([^"]+)"/g, 'CREATE INDEX IF NOT EXISTS "$1"');

  // Split statements safely on semicolon followed by newline
  const statements = idempotentSql
    .split(/;\s*\n/)
    .map((s) =>
      s
        .split("\n")
        .filter((line) => !line.trim().startsWith("--"))
        .join("\n")
        .trim()
    )
    .filter(Boolean);

  console.log(`Applying ${statements.length} DDL statements to Turso...`);
  let executed = 0;
  for (const stmt of statements) {
    await client.execute(stmt);
    executed++;
  }

  // Idempotent additive column migrations for existing live Turso tables
  const invItemCols = await client.execute('PRAGMA table_info("InvoiceItem")');
  const hasOrigPrice = invItemCols.rows.some((r) => String(r.name) === "originalPriceLKR");
  if (!hasOrigPrice) {
    await client.execute('ALTER TABLE "InvoiceItem" ADD COLUMN "originalPriceLKR" INTEGER');
    console.log('✓ Added missing column InvoiceItem.originalPriceLKR on Turso');
  }

  const catCols = await client.execute('PRAGMA table_info("Category")');
  const existingCatColNames = new Set(catCols.rows.map((r) => String(r.name)));
  if (!existingCatColNames.has("parentId")) {
    await client.execute('ALTER TABLE "Category" ADD COLUMN "parentId" TEXT');
    console.log('✓ Added missing column Category.parentId on Turso');
  }
  if (!existingCatColNames.has("iconKey")) {
    await client.execute(`ALTER TABLE "Category" ADD COLUMN "iconKey" TEXT NOT NULL DEFAULT 'cpu'`);
    console.log('✓ Added missing column Category.iconKey on Turso');
  }

  const prodCols = await client.execute('PRAGMA table_info("Product")');
  const existingProdCols = new Set(prodCols.rows.map((r) => String(r.name)));
  if (!existingProdCols.has("priceOnRequest")) {
    await client.execute('ALTER TABLE "Product" ADD COLUMN "priceOnRequest" BOOLEAN NOT NULL DEFAULT 1');
    console.log('✓ Added missing column Product.priceOnRequest on Turso');
  }

  const orderCols = await client.execute('PRAGMA table_info("Order")');
  const existingOrderCols = new Set(orderCols.rows.map((r) => String(r.name)));
  if (!existingOrderCols.has("isPriceRequest")) {
    await client.execute('ALTER TABLE "Order" ADD COLUMN "isPriceRequest" BOOLEAN NOT NULL DEFAULT 0');
    console.log('✓ Added missing column Order.isPriceRequest on Turso');
  }

  const orderItemCols = await client.execute('PRAGMA table_info("OrderItem")');
  const existingOrderItemCols = new Set(orderItemCols.rows.map((r) => String(r.name)));
  if (!existingOrderItemCols.has("priceOnRequest")) {
    await client.execute('ALTER TABLE "OrderItem" ADD COLUMN "priceOnRequest" BOOLEAN NOT NULL DEFAULT 0');
    console.log('✓ Added missing column OrderItem.priceOnRequest on Turso');
  }

  const settingsCols = await client.execute('PRAGMA table_info("SiteSettings")');
  const existingSettingsColNames = new Set(settingsCols.rows.map((r) => String(r.name)));
  const additiveSiteColumns: Array<[string, string]> = [
    ["salesEmail", `TEXT NOT NULL DEFAULT 'sales@handsholding.lk'`],
    ["websiteUrl", `TEXT NOT NULL DEFAULT 'www.handsholding.lk'`],
    ["footerAbout", `TEXT NOT NULL DEFAULT ''`],
    ["socialLinksJson", `TEXT NOT NULL DEFAULT '{}'`],
    ["invoiceConfigJson", `TEXT NOT NULL DEFAULT '{}'`],
    ["mapCoordsJson", `TEXT NOT NULL DEFAULT '{}'`],
    ["productSettingsJson", `TEXT NOT NULL DEFAULT '{}'`],
    ["homepageDepartmentsJson", `TEXT NOT NULL DEFAULT '[]'`],
    ["pageCopyJson", `TEXT NOT NULL DEFAULT '{}'`],
    ["launchConfigJson", `TEXT NOT NULL DEFAULT '{}'`],
  ];
  for (const [colName, colDef] of additiveSiteColumns) {
    if (!existingSettingsColNames.has(colName)) {
      await client.execute(`ALTER TABLE "SiteSettings" ADD COLUMN "${colName}" ${colDef}`);
      console.log(`✓ Added missing column SiteSettings.${colName} on Turso`);
    }
  }

  const galleryCols = await client.execute('PRAGMA table_info("GalleryItem")');
  if (!galleryCols.rows.some((r) => String(r.name) === "layout")) {
    await client.execute(`ALTER TABLE "GalleryItem" ADD COLUMN "layout" TEXT NOT NULL DEFAULT 'auto'`);
    console.log('✓ Added missing column GalleryItem.layout on Turso');
  }

  // Verify live tables on Turso
  const tablesRes = await client.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
  );
  const tableNames = tablesRes.rows.map((r) => String(r.name));
  console.log(`✓ Executed ${executed} statements. Live Turso tables (${tableNames.length}):`);
  console.log("  " + tableNames.join(", "));
  client.close();
}

main().catch((err) => {
  console.error("Turso schema push failed:", err);
  process.exit(1);
});
