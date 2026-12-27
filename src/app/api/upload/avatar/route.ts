import crypto from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServerEnv, isCloudinaryConfigured } from "@/lib/env";
import { getMongoDb } from "@/lib/mongodb";

export const maxDuration = 30;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const AUTH_UPLOAD_WINDOW_MS = 10 * 60_000;
const AUTH_MAX_UPLOADS = 10;
const GUEST_UPLOAD_WINDOW_MS = 15 * 60_000;
const GUEST_MAX_UPLOADS = 5;
const RATE_LIMIT_COLLECTION = "upload_rate_limits";

function detectImageMimeFromMagicBytes(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // GIF87a / GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return "image/gif";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

const globalForAvatarLimit = globalThis as unknown as {
  __pixelmartAvatarRateLimit?: Map<string, { count: number; resetAt: number }>;
  __pixelmartAvatarRateIndexReady?: boolean;
};

const fallbackUploadCounts =
  globalForAvatarLimit.__pixelmartAvatarRateLimit ??
  new Map<string, { count: number; resetAt: number }>();
if (!globalForAvatarLimit.__pixelmartAvatarRateLimit) {
  globalForAvatarLimit.__pixelmartAvatarRateLimit = fallbackUploadCounts;
}

function isAllowedUploadOrigin(request: NextRequest): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin") {
    return false;
  }

  const env = getServerEnv();
  const allowed = [new URL(env.APP_URL).origin];
  const origin = request.headers.get("origin");
  if (origin) {
    return allowed.includes(origin);
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowed.includes(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return false;
}

function extractTrustedClientIp(request: NextRequest): string {
  const vercelIp = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (vercelIp && vercelIp.length <= 64) return vercelIp;

  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp && cfIp.length <= 64) return cfIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const rightmost = parts[parts.length - 1];
    if (rightmost && rightmost.length <= 64) return rightmost;
  }

  return "unknown";
}

function isRateLimitedFallback(
  bucketKey: string,
  windowMs: number,
  maxUploads: number,
): boolean {
  const now = Date.now();
  const entry = fallbackUploadCounts.get(bucketKey);
  if (!entry || entry.resetAt <= now) {
    if (fallbackUploadCounts.size >= 5000) {
      fallbackUploadCounts.clear();
    }
    fallbackUploadCounts.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (entry.count >= maxUploads) {
    return true;
  }
  entry.count += 1;
  return false;
}

async function isRateLimitedPersistent(
  bucketKey: string,
  windowMs: number,
  maxUploads: number,
): Promise<boolean> {
  try {
    const db = getMongoDb();
    const collection = db.collection<{
      key: string;
      count: number;
      expiresAt: Date;
    }>(RATE_LIMIT_COLLECTION);

    if (!globalForAvatarLimit.__pixelmartAvatarRateIndexReady) {
      globalForAvatarLimit.__pixelmartAvatarRateIndexReady = true;
      void collection
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
        .catch(() => undefined);
      void collection
        .createIndex({ key: 1 }, { unique: true })
        .catch(() => undefined);
    }

    const now = new Date();
    const windowBucket = Math.floor(now.getTime() / windowMs);
    const windowKey = `${bucketKey}:${windowBucket}`;
    const expiresAt = new Date((windowBucket + 1) * windowMs + 60_000);

    const updated = await collection.findOneAndUpdate(
      { key: windowKey },
      {
        $inc: { count: 1 },
        $setOnInsert: { key: windowKey, expiresAt },
      },
      { upsert: true, returnDocument: "after" },
    );

    return (updated?.count ?? 1) > maxUploads;
  } catch {
    return isRateLimitedFallback(bucketKey, windowMs, maxUploads);
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  if (!isAllowedUploadOrigin(request)) {
    return NextResponse.json(
      { success: false, message: "Cross-origin upload rejected" },
      { status: 403 },
    );
  }

  let sessionUserId: string | null = null;
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    const rawUser = session?.user as Record<string, unknown> | undefined;
    if (rawUser?.accountStatus === "blocked") {
      return NextResponse.json(
        { success: false, message: "Blocked accounts cannot upload files" },
        { status: 403 },
      );
    }
    if (session?.user?.id) {
      sessionUserId = session.user.id;
    }
  } catch {
    sessionUserId = null;
  }

  const clientIp = extractTrustedClientIp(request);
  const bucketKey = sessionUserId ? `user:${sessionUserId}` : `ip:${clientIp}`;
  const windowMs = sessionUserId
    ? AUTH_UPLOAD_WINDOW_MS
    : GUEST_UPLOAD_WINDOW_MS;
  const maxUploads = sessionUserId ? AUTH_MAX_UPLOADS : GUEST_MAX_UPLOADS;

  if (await isRateLimitedPersistent(bucketKey, windowMs, maxUploads)) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many photo uploads. Please wait a few minutes.",
      },
      { status: 429 },
    );
  }

  const { CLOUDINARY_URL } = getServerEnv();
  if (!isCloudinaryConfigured() || !CLOUDINARY_URL) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Image upload is not configured. Please paste an image URL instead.",
      },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid multipart form request" },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { success: false, message: "Please select an image file to upload" },
      { status: 400 },
    );
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        success: false,
        message: "Only JPEG, PNG, WebP, or GIF images are allowed",
      },
      { status: 400 },
    );
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return NextResponse.json(
      { success: false, message: "Profile photo must be 5 MB or smaller" },
      { status: 400 },
    );
  }

  const fileBuffer = await file.arrayBuffer();
  const detectedMime = detectImageMimeFromMagicBytes(
    new Uint8Array(fileBuffer),
  );
  if (!detectedMime || !ALLOWED_IMAGE_TYPES.has(detectedMime)) {
    return NextResponse.json(
      {
        success: false,
        message: "Uploaded file contents do not match a valid image signature",
      },
      { status: 400 },
    );
  }

  let cloudName: string;
  let apiKey: string;
  let apiSecret: string;

  try {
    const parsed = new URL(CLOUDINARY_URL);
    cloudName = parsed.hostname;
    apiKey = decodeURIComponent(parsed.username);
    apiSecret = decodeURIComponent(parsed.password);
    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error("Incomplete Cloudinary URL");
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid Cloudinary configuration" },
      { status: 500 },
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "pixelmart/avatars";
  const allowedFormats = "jpg,jpeg,png,webp,gif";
  const signaturePayload = `allowed_formats=${allowedFormats}&folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const uploadBody = new FormData();
  uploadBody.append(
    "file",
    new Blob([fileBuffer], { type: detectedMime }),
    file.name || "avatar",
  );
  uploadBody.append("allowed_formats", allowedFormats);
  uploadBody.append("api_key", apiKey);
  uploadBody.append("timestamp", timestamp);
  uploadBody.append("folder", folder);
  uploadBody.append("signature", signature);

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadBody,
        signal: AbortSignal.timeout(15_000),
      },
    );

    const payload = (await response.json().catch(() => null)) as {
      secure_url?: string;
      error?: { message?: string };
    } | null;

    if (!response.ok || !payload?.secure_url) {
      return NextResponse.json(
        {
          success: false,
          message:
            payload?.error?.message ?? "Failed to upload photo to Cloudinary",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: { url: payload.secure_url },
        message: "Profile photo uploaded",
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to reach image upload service. Try pasting an image URL.",
      },
      { status: 502 },
    );
  }
}
