import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { optimizeImageForWeb } from "@/lib/media-optimizer";
import { storeOptimizedMedia } from "@/lib/media-storage";

const MAX_RECEIPT_BYTES = 10 * 1024 * 1024; // 10 MB

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No payment receipt file provided." }, { status: 400 });
    }

    if (file.size > MAX_RECEIPT_BYTES) {
      return NextResponse.json(
        { error: "Receipt file exceeds 10 MB limit. Please upload a smaller image or PDF." },
        { status: 400 }
      );
    }

    const mime = (file.type || "").toLowerCase();
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const isPdf = mime === "application/pdf" || ext === "pdf";
    const isImage =
      mime.startsWith("image/") ||
      ["jpg", "jpeg", "png", "webp", "avif", "heic", "heif"].includes(ext);

    if (!isImage && !isPdf) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP images or PDF transfer slips are accepted." },
        { status: 400 }
      );
    }

    const rawBuf = Buffer.from(await file.arrayBuffer());
    const id = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    if (isPdf) {
      const stored = await storeOptimizedMedia({
        buffer: rawBuf,
        fileName: `receipt-${id}.pdf`,
        folder: "receipts",
        kind: "raw",
        mimeType: "application/pdf",
      });
      return NextResponse.json({
        url: stored.url,
        kind: "pdf",
        storage: stored.storage,
        originalBytes: rawBuf.length,
        optimizedBytes: rawBuf.length,
        savingsPercent: 0,
      });
    }

    // Backend Sharp pre-compression BEFORE Cloudinary upload (saves 90%+ storage & bandwidth)
    const opt = await optimizeImageForWeb(rawBuf, "receipts");
    const stored = await storeOptimizedMedia({
      buffer: opt.buffer,
      fileName: `receipt-${id}.webp`,
      folder: "receipts",
      kind: "image",
      mimeType: "image/webp",
    });

    return NextResponse.json({
      url: stored.url,
      kind: "image",
      storage: stored.storage,
      originalBytes: opt.originalBytes,
      optimizedBytes: opt.optimizedBytes,
      savingsPercent: opt.savingsPercent,
    });
  } catch (err) {
    console.error("POST /api/receipts/upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload payment receipt. Please try again." },
      { status: 500 }
    );
  }
}
