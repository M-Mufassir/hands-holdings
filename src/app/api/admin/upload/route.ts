import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import { execFile } from "child_process";
import { promisify } from "util";
import { getLiveAdminSession } from "@/lib/auth";
import { optimizeImageForWeb } from "@/lib/media-optimizer";
import { storeOptimizedMedia } from "@/lib/media-storage";
import { syncImageToGallery } from "@/lib/media-library";
import { GalleryItem } from "@/lib/types";
import { slugify } from "@/lib/utils";

const execFileAsync = promisify(execFile);

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const session = await getLiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "general");
    const safeFolder = folderRaw.replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "general";
    const addToGallery = String(formData.get("addToGallery") || "") === "true";
    const galleryTitle = String(formData.get("galleryTitle") || "").trim();
    const galleryCategory = String(formData.get("galleryCategory") || "").trim();
    const galleryCaption = String(formData.get("galleryCaption") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const mime = (file.type || "").toLowerCase();
    const extLower = path.extname(file.name).toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const originalBytes = buffer.length;

    const baseName = slugify(path.parse(file.name).name).slice(0, 48) || "media";
    const stamp = Date.now();

    // 1. IMAGE AUTO-OPTIMIZATION -> Adaptive Compressed WebP in backend BEFORE Cloudinary upload
    const isImage =
      mime.startsWith("image/") ||
      [".jpg", ".jpeg", ".png", ".webp", ".avif", ".heic", ".heif", ".gif"].includes(extLower);

    if (isImage) {
      if (originalBytes > 25 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Image exceeds maximum size (25 MB)." },
          { status: 400 }
        );
      }

      const opt = await optimizeImageForWeb(buffer, safeFolder);
      const fileName = `${baseName}-${stamp}.webp`;
      const stored = await storeOptimizedMedia({
        buffer: opt.buffer,
        fileName,
        folder: safeFolder,
        kind: "image",
        mimeType: "image/webp",
      });

      let galleryItem: GalleryItem | null = null;
      if (addToGallery) {
        const defaultTitle =
          galleryTitle ||
          path
            .parse(file.name)
            .name.replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
        const validCats: GalleryItem["category"][] = [
          "Showroom & Arrivals",
          "Lighting & Cooling",
          "Tools & Robotics",
          "Engineering & AC",
        ];
        const cat: GalleryItem["category"] = validCats.includes(
          galleryCategory as GalleryItem["category"]
        )
          ? (galleryCategory as GalleryItem["category"])
          : "Showroom & Arrivals";
        galleryItem = await syncImageToGallery({
          image: stored.url,
          title: defaultTitle,
          category: cat,
          caption: galleryCaption || defaultTitle,
        });
      }

      return NextResponse.json({
        ok: true,
        kind: "image",
        storage: stored.storage,
        url: stored.url,
        galleryItem,
        width: opt.width,
        height: opt.height,
        originalBytes: opt.originalBytes,
        optimizedBytes: opt.optimizedBytes,
        savingsPercent: opt.savingsPercent,
      });
    }

    // 2. VIDEO AUTO-OPTIMIZATION -> Faststart 720p H.264 MP4 before Cloudinary upload
    if (mime.startsWith("video/") || [".mp4", ".webm", ".mov"].includes(extLower)) {
      if (originalBytes > 60 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Video exceeds maximum size (60 MB)." },
          { status: 400 }
        );
      }

      const ext = extLower || ".mp4";
      const tmpIn = path.join(os.tmpdir(), `hh-in-${stamp}${ext}`);
      const tmpOut = path.join(os.tmpdir(), `hh-out-${stamp}.mp4`);
      fs.writeFileSync(tmpIn, buffer);

      const mp4Name = `${baseName}-${stamp}.mp4`;
      let optimized = false;

      try {
        await execFileAsync(
          "gst-launch-1.0",
          [
            "-q",
            "filesrc",
            `location=${tmpIn}`,
            "!",
            "decodebin",
            "!",
            "videoscale",
            "!",
            "video/x-raw,width=1280,height=720",
            "!",
            "videoconvert",
            "!",
            "video/x-raw,format=I420",
            "!",
            "x264enc",
            "pass=qual",
            "quantizer=27",
            "speed-preset=fast",
            "key-int-max=48",
            "byte-stream=false",
            "!",
            "video/x-h264,stream-format=avc,alignment=au,profile=main",
            "!",
            "mp4mux",
            "faststart=true",
            "!",
            "filesink",
            `location=${tmpOut}`,
          ],
          { timeout: 55000 }
        );
        if (fs.existsSync(tmpOut) && fs.statSync(tmpOut).size > 1000) {
          optimized = true;
        }
      } catch (gstErr) {
        console.warn("GStreamer video optimization fallback:", gstErr);
      }

      const finalBuffer = optimized ? fs.readFileSync(tmpOut) : buffer;

      try {
        if (fs.existsSync(tmpIn)) fs.unlinkSync(tmpIn);
        if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
      } catch {
        // ignore cleanup
      }

      const stored = await storeOptimizedMedia({
        buffer: finalBuffer,
        fileName: mp4Name,
        folder: "videos",
        kind: "video",
        mimeType: "video/mp4",
      });

      const optimizedBytes = finalBuffer.length;
      const savingsPercent = Math.max(
        0,
        Math.round((1 - optimizedBytes / Math.max(originalBytes, 1)) * 100)
      );

      return NextResponse.json({
        ok: true,
        kind: "video",
        optimized,
        storage: stored.storage,
        url: stored.url,
        originalBytes,
        optimizedBytes,
        savingsPercent,
      });
    }

    return NextResponse.json(
      { error: "Unsupported file format. Upload an image (JPG, PNG, WebP) or video (MP4, WebM)." },
      { status: 400 }
    );
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return NextResponse.json({ error: "Media upload failed." }, { status: 500 });
  }
}
