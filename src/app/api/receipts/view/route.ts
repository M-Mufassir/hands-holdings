import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs";
import https from "https";
import path from "path";
import { getCloudinaryCreds } from "@/lib/media-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

function fetchBufferIPv4(urlStr: string): Promise<{
  status: number;
  contentType: string;
  buffer: Buffer;
}> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      urlStr,
      {
        family: 4,
        timeout: 25000,
        headers: { Accept: "application/pdf,image/webp,image/*,*/*" },
      },
      (res) => {
        // Follow 301/302 redirect if Cloudinary redirects to CDN
        if (
          (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307) &&
          res.headers.location
        ) {
          res.resume();
          fetchBufferIPv4(res.headers.location).then(resolve).catch(reject);
          return;
        }
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          resolve({
            status: res.statusCode || 500,
            contentType: res.headers["content-type"] || "application/octet-stream",
            buffer: Buffer.concat(chunks),
          });
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error("Receipt fetch timed out")));
    req.on("error", reject);
  });
}

function guessMimeFromName(name: string, fallback: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return fallback;
}

/**
 * Authenticated backend proxy for viewing customer-uploaded payment receipts (PDFs & images).
 *
 * Solves Cloudinary's default "401 deny or ACL failure" restriction on raw/PDF delivery
 * by fetching via Cloudinary's SHA-1 signed download API (`api.cloudinary.com/v1_1/<cloud>/<type>/download`)
 * and streaming the PDF/image cleanly inline to the browser.
 */
export async function GET(req: NextRequest) {
  try {
    const rawUrl = (req.nextUrl.searchParams.get("url") || "").trim();
    const forceDownload = req.nextUrl.searchParams.get("download") === "1";

    if (!rawUrl) {
      return NextResponse.json({ error: "Missing receipt url parameter." }, { status: 400 });
    }

    // 1. Local fallback receipt (`/api/uploads/...`)
    if (rawUrl.startsWith("/api/uploads/")) {
      const rel = rawUrl.replace("/api/uploads/", "");
      const resolved = path.resolve(UPLOAD_ROOT, rel);
      if (!resolved.startsWith(UPLOAD_ROOT + path.sep) || !fs.existsSync(resolved)) {
        return NextResponse.json({ error: "Receipt file not found." }, { status: 404 });
      }
      const buf = fs.readFileSync(resolved);
      const fileName = path.basename(resolved);
      const mime = guessMimeFromName(fileName, "application/octet-stream");
      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type": mime,
          "Content-Disposition": `${forceDownload ? "attachment" : "inline"}; filename="${fileName}"`,
          "Content-Length": String(buf.length),
          "Cache-Control": "private, max-age=300",
        },
      });
    }

    // 2. Cloudinary receipt (`https://res.cloudinary.com/<our-cloud>/...`)
    const creds = getCloudinaryCreds();
    if (!creds) {
      return NextResponse.json(
        { error: "Cloudinary credentials are not configured." },
        { status: 500 }
      );
    }

    const match =
      /^https:\/\/res\.cloudinary\.com\/([^/]+)\/(image|raw|video)\/(upload|authenticated|private)\/(?:v\d+\/)?(.+?)(?:\?.*)?$/.exec(
        rawUrl
      );

    if (!match || match[1] !== creds.cloudName) {
      return NextResponse.json(
        { error: "Forbidden — receipt URL must belong to Hands Holding storage." },
        { status: 403 }
      );
    }

    const resourceType = match[2]; // "raw" | "image"
    const deliveryType = match[3]; // "upload" | "authenticated" | "private"
    const fullPath = decodeURIComponent(match[4]);
    const fileName = path.basename(fullPath);

    // For Cloudinary `raw` resources, public_id INCLUDES extension (e.g. `.../receipt-123.pdf`).
    // For `image` resources, public_id EXCLUDES extension and `format` is passed separately.
    const timestamp = String(Math.floor(Date.now() / 1000));
    const params: Record<string, string> = {
      timestamp,
      type: deliveryType,
    };

    if (resourceType === "raw") {
      params.public_id = fullPath;
    } else {
      const ext = path.extname(fullPath).replace(/^\./, "");
      params.public_id = ext ? fullPath.slice(0, -(ext.length + 1)) : fullPath;
      if (ext) params.format = ext;
    }

    const signStr =
      Object.keys(params)
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join("&") + creds.apiSecret;
    const signature = crypto.createHash("sha1").update(signStr).digest("hex");

    const qs = new URLSearchParams({
      ...params,
      api_key: creds.apiKey,
      signature,
    }).toString();

    const signedDownloadUrl = `https://api.cloudinary.com/v1_1/${creds.cloudName}/${resourceType}/download?${qs}`;
    const fetched = await fetchBufferIPv4(signedDownloadUrl);

    if (fetched.status < 200 || fetched.status >= 300) {
      console.error(
        "Cloudinary signed receipt download failed:",
        fetched.status,
        fetched.buffer.toString("utf8").slice(0, 300)
      );
      return NextResponse.json(
        { error: "Unable to retrieve payment receipt from storage." },
        { status: fetched.status === 404 ? 404 : 502 }
      );
    }

    const contentType = guessMimeFromName(fileName, fetched.contentType);
    return new NextResponse(new Uint8Array(fetched.buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `${forceDownload ? "attachment" : "inline"}; filename="${fileName}"`,
        "Content-Length": String(fetched.buffer.length),
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (err) {
    console.error("GET /api/receipts/view error:", err);
    return NextResponse.json({ error: "Failed to load payment receipt." }, { status: 500 });
  }
}
