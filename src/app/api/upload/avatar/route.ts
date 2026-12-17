import crypto from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { getServerEnv, isCloudinaryConfigured } from "@/lib/env";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOAD_WINDOW_MS = 10 * 60_000;
const MAX_UPLOADS_PER_WINDOW = 10;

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
};

const uploadCounts =
  globalForAvatarLimit.__pixelmartAvatarRateLimit ??
  new Map<string, { count: number; resetAt: number }>();
if (!globalForAvatarLimit.__pixelmartAvatarRateLimit) {
  globalForAvatarLimit.__pixelmartAvatarRateLimit = uploadCounts;
}

function isAllowedUploadOrigin(request: NextRequest): boolean {
  const env = getServerEnv();
  const allowed = [env.APP_URL, env.BETTER_AUTH_URL];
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

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const entry = uploadCounts.get(clientIp);
  if (!entry || entry.resetAt <= now) {
    if (uploadCounts.size >= 5000) {
      uploadCounts.clear();
    }
    uploadCounts.set(clientIp, { count: 1, resetAt: now + UPLOAD_WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_UPLOADS_PER_WINDOW) {
    return true;
  }
  entry.count += 1;
  return false;
}

export async function POST(request: NextRequest): Promise<Response> {
  if (!isAllowedUploadOrigin(request)) {
    return NextResponse.json(
      { success: false, message: "Cross-origin upload rejected" },
      { status: 403 },
    );
  }

  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(clientIp)) {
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
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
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
