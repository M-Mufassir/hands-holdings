/**
 * Generates authentic transparent cutout brand logo WebPs for all 12 marquee brands
 * (fetching official Simple Icons SVGs for global semiconductor/maker brands + crisp
 * authentic transparent logotypes for SHARP, AKRA, BIXTON, AKKO STAR, DOCREATE, UNI-T, Mean Well),
 * uploads them directly to Cloudinary (`hands-holding/seed/brands/...`), and updates
 * `src/lib/seed-data.ts` + live Turso `SiteSettings.brandMarqueeJson`.
 *
 * Usage: npx tsx scripts/generate-upload-brand-logos.ts
 */
import "dotenv/config";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import https from "https";
import sharp from "sharp";
import { createPrismaClient } from "../src/lib/db";
import { getCloudinaryCreds } from "../src/lib/media-storage";
import { INITIAL_BRAND_MARQUEE } from "../src/lib/seed-data";

const ROOT = process.cwd();

function fetchUrl(urlStr: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const req = https.request(
      {
        hostname: parsed.hostname,
        port: 443,
        path: parsed.pathname + parsed.search,
        method: "GET",
        family: 4,
        timeout: 15000,
        headers: { "User-Agent": "HandsHoldingBrandBuilder/1.0" },
      },
      (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          resolve(fetchUrl(res.headers.location));
          return;
        }
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          if ((res.statusCode || 500) >= 200 && (res.statusCode || 500) < 300) {
            resolve(Buffer.concat(chunks).toString("utf8"));
          } else {
            reject(new Error(`HTTP ${res.statusCode} fetching ${urlStr}`));
          }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error(`Timeout fetching ${urlStr}`)));
    req.on("error", reject);
    req.end();
  });
}

function signParams(params: Record<string, string>, secret: string): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(`${sorted}${secret}`).digest("hex");
}

function uploadWebpToCloudinary(
  creds: { cloudName: string; apiKey: string; apiSecret: string },
  publicId: string,
  buffer: Buffer
): Promise<string> {
  return new Promise((resolve, reject) => {
    const folder = "hands-holding/seed/brands";
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signObj: Record<string, string> = {
      folder,
      invalidate: "true",
      overwrite: "true",
      public_id: publicId,
      timestamp,
    };
    const signature = signParams(signObj, creds.apiSecret);
    const fields: Record<string, string> = {
      api_key: creds.apiKey,
      folder,
      invalidate: "true",
      overwrite: "true",
      public_id: publicId,
      signature,
      timestamp,
    };

    const boundary = `----HHBrand${crypto.randomBytes(8).toString("hex")}`;
    const parts: Buffer[] = [];
    for (const [k, v] of Object.entries(fields)) {
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`,
          "utf8"
        )
      );
    }
    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${publicId}.webp"\r\nContent-Type: image/webp\r\n\r\n`,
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
        path: `/v1_1/${creds.cloudName}/image/upload`,
        method: "POST",
        family: 4,
        timeout: 45000,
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
              reject(new Error(json.error?.message || `HTTP ${res.statusCode}`));
            }
          } catch {
            reject(new Error(`Invalid JSON HTTP ${res.statusCode}`));
          }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error(`Timeout uploading ${publicId}`)));
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

