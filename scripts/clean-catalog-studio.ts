/**
 * Studio-cleans all PDF-extracted catalog images & optimizes regenerated studio photos
 * to ultra-lightweight pure-white-seamless WebPs (~10-28 KB each).
 *
 * Usage: npx tsx scripts/clean-catalog-studio.ts
 */
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

sharp.cache(false);

const ROOT = process.cwd();
const CATALOG_DIR = path.join(ROOT, "public/images/products/catalog");
const ARTIFACT_DIR =
  "/home/mohamed-mufassir/.gemini/antigravity/brain/bdbf60fc-0d65-455d-a6a4-1259608c44f3";

const REGEN_PREFIX_TARGETS: Array<{ prefix: string; dest: string }> = [
  { prefix: "sharp_12000_btu_split_ac", dest: "public/images/products/cooling/sharp-12000-btu-split-ac.webp" },
  { prefix: "akko_star_56_ceiling_fan", dest: "public/images/products/cooling/akko-star-56-ceiling-fan.webp" },
  { prefix: "pipestation_turbo_map_torch", dest: "public/images/products/cooling/pipestation-turbo-map-torch.webp" },
  { prefix: "akra_50w_solar_ceiling_light", dest: "public/images/products/lighting/akra-50w-solar-ceiling-light.webp" },
  { prefix: "akra_led_bulbs_pack", dest: "public/images/products/lighting/akra-led-bulbs-pack.webp" },
  { prefix: "bixton_led_bulbs_series", dest: "public/images/products/lighting/bixton-led-bulbs-series.webp" },
  { prefix: "pulse_spot_welder_8000w", dest: "public/images/products/tools/pulse-spot-welder-8000w.webp" },
  { prefix: "docreate_handheld_spot_welder", dest: "public/images/products/tools/docreate-handheld-spot-welder.webp" },
  { prefix: "digital_soldering_iron_5134", dest: "public/images/products/tools/digital-soldering-iron-5134.webp" },
  { prefix: "absbiy_ns451_wire_stripper", dest: "public/images/products/tools/absbiy-ns451-wire-stripper.webp" },
  { prefix: "01209_arduino_uno_r3_dip", dest: "public/images/products/catalog/01209-arduino-uno-r3-dip.webp" },
  { prefix: "01208_l298n_motor_driver", dest: "public/images/products/catalog/01208-l298n-motor-driver.webp" },
  { prefix: "01257_rfid_rc522", dest: "public/images/products/catalog/01257-rfid-rc522.webp" },
  { prefix: "01302_dht11_sensor", dest: "public/images/products/catalog/01302-dht11-sensor.webp" },
  { prefix: "01404_esp32_s3_dual_typec", dest: "public/images/products/catalog/01404-esp32-s3-dual-typec.webp" },
  { prefix: "01618_30a_solar_controller", dest: "public/images/products/catalog/01618-30a-solar-controller.webp" },
];

/**
 * Edge-connected flood fill that turns outer off-white / light-grey PDF scan boxes
 * into pure seamless #FFFFFF without touching white interior surfaces (e.g. RFID card).
 */
