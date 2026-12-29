import sharp from "sharp";

export type MediaOptimizationProfile =
  | "products"
  | "logos"
  | "brands"
  | "banners"
  | "offers"
  | "gallery"
  | "receipts"
  | "general";

interface ProfileConfig {
  maxWidth: number;
  maxHeight: number;
  quality: number;
  fallbackQuality: number;
  targetMaxBytes: number;
  alphaQuality?: number;
}

const PROFILE_CONFIGS: Record<MediaOptimizationProfile, ProfileConfig> = {
  logos: {
    maxWidth: 480,
    maxHeight: 240,
    quality: 84,
    fallbackQuality: 76,
    targetMaxBytes: 45 * 1024,
    alphaQuality: 90,
  },
  brands: {
    maxWidth: 256,
    maxHeight: 256,
    quality: 82,
    fallbackQuality: 74,
    targetMaxBytes: 25 * 1024,
    alphaQuality: 88,
  },
  products: {
    maxWidth: 800,
    maxHeight: 800,
    quality: 76,
    fallbackQuality: 66,
    targetMaxBytes: 90 * 1024,
  },
  receipts: {
    maxWidth: 1000,
    maxHeight: 1400,
    quality: 72,
    fallbackQuality: 62,
    targetMaxBytes: 120 * 1024,
  },
  banners: {
    maxWidth: 1280,
    maxHeight: 800,
    quality: 76,
    fallbackQuality: 66,
    targetMaxBytes: 140 * 1024,
  },
  offers: {
    maxWidth: 1200,
    maxHeight: 900,
    quality: 76,
    fallbackQuality: 66,
    targetMaxBytes: 130 * 1024,
  },
  gallery: {
    maxWidth: 1200,
    maxHeight: 960,
    quality: 76,
    fallbackQuality: 66,
    targetMaxBytes: 130 * 1024,
  },
  general: {
    maxWidth: 1080,
    maxHeight: 1080,
    quality: 76,
    fallbackQuality: 66,
    targetMaxBytes: 110 * 1024,
  },
};

export interface OptimizedImageOutput {
  buffer: Buffer;
  width: number;
  height: number;
  originalBytes: number;
  optimizedBytes: number;
  savingsPercent: number;
}

/**
 * Backend image optimization pipeline designed to minimize Cloudinary storage,
 * bandwidth, and transformation credits (0 on-the-fly Cloudinary transformations needed).
 *
 * - Strips EXIF/GPS metadata
 * - Auto-rotates based on EXIF orientation
 * - Downscales cleanly to exact slot dimensions without upscaling
 * - Encodes adaptive effort-6 WebP with automatic second-pass compression if above target budget
 */
export async function optimizeImageForWeb(
  inputBuffer: Buffer,
  folderRaw = "general"
): Promise<OptimizedImageOutput> {
  const key = (folderRaw.toLowerCase() as MediaOptimizationProfile) in PROFILE_CONFIGS
    ? (folderRaw.toLowerCase() as MediaOptimizationProfile)
    : "general";
  const cfg = PROFILE_CONFIGS[key];
  const originalBytes = inputBuffer.length;

  const basePipeline = sharp(inputBuffer, { failOn: "none" })
    .rotate()
    .resize({
      width: cfg.maxWidth,
      height: cfg.maxHeight,
      fit: "inside",
      withoutEnlargement: true,
    });

  // First pass: sharp effort-6 WebP (metadata stripped by default)
  let result = await basePipeline
    .clone()
    .webp({
      quality: cfg.quality,
      alphaQuality: cfg.alphaQuality ?? 80,
      effort: 6,
      smartSubsample: true,
    })
    .toBuffer({ resolveWithObject: true });

  // Adaptive second pass if image still exceeds byte budget (saves Cloudinary bandwidth)
  if (result.data.length > cfg.targetMaxBytes) {
    const secondPass = await basePipeline
      .clone()
      .webp({
        quality: cfg.fallbackQuality,
        alphaQuality: cfg.alphaQuality ?? 75,
        effort: 6,
        smartSubsample: true,
      })
      .toBuffer({ resolveWithObject: true });
    if (secondPass.data.length < result.data.length) {
      result = secondPass;
    }
  }

  const optimizedBytes = result.data.length;
  const savingsPercent = Math.max(
    0,
    Math.round((1 - optimizedBytes / Math.max(originalBytes, 1)) * 100)
  );

  return {
    buffer: result.data,
    width: result.info.width,
    height: result.info.height,
    originalBytes,
    optimizedBytes,
    savingsPercent,
  };
}