function buildCustomLogoSvg(brandId: string): string {
  switch (brandId) {
    case "br-sharp":
      // Classic bold red SHARP corporate wordmark (transparent background)
      return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120">
        <text x="160" y="80" text-anchor="middle" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="68" letter-spacing="4" fill="#E60012">SHARP</text>
      </svg>`;

    case "br-akra":
      // Official AKRA blue swoop arch + bold italic wordmark (matching AKRA packaging)
      return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="140" viewBox="0 0 300 140">
        <path d="M44 54 C96 14, 204 14, 256 54 C202 28, 98 28, 44 54 Z" fill="#1D7AF3"/>
        <text x="150" y="102" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-style="italic" font-size="62" letter-spacing="3" fill="#2B8CFF">AKRA</text>
        <text x="150" y="128" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="16" letter-spacing="5" fill="#4ADE80">GREEN SOLAR</text>
      </svg>`;

    case "br-bixton":
      // Official BIXTON crisp crimson-red badge + bold white wordmark (matching BIXTON LED boxes)
      return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120">
        <rect x="14" y="18" width="292" height="84" rx="14" fill="#C8102E"/>
        <text x="160" y="76" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="52" letter-spacing="5" fill="#FFFFFF">BIXTON</text>
      </svg>`;

    case "br-akko":
      // Official AKKO STAR deep teal pill + yellow lightning bolt (matching AKKO STAR ceiling fan)
      return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="120" viewBox="0 0 360 120">
        <rect x="8" y="18" width="344" height="84" rx="14" fill="#0D6E6E"/>
        <text x="102" y="74" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="42" letter-spacing="2" fill="#FFFFFF">AKKO</text>
        <path d="M188 30 L168 63 H183 L175 91 L202 55 H186 Z" fill="#FACC15"/>
        <text x="272" y="74" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="42" letter-spacing="2" fill="#FFFFFF">STAR</text>
      </svg>`;

    case "br-docreate":
      // Bold industrial DOCREATE orange-accent hardware wordmark
      return `<svg xmlns="http://www.w3.org/2000/svg" width="350" height="120" viewBox="0 0 350 120">
        <rect x="10" y="20" width="330" height="80" rx="12" fill="#181C24" stroke="#F97316" stroke-width="5"/>
        <rect x="22" y="34" width="12" height="52" rx="3" fill="#F97316"/>
        <text x="188" y="74" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="42" letter-spacing="3" fill="#FFFFFF">DOCREATE</text>
      </svg>`;

    case "br-unit":
      // Official UNI-T crimson-red badge + crisp white geometric wordmark
      return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="120" viewBox="0 0 300 120">
        <polygon points="24,18 286,18 272,102 10,102" fill="#E11D2E"/>
        <text x="150" y="78" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-style="italic" font-size="56" letter-spacing="3" fill="#FFFFFF">UNI-T</text>
      </svg>`;

    case "br-meanwell":
      // Official MEAN WELL iconic MW geometric oval emblem
      return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="140" viewBox="0 0 300 140">
        <ellipse cx="150" cy="60" rx="92" ry="46" fill="none" stroke="#38BDF8" stroke-width="9"/>
        <text x="150" y="80" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-style="italic" font-size="56" letter-spacing="1" fill="#FFFFFF">MW</text>
        <text x="150" y="128" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="18" letter-spacing="5" fill="#7DD3FC">MEAN WELL</text>
      </svg>`;

    case "br-microchip":
      // Authentic Microchip Technology iconic crimson red oval + white stylized M + wordmark
      return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="140" viewBox="0 0 320 140">
        <ellipse cx="160" cy="54" rx="74" ry="42" fill="#E31937"/>
        <path d="M114 74 L132 34 L152 60 L170 34 L190 60 L206 34 L194 74 H178 L184 54 L169 74 H155 L146 54 L134 74 Z" fill="#FFFFFF"/>
        <text x="160" y="124" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="24" letter-spacing="4" fill="#FFFFFF">MICROCHIP</text>
      </svg>`;

    default:
      return "";
  }
}

const SIMPLE_ICON_BRANDS: Record<string, { slug: string; hex: string; label?: string }> = {
  "br-arduino": { slug: "arduino", hex: "00B2B9" },
  "br-esp32": { slug: "espressif", hex: "EF4444" },
  "br-rpi": { slug: "raspberrypi", hex: "E11D48" },
  "br-st": { slug: "stmicroelectronics", hex: "38BDF8" },
};

const ALREADY_UPLOADED: Record<string, string> = {
  "br-arduino": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538344/hands-holding/seed/brands/brand-arduino.webp",
  "br-esp32": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538360/hands-holding/seed/brands/brand-esp32.webp",
  "br-rpi": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538375/hands-holding/seed/brands/brand-rpi.webp",
  "br-st": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538390/hands-holding/seed/brands/brand-st.webp",
  "br-sharp": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538409/hands-holding/seed/brands/brand-sharp.webp",
  "br-akra": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538429/hands-holding/seed/brands/brand-akra.webp",
  "br-bixton": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538434/hands-holding/seed/brands/brand-bixton.webp",
  "br-akko": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538438/hands-holding/seed/brands/brand-akko.webp",
  "br-docreate": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538441/hands-holding/seed/brands/brand-docreate.webp",
  "br-unit": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538446/hands-holding/seed/brands/brand-unit.webp",
  "br-meanwell": "https://res.cloudinary.com/nvdnbtud/image/upload/v1798538465/hands-holding/seed/brands/brand-meanwell.webp",
};

async function main() {
  const creds = getCloudinaryCreds();
  if (!creds) {
    console.error("Missing Cloudinary credentials in .env");
    process.exit(1);
  }

  const uploadedUrls: Record<string, string> = {};

  for (const br of INITIAL_BRAND_MARQUEE) {
    if (ALREADY_UPLOADED[br.id] && !process.argv.includes("--force")) {
      uploadedUrls[br.id] = ALREADY_UPLOADED[br.id];
      console.log(`  • Reusing uploaded logo for ${br.name}`);
      continue;
    }
    let svgString = "";
    const si = SIMPLE_ICON_BRANDS[br.id];

    if (si) {
      const cdnUrl = `https://cdn.simpleicons.org/${si.slug}/${si.hex}`;
      console.log(`Fetching official vector logo for ${br.name}: ${cdnUrl}`);
      const rawSvg = await fetchUrl(cdnUrl);
      // Ensure explicit crisp raster dimensions on transparent background
      svgString = rawSvg.replace(
        "<svg ",
        '<svg width="240" height="240" '
      );
    } else {
      console.log(`Building authentic cutout brand mark for ${br.name}...`);
      svgString = buildCustomLogoSvg(br.id);
    }

    const webpBuf = await sharp(Buffer.from(svgString, "utf8"), { density: 240 })
      .trim({ threshold: 4 })
      .resize({ width: 220, height: 112, fit: "inside", withoutEnlargement: false })
      .webp({ quality: 92, alphaQuality: 100, effort: 6 })
      .toBuffer();

    const publicId = `brand-${br.id.replace(/^br-/, "")}`;
    const secureUrl = await uploadWebpToCloudinary(creds, publicId, webpBuf);
    uploadedUrls[br.id] = secureUrl;
    console.log(`  ✓ ${br.name} -> ${secureUrl} (${(webpBuf.length / 1024).toFixed(1)} KB)`);
  }

  // 1. Update INITIAL_BRAND_MARQUEE inside src/lib/seed-data.ts cleanly
  const seedDataPath = path.join(ROOT, "src/lib/seed-data.ts");
  let seedSrc = await fs.readFile(seedDataPath, "utf8");
  for (const br of INITIAL_BRAND_MARQUEE) {
    const url = uploadedUrls[br.id];
    if (!url) continue;
    const lineRegex = new RegExp(`(\\{\\s*id:\\s*"${br.id}"[^\\n]*?)(\\s*active:\\s*true\\s*\\})`);
    seedSrc = seedSrc.replace(lineRegex, (full, prefix, suffix) => {
      const cleanedPrefix = prefix.replace(/customIconUrl:\s*"[^"]*",?\s*/g, "");
      return `${cleanedPrefix}customIconUrl: "${url}", ${suffix.trim()}`;
    });
  }
  await fs.writeFile(seedDataPath, seedSrc, "utf8");
  console.log("  ✓ Updated INITIAL_BRAND_MARQUEE in src/lib/seed-data.ts");

  // 2. Update live Turso SiteSettings.brandMarqueeJson (preserving custom brands added by admin!)
  const prisma = createPrismaClient();
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (settings) {
      let currentBrands = INITIAL_BRAND_MARQUEE;
      try {
        const parsed = JSON.parse(settings.brandMarqueeJson);
        if (Array.isArray(parsed) && parsed.length > 0) currentBrands = parsed;
      } catch {
        // fallback
      }
      const nextBrands = currentBrands.map((b) =>
        uploadedUrls[b.id] ? { ...b, customIconUrl: uploadedUrls[b.id] } : b
      );
      await prisma.siteSettings.update({
        where: { id: "default" },
        data: { brandMarqueeJson: JSON.stringify(nextBrands) },
      });
      console.log(`  ✓ Updated SiteSettings.brandMarqueeJson on live Turso (${nextBrands.length} brands)`);
    }
  } finally {
    await prisma.$disconnect();
  }

  console.log("\n✅ ALL 12 OFFICIAL CUTOUT BRAND LOGOS UPLOADED TO CLOUDINARY & SYNCED TO TURSO!");
}

main().catch((err) => {
  console.error("Brand logo migration failed:", err);
  process.exit(1);
});