async function cleanStudioWhiteSquare(
  inputPath: string,
  outputPath: string,
  size = 540,
  quality = 78,
  isRegen = false
) {
  // Regenerated studio photos already have pure seamless #FFFFFF studio backdrops & soft shadows
  if (isRegen) {
    const webpBuf = await sharp(inputPath)
      .flatten({ background: "#ffffff" })
      .resize(size, size, {
        fit: "cover",
        position: "centre",
        kernel: sharp.kernel.lanczos3,
      })
      .sharpen({ sigma: 0.45 })
      .webp({ quality, effort: 5 })
      .toBuffer();

    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, webpBuf);
    return webpBuf.length;
  }

  const { data, info } = await sharp(inputPath)
    .flatten({ background: "#ffffff" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const buf = Buffer.from(data);

  const isBgPixel = (idx: number) => {
    const r = buf[idx];
    const g = buf[idx + 1];
    const b = buf[idx + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const threshold = isRegen ? 244 : 226;
    const maxChroma = isRegen ? 12 : 20;
    return min >= threshold && chroma <= maxChroma;
  };

  // BFS flood-fill starting strictly from the outer 1px border
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    if (!isBgPixel(p * 4)) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < w; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryEnqueue(0, y);
    tryEnqueue(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const idx = p * 4;
    buf[idx] = 255;
    buf[idx + 1] = 255;
    buf[idx + 2] = 255;
    buf[idx + 3] = 255;

    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) tryEnqueue(x - 1, y);
    if (x + 1 < w) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y + 1 < h) tryEnqueue(x, y + 1);
  }

  // Tight bounding box of non-pure-white pixels
  let minX = w,
    minY = h,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (buf[idx] < 250 || buf[idx + 1] < 250 || buf[idx + 2] < 250) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  let pipeline = sharp(buf, { raw: { width: w, height: h, channels: 4 } }).removeAlpha();

  if (!isRegen && maxX > minX + 12 && maxY > minY + 12) {
    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    pipeline = pipeline.extract({ left: minX, top: minY, width: cw, height: ch });
  }

  const innerSize = isRegen ? size : Math.round(size * 0.86);

  const webpBuf = await pipeline
    .resize(innerSize, innerSize, {
      fit: "contain",
      background: "#ffffff",
      kernel: sharp.kernel.lanczos3,
    })
    .extend(
      isRegen
        ? { top: 0, bottom: 0, left: 0, right: 0, background: "#ffffff" }
        : {
            top: Math.floor((size - innerSize) / 2),
            bottom: size - innerSize - Math.floor((size - innerSize) / 2),
            left: Math.floor((size - innerSize) / 2),
            right: size - innerSize - Math.floor((size - innerSize) / 2),
            background: "#ffffff",
          }
    )
    .modulate({ saturation: isRegen ? 1.03 : 1.06 })
    .sharpen({ sigma: isRegen ? 0.55 : 0.85 })
    .webp({ quality, effort: 4 })
    .toBuffer();

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, webpBuf);
  return webpBuf.length;
}

async function main() {
  let totalBytes = 0;
  let regenCount = 0;
  const regenCatalogBasenames = new Set<string>();

  let artifactFiles: string[] = [];
  try {
    artifactFiles = (await fs.readdir(ARTIFACT_DIR))
      .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
      .sort()
      .reverse(); // latest timestamp first
  } catch {
    artifactFiles = [];
  }

  // 1. Optimize all AI-regenerated flagship + featured studio photos from artifact dir
  for (const target of REGEN_PREFIX_TARGETS) {
    const match = artifactFiles.find((f) => f.toLowerCase().startsWith(target.prefix.toLowerCase()));
    if (!match) {
      continue;
    }
    const srcPath = path.join(ARTIFACT_DIR, match);
    const destPath = path.join(ROOT, target.dest);
    const bytes = await cleanStudioWhiteSquare(srcPath, destPath, 640, 80, true);
    totalBytes += bytes;
    regenCount++;
    if (target.dest.includes("/catalog/")) {
      regenCatalogBasenames.add(path.basename(target.dest));
    }
    console.log(`  ✓ REGEN  ${target.dest} <- ${match} (${(bytes / 1024).toFixed(1)} KB)`);
  }

  // 2. Studio-clean all remaining PDF-extracted catalog WebPs
  const skipCatalog = process.argv.includes("--regen-only");
  let cleanedCount = 0;
  if (!skipCatalog) {
    const catalogFiles = (await fs.readdir(CATALOG_DIR))
      .filter((f) => f.endsWith(".webp"))
      .sort();

    for (const file of catalogFiles) {
      if (regenCatalogBasenames.has(file)) continue;
      const fullPath = path.join(CATALOG_DIR, file);
      const bytes = await cleanStudioWhiteSquare(fullPath, fullPath, 540, 78, false);
      totalBytes += bytes;
      cleanedCount++;
      if (cleanedCount % 20 === 0 || cleanedCount === catalogFiles.length) {
        console.log(`  • Cleaned ${cleanedCount}/${catalogFiles.length} catalog images...`);
      }
    }
  }

  console.log(
    `\nDone! Optimized ${regenCount} regenerated studio products + studio-cleaned ${cleanedCount} catalog items.`
  );
  console.log(`Total processed payload: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error("Studio image cleaner failed:", err);
  process.exit(1);
});
