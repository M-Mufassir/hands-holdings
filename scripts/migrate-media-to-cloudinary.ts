/**
 * One-time migration: uploads all seeded product/banner/service WebPs and adaptive hero videos
 * from `public/` directly to Cloudinary (`nvdnbtud`) using deterministic public IDs,
 * writes a URL mapping manifest, updates all code references in `src/` & `prisma/schema.prisma`,
 * and rewrites all matching URLs in the live Turso Cloud database.
 *
 * Intentionally keeps tiny local-only assets in `public/`:
 *  - `public/images/brand/*` (72 KB — needed by pdfkit for zero-latency invoice PDF logos)
 *  - `public/videos/hero-poster.webp` (36 KB — 0ms LCP first-paint poster frame)
 *
 * Usage: npx tsx scripts/migrate-media-to-cloudinary.ts
 */
import "dotenv/config";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import https from "https";
import { createPrismaClient } from "../src/lib/db";
import { getCloudinaryCreds } from "../src/lib/media-storage";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");

interface UploadJob {
  localPath: string; // e.g. "/images/products/cooling/sharp-12000-btu-split-ac.webp"
  diskPath: string;
  cloudFolder: string;
  publicId: string;
  kind: "image" | "video";
  mimeType: string;
}

function signParams(params: Record<string, string>, secret: string): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(`${sorted}${secret}`).digest("hex");
}

function uploadFileToCloudinary(
  creds: { cloudName: string; apiKey: string; apiSecret: string },
  job: UploadJob,
  buffer: Buffer
): Promise<string> {
  return new Promise((resolve, reject) => {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signObj: Record<string, string> = {
      folder: job.cloudFolder,
      invalidate: "true",
      overwrite: "true",
      public_id: job.publicId,
      timestamp,
    };
    const signature = signParams(signObj, creds.apiSecret);

    const fields: Record<string, string> = {
      api_key: creds.apiKey,
      folder: job.cloudFolder,
      invalidate: "true",
      overwrite: "true",
      public_id: job.publicId,
      signature,
      timestamp,
    };

    const boundary = `----HHMigrate${crypto.randomBytes(10).toString("hex")}`;
    const parts: Buffer[] = [];
    for (const [k, v] of Object.entries(fields)) {
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`,
          "utf8"
        )
      );
    }
    const fileName = path.basename(job.diskPath);
    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${fileName}"\r\nContent-Type: ${job.mimeType}\r\n\r\n`,
        "utf8"
      )
    );
    parts.push(buffer);
    parts.push(Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"));
    const body = Buffer.concat(parts);

    const req = https.request(
      {
        hostname: "api.cloudinary.com",
        port: 443,
        path: `/v1_1/${creds.cloudName}/${job.kind}/upload`,
        method: "POST",
        family: 4,
        timeout: 60000,
        headers: {
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          "Content-Length": String(body.length),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          try {
            const json = JSON.parse(text) as { secure_url?: string; error?: { message?: string } };
            if ((res.statusCode || 500) >= 200 && (res.statusCode || 500) < 300 && json.secure_url) {
              resolve(json.secure_url);
            } else {
              reject(new Error(json.error?.message || `HTTP ${res.statusCode}: ${text.slice(0, 200)}`));
            }
          } catch {
            reject(new Error(`Invalid JSON (HTTP ${res.statusCode}): ${text.slice(0, 200)}`));
          }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error(`Timeout uploading ${job.localPath}`)));
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function walkFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await walkFiles(full)));
    } else if (e.isFile()) {
      out.push(full);
    }
  }
  return out;
}

