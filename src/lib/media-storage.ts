import crypto from "crypto";
import fs from "fs";
import https from "https";
import path from "path";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export interface StoredMediaResult {
  url: string;
  publicId?: string;
  storage: "cloudinary" | "local";
}

interface CloudinaryCreds {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export function getCloudinaryCreds(): CloudinaryCreds | null {
  let cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  let apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  let apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  if ((!cloudName || !apiKey || !apiSecret) && process.env.CLOUDINARY_URL) {
    const match = /^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/.exec(
      process.env.CLOUDINARY_URL.trim()
    );
    if (match) {
      apiKey = apiKey || match[1];
      apiSecret = apiSecret || match[2];
      cloudName = cloudName || match[3];
    }
  }

  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  return getCloudinaryCreds() !== null;
}

function signCloudinaryParams(params: Record<string, string>, apiSecret: string): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(`${sorted}${apiSecret}`).digest("hex");
}

/**
 * Reliable IPv4-preferred HTTPS multipart/form-data POST for Cloudinary REST API.
 * Prevents Node 22 / undici IPv6 happy-eyeballs ETIMEDOUT on IPv4-only networks & Linux dev hosts,
 * while working seamlessly on Vercel serverless functions too.
 */
function postMultipartToCloudinary(
  urlStr: string,
  fields: Record<string, string>,
  file?: { fieldName: string; fileName: string; mimeType: string; buffer: Buffer }
): Promise<{ status: number; data: Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const boundary = `----HHBoundary${crypto.randomBytes(12).toString("hex")}`;
    const parts: Buffer[] = [];

    for (const [key, val] of Object.entries(fields)) {
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${val}\r\n`,
          "utf8"
        )
      );
    }

    if (file) {
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${file.fieldName}"; filename="${file.fileName}"\r\nContent-Type: ${file.mimeType}\r\n\r\n`,
          "utf8"
        )
      );
      parts.push(file.buffer);
      parts.push(Buffer.from("\r\n", "utf8"));
    }

    parts.push(Buffer.from(`--${boundary}--\r\n`, "utf8"));
    const payload = Buffer.concat(parts);

    const parsed = new URL(urlStr);
    const req = https.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: parsed.pathname + parsed.search,
        method: "POST",
        family: 4,
        timeout: 45000,
        headers: {
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          "Content-Length": String(payload.length),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          const rawText = Buffer.concat(chunks).toString("utf8");
          try {
            resolve({
              status: res.statusCode || 500,
              data: JSON.parse(rawText) as Record<string, unknown>,
            });
          } catch {
            resolve({
              status: res.statusCode || 500,
              data: { raw: rawText },
            });
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Cloudinary upload timed out."));
    });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

/**
 * Stores an already backend-optimized media buffer in Cloudinary (when credentials are set)
 * or falls back cleanly to local disk (`uploads/`) served via `/api/uploads/[...path]`.
 *
 * Because assets are pre-compressed to tiny WebP / H.264 on the backend BEFORE upload,
 * Cloudinary consumes ZERO dynamic transformation credits and minimal storage/bandwidth.
 */
export async function storeOptimizedMedia(params: {
  buffer: Buffer;
  fileName: string;
  folder: string;
  kind: "image" | "video" | "raw";
  mimeType: string;
}): Promise<StoredMediaResult> {
  const { buffer, fileName, folder, kind, mimeType } = params;
  const creds = getCloudinaryCreds();

  if (creds) {
    const cloudFolder = `hands-holding/${
      kind === "video" ? "videos" : kind === "raw" ? `files/${folder}` : `images/${folder}`
    }`;
    const publicId = path.parse(fileName).name;
    const timestamp = String(Math.floor(Date.now() / 1000));

    const signParams: Record<string, string> = {
      folder: cloudFolder,
      overwrite: "true",
      public_id: publicId,
      timestamp,
    };
    const signature = signCloudinaryParams(signParams, creds.apiSecret);

    const endpoint = `https://api.cloudinary.com/v1_1/${creds.cloudName}/${kind}/upload`;
    const { status, data } = await postMultipartToCloudinary(
      endpoint,
      {
        api_key: creds.apiKey,
        timestamp,
        folder: cloudFolder,
        public_id: publicId,
        overwrite: "true",
        signature,
      },
      {
        fieldName: "file",
        fileName,
        mimeType,
        buffer,
      }
    );

    const secureUrl = typeof data.secure_url === "string" ? data.secure_url : undefined;
    const returnedPublicId = typeof data.public_id === "string" ? data.public_id : undefined;
    const errMsg =
      (data.error as { message?: string } | undefined)?.message ||
      `Cloudinary upload failed (HTTP ${status}).`;

    if (status < 200 || status >= 300 || !secureUrl) {
      throw new Error(errMsg);
    }

    return {
      url: secureUrl,
      publicId: returnedPublicId,
      storage: "cloudinary",
    };
  }

  // Local fallback (`uploads/`)
  const subDir =
    kind === "video"
      ? "videos"
      : kind === "raw"
      ? path.join("files", folder)
      : path.join("images", folder);
  const outDir = path.join(UPLOAD_ROOT, subDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, fileName), buffer);

  const webPath =
    kind === "video"
      ? `/api/uploads/videos/${fileName}`
      : kind === "raw"
      ? `/api/uploads/files/${folder}/${fileName}`
      : `/api/uploads/images/${folder}/${fileName}`;

  return {
    url: webPath,
    storage: "local",
  };
}

/**
 * Deletes an uploaded Cloudinary or local asset when removed in Admin, preventing
 * stale unused images from accumulating in Cloudinary storage quota.
 */
export async function deleteStoredMedia(url: string | null | undefined): Promise<void> {
  if (!url) return;
  try {
    const creds = getCloudinaryCreds();
    if (creds && url.includes(`res.cloudinary.com/${creds.cloudName}/`)) {
      const m = /res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/upload\/(?:v\d+\/)?(.+?)(?:\.[^./?]+)?(?:\?.*)?$/.exec(
        url
      );
      if (m) {
        const resourceType = m[1];
        const publicId = decodeURIComponent(m[2]);
        // Never destroy shared seeded banners/services/videos referenced by static storefront sections
        if (
          publicId.startsWith("hands-holding/seed/banners/") ||
          publicId.startsWith("hands-holding/seed/services/") ||
          publicId.startsWith("hands-holding/seed/videos/") ||
          publicId.startsWith("hands-holding/seed/brands/")
        ) {
          return;
        }
        const timestamp = String(Math.floor(Date.now() / 1000));
        const signature = signCloudinaryParams(
          { invalidate: "true", public_id: publicId, timestamp },
          creds.apiSecret
        );

        await postMultipartToCloudinary(
          `https://api.cloudinary.com/v1_1/${creds.cloudName}/${resourceType}/destroy`,
          {
            public_id: publicId,
            invalidate: "true",
            api_key: creds.apiKey,
            timestamp,
            signature,
          }
        );
      }
      return;
    }

    if (url.startsWith("/api/uploads/")) {
      const rel = url.replace("/api/uploads/", "");
      const resolved = path.resolve(UPLOAD_ROOT, rel);
      if (resolved.startsWith(UPLOAD_ROOT + path.sep) && fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
      }
    }
  } catch (err) {
    console.warn("Media cleanup warning (non-fatal):", err);
  }
}
