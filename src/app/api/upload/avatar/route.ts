import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  extractTrustedClientIp,
  handleCloudinaryImageUpload,
  isAllowedUploadOrigin,
  isRateLimitedPersistent,
} from "@/lib/cloudinary-upload";

export const maxDuration = 30;

const AUTH_UPLOAD_WINDOW_MS = 10 * 60_000;
const AUTH_MAX_UPLOADS = 10;
const GUEST_UPLOAD_WINDOW_MS = 15 * 60_000;
const GUEST_MAX_UPLOADS = 5;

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

  return handleCloudinaryImageUpload(request, {
    folder: "pixelmart/avatars",
    fallbackFilename: "avatar",
    maxSizeMessage: "Profile photo must be 5 MB or smaller",
    successMessage: "Profile photo uploaded",
    failureMessage:
      "Failed to upload profile photo. Please try again or paste an image URL.",
  });
}