async function collectJobs(): Promise<UploadJob[]> {
  const jobs: UploadJob[] = [];

  // 1. Images: products/, banners/, services/ (exclude brand/ which stays local for pdfkit!)
  for (const sub of ["products", "banners", "services"]) {
    const dir = path.join(PUBLIC_DIR, "images", sub);
    const files = (await walkFiles(dir)).sort();
    for (const diskPath of files) {
      const relFromPublic = path.relative(PUBLIC_DIR, diskPath).replace(/\\/g, "/");
      const localPath = `/${relFromPublic}`;
      const relFromImages = path.relative(path.join(PUBLIC_DIR, "images"), diskPath).replace(/\\/g, "/");
      const dirPart = path.dirname(relFromImages);
      const baseName = path.parse(relFromImages).name;
      const ext = path.extname(diskPath).toLowerCase();
      const mimeType =
        ext === ".webp" ? "image/webp" : ext === ".png" ? "image/png" : "image/jpeg";

      jobs.push({
        localPath,
        diskPath,
        cloudFolder: `hands-holding/seed/${dirPart}`,
        publicId: baseName,
        kind: "image",
        mimeType,
      });
    }
  }

  // 2. Hero videos (mp4 & webm — keep hero-poster.webp local!)
  const videosDir = path.join(PUBLIC_DIR, "videos");
  const vidFiles = (await walkFiles(videosDir)).sort();
  for (const diskPath of vidFiles) {
    const ext = path.extname(diskPath).toLowerCase();
    if (ext !== ".mp4" && ext !== ".webm") continue;
    const relFromPublic = path.relative(PUBLIC_DIR, diskPath).replace(/\\/g, "/");
    const localPath = `/${relFromPublic}`;
    const baseName = `${path.parse(diskPath).name}-${ext.slice(1)}`;
    jobs.push({
      localPath,
      diskPath,
      cloudFolder: "hands-holding/seed/videos",
      publicId: baseName,
      kind: "video",
      mimeType: ext === ".webm" ? "video/webm" : "video/mp4",
    });
  }

  return jobs;
}

async function runPool<T>(items: T[], concurrency: number, worker: (item: T, idx: number) => Promise<void>) {
  let nextIdx = 0;
  async function runner() {
    while (nextIdx < items.length) {
      const i = nextIdx++;
      await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => runner()));
}

function replaceAllMappedPaths(input: string, urlMap: Record<string, string>): string {
  // Sort longest keys first to avoid any prefix collision
  let result = input;
  const keys = Object.keys(urlMap).sort((a, b) => b.length - a.length);
  for (const oldPath of keys) {
    if (result.includes(oldPath)) {
      result = result.split(oldPath).join(urlMap[oldPath]);
    }
  }
  return result;
}

async function rewriteCodebase(urlMap: Record<string, string>) {
  const srcFiles = [
    ...(await walkFiles(path.join(ROOT, "src"))),
    path.join(ROOT, "prisma/schema.prisma"),
  ].filter((f) => /\.(ts|tsx|prisma)$/.test(f));

  let changedFiles = 0;
  for (const filePath of srcFiles) {
    const orig = await fs.readFile(filePath, "utf8");
    const updated = replaceAllMappedPaths(orig, urlMap);
    if (updated !== orig) {
      await fs.writeFile(filePath, updated, "utf8");
      changedFiles++;
      console.log(`  ✓ Rewrote code: ${path.relative(ROOT, filePath)}`);
    }
  }
  console.log(`Updated ${changedFiles} source files with Cloudinary URLs.`);
}

