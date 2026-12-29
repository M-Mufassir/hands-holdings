/**
 * Tightens all existing static WebP images in public/images/ using sharp effort-6
 * adaptive compression to minimize bandwidth and accelerate mobile load times.
 * Usage: npm run media:optimize-static
 */
import fs from "fs";
import path from "path";
import { optimizeImageForWeb } from "../src/lib/media-optimizer";

const ROOT = path.join(process.cwd(), "public", "images");

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.toLowerCase().endsWith(".webp")) out.push(full);
  }
  return out;
}

function profileForPath(filePath: string): string {
  const rel = path.relative(ROOT, filePath);
  if (rel.startsWith("brand")) return "logos";
  if (rel.startsWith("banners")) return "banners";
  if (rel.startsWith("services")) return "gallery";
  return "products";
}

async function main() {
  const files = walk(ROOT);
  let beforeTotal = 0;
  let afterTotal = 0;
  let improved = 0;

  for (const f of files) {
    const raw = fs.readFileSync(f);
    beforeTotal += raw.length;
    const profile = profileForPath(f);
    const opt = await optimizeImageForWeb(raw, profile);
    if (opt.buffer.length < raw.length * 0.96) {
      fs.writeFileSync(f, opt.buffer);
      afterTotal += opt.buffer.length;
      improved++;
    } else {
      afterTotal += raw.length;
    }
  }

  const savedKb = Math.round((beforeTotal - afterTotal) / 1024);
  const pct = Math.round(((beforeTotal - afterTotal) / Math.max(beforeTotal, 1)) * 100);
  console.log(
    `Scanned ${files.length} static WebP images -> optimized ${improved} files (saved ${savedKb} KB, -${pct}%, final total ${(afterTotal / 1024 / 1024).toFixed(2)} MB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
