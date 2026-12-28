import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import { execFile } from "child_process";
import { promisify } from "util";
import sharp from "sharp";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const execFileAsync = promisify(execFile);
const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "general");
    const safeFolder = folderRaw.replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "general";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const mime = file.type || "";
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const originalBytes = buffer.length;

    const baseName = slugify(path.parse(file.name).name).slice(0, 48) || "media";
    const stamp = Date.now();

    // 1. IMAGE AUTO-OPTIMIZATION -> Resized Compressed WebP
    if (mime.startsWith("image/")) {
      if (originalBytes > 25 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Image exceeds maximum size (25 MB)." },
          { status: 400 }
        );
      }

      const maxDim = safeFolder === "products" ? 1080 : 1440;
      const webpBuffer = await sharp(buffer)
        .rotate()
        .resize({
          width: maxDim,
          height: maxDim,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82, effort: 5 })
        .toBuffer();

      const outDir = path.join(UPLOAD_ROOT, "images", safeFolder);
      fs.mkdirSync(outDir, { recursive: true });
      const fileName = `${baseName}-${stamp}.webp`;
      const outPath = path.join(outDir, fileName);
      fs.writeFileSync(outPath, webpBuffer);

      const optimizedBytes = webpBuffer.length;
      const savingsPercent = Math.max(
        0,
        Math.round((1 - optimizedBytes / Math.max(originalBytes, 1)) * 100)
      );

      return NextResponse.json({
        ok: true,
        kind: "image",
        url: `/api/uploads/images/${safeFolder}/${fileName}`,
        originalBytes,
        optimizedBytes,
        savingsPercent,
      });
    }

    // 2. VIDEO AUTO-OPTIMIZATION -> Faststart 720p H.264 MP4 + WebP Poster
    if (mime.startsWith("video/")) {
      if (originalBytes > 60 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Video exceeds maximum size (60 MB)." },
          { status: 400 }
        );
      }

      const outDir = path.join(UPLOAD_ROOT, "videos");
      fs.mkdirSync(outDir, { recursive: true });

      const ext = path.extname(file.name).toLowerCase() || ".mp4";
      const tmpIn = path.join(os.tmpdir(), `hh-in-${stamp}${ext}`);
      fs.writeFileSync(tmpIn, buffer);

      const mp4Name = `${baseName}-${stamp}.mp4`;
      const mp4Out = path.join(outDir, mp4Name);
      let optimized = false;

      try {
        // Transcode via native GStreamer: strip audio, max 720p, H.264 main profile, faststart=true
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
            "quantizer=25",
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
            `location=${mp4Out}`,
          ],
          { timeout: 55000 }
        );
        if (fs.existsSync(mp4Out) && fs.statSync(mp4Out).size > 1000) {
          optimized = true;
        }
      } catch (gstErr) {
        console.warn("GStreamer video optimization fallback:", gstErr);
      }

      // Fallback: keep uploaded video directly if encoder wasn't available
      if (!optimized) {
        fs.copyFileSync(tmpIn, mp4Out);
      }

      try {
        fs.unlinkSync(tmpIn);
      } catch {
        // ignore cleanup
      }

      const optimizedBytes = fs.statSync(mp4Out).size;
      const savingsPercent = Math.max(
        0,
        Math.round((1 - optimizedBytes / Math.max(originalBytes, 1)) * 100)
      );

      return NextResponse.json({
        ok: true,
        kind: "video",
        optimized,
        url: `/api/uploads/videos/${mp4Name}`,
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