async function rewriteDatabase(urlMap: Record<string, string>) {
  const prisma = createPrismaClient();
  try {
    console.log("Updating live database URLs to Cloudinary...");

    // Categories
    const cats = await prisma.category.findMany();
    let catCount = 0;
    for (const c of cats) {
      const next = replaceAllMappedPaths(c.image, urlMap);
      if (next !== c.image) {
        await prisma.category.update({ where: { id: c.id }, data: { image: next } });
        catCount++;
      }
    }

    // Products
    const prods = await prisma.product.findMany();
    let prodCount = 0;
    for (const p of prods) {
      const next = replaceAllMappedPaths(p.imagesJson, urlMap);
      if (next !== p.imagesJson) {
        await prisma.product.update({ where: { id: p.id }, data: { imagesJson: next } });
        prodCount++;
      }
    }

    // Order Items
    const orderItems = await prisma.orderItem.findMany();
    let oiCount = 0;
    for (const oi of orderItems) {
      const next = replaceAllMappedPaths(oi.image, urlMap);
      if (next !== oi.image) {
        await prisma.orderItem.update({ where: { id: oi.id }, data: { image: next } });
        oiCount++;
      }
    }

    // Promo Banners
    const banners = await prisma.promoBanner.findMany();
    let banCount = 0;
    for (const b of banners) {
      const next = replaceAllMappedPaths(b.image, urlMap);
      if (next !== b.image) {
        await prisma.promoBanner.update({ where: { id: b.id }, data: { image: next } });
        banCount++;
      }
    }

    // Gallery Items
    const gallery = await prisma.galleryItem.findMany();
    let galCount = 0;
    for (const g of gallery) {
      const next = replaceAllMappedPaths(g.image, urlMap);
      if (next !== g.image) {
        await prisma.galleryItem.update({ where: { id: g.id }, data: { image: next } });
        galCount++;
      }
    }

    // Offer Popup Singleton
    const popup = await prisma.offerPopupConfig.findUnique({ where: { id: "default" } });
    if (popup) {
      const next = replaceAllMappedPaths(popup.bannerImage, urlMap);
      if (next !== popup.bannerImage) {
        await prisma.offerPopupConfig.update({
          where: { id: "default" },
          data: { bannerImage: next },
        });
      }
    }

    // Offer Campaigns
    const camps = await prisma.offerCampaign.findMany();
    let campCount = 0;
    for (const c of camps) {
      const next = replaceAllMappedPaths(c.bannerImage, urlMap);
      if (next !== c.bannerImage) {
        await prisma.offerCampaign.update({ where: { id: c.id }, data: { bannerImage: next } });
        campCount++;
      }
    }

    // Site Settings
    const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (settings) {
      const nextVideo = replaceAllMappedPaths(settings.heroVideo, urlMap);
      const nextImg = replaceAllMappedPaths(settings.heroImage, urlMap);
      if (nextVideo !== settings.heroVideo || nextImg !== settings.heroImage) {
        await prisma.siteSettings.update({
          where: { id: "default" },
          data: { heroVideo: nextVideo, heroImage: nextImg },
        });
      }
    }

    console.log(
      `  ✓ DB updated: ${catCount} categories, ${prodCount} products, ${oiCount} order items, ${banCount} banners, ${galCount} gallery items, ${campCount} campaigns + popup/settings`
    );
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  const creds = getCloudinaryCreds();
  if (!creds) {
    console.error("Missing Cloudinary credentials in .env");
    process.exit(1);
  }

  const jobs = await collectJobs();
  console.log(`Found ${jobs.length} static assets to upload to Cloudinary (${creds.cloudName})...`);

  const urlMap: Record<string, string> = {};
  let completed = 0;
  let totalBytes = 0;

  await runPool(jobs, 5, async (job) => {
    const buf = await fs.readFile(job.diskPath);
    totalBytes += buf.length;
    let url = "";
    let lastErr: unknown = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        url = await uploadFileToCloudinary(creds, job, buf);
        break;
      } catch (err) {
        lastErr = err;
        if (attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
    if (!url) throw lastErr;
    urlMap[job.localPath] = url;
    completed++;
    if (completed % 20 === 0 || completed === jobs.length) {
      console.log(`  • Uploaded ${completed}/${jobs.length} assets...`);
    }
  });

  console.log(
    `\n✓ Uploaded all ${completed} assets (${(totalBytes / 1024 / 1024).toFixed(2)} MB) to Cloudinary!`
  );

  // Save manifest to scratch for reference
  await fs.writeFile(
    "/home/mohamed-mufassir/.gemini/antigravity/brain/bdbf60fc-0d65-455d-a6a4-1259608c44f3/scratch/cloudinary-migration-map.json",
    JSON.stringify(urlMap, null, 2),
    "utf8"
  );

  await rewriteCodebase(urlMap);
  await rewriteDatabase(urlMap);

  console.log("\n✅ CLOUDINARY FULL MIGRATION COMPLETED SUCCESSFULLY!");
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
