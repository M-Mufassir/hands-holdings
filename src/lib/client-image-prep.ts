"use client";

/**
 * Browser-side image pre-processor before uploading to Vercel Serverless Functions.
 *
 * Why this matters on Vercel Hobby / Free Tier:
 * - Vercel Serverless Functions enforce a strict 4.5 MB request body cap (413 error).
 * - Modern smartphone photos (48MP JPEG/PNG) are often 6–15 MB.
 * - Pre-downscaling oversized images in-browser via HTML Canvas to <= 1600px WebP/JPEG
 *   shrinks uploads to ~200–450 KB BEFORE hitting Vercel, eliminating 413 failures and
 *   saving mobile data, while the backend Sharp pipeline applies final effort-6 WebP
 *   compression (~25–65 KB) before storing in Cloudinary.
 */

const SKIP_BELOW_BYTES = 750 * 1024; // Files under 750 KB go straight to backend Sharp

export async function prepareImageForUpload(
  file: File,
  folder = "general"
): Promise<File> {
  if (typeof window === "undefined") return file;
  const mime = (file.type || "").toLowerCase();
  if (!mime.startsWith("image/") || mime === "image/gif" || mime === "image/svg+xml") {
    return file;
  }
  if (file.size <= SKIP_BELOW_BYTES) {
    return file;
  }

  const maxDim =
    folder === "logos" || folder === "brands"
      ? 800
      : folder === "products"
      ? 1200
      : folder === "receipts"
      ? 1400
      : 1600;

  try {
    const bitmap = await loadImageElement(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const targetW = Math.max(1, Math.round(bitmap.width * scale));
    const targetH = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const outType =
      folder === "logos" || folder === "brands" || mime === "image/png"
        ? "image/webp"
        : "image/jpeg";

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), outType, 0.86)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "upload";
    const ext = outType === "image/webp" ? "webp" : "jpg";
    return new File([blob], `${baseName}.${ext}`, {
      type: outType,
      lastModified: Date.now(),
    });
  } catch {
    // Graceful fallback if browser cannot decode format (e.g. HEIC) -> backend Sharp handles it
    return file;
  }
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
