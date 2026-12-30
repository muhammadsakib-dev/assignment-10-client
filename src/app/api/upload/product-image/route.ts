import { ObjectId } from "mongodb";
import { type NextRequest, NextResponse } from "next/server";
import { getMongoDb } from "@/lib/01-config/mongodb";
import { auth } from "@/lib/02-auth/auth";
import {
  handleCloudinaryImageUpload,
  isAllowedUploadOrigin,
  isRateLimitedPersistent,
} from "@/lib/04-media";

export const maxDuration = 30;

const SELLER_UPLOAD_WINDOW_MS = 10 * 60_000;
const SELLER_MAX_UPLOADS = 20;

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
    if (session?.user?.id) {
      sessionUserId = session.user.id;
    }
  } catch {
    sessionUserId = null;
  }

  if (!sessionUserId || !ObjectId.isValid(sessionUserId)) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  // Verify live role & block status from MongoDB so stale session cookies cannot bypass RBAC
  const db = getMongoDb();
  const userDoc = await db
    .collection<{ role?: string; accountStatus?: string }>("users")
    .findOne(
      { _id: new ObjectId(sessionUserId) },
      { projection: { role: 1, accountStatus: 1 } },
    );

  if (!userDoc) {
    return NextResponse.json(
      { success: false, message: "User account not found" },
      { status: 401 },
    );
  }

  if (userDoc.accountStatus === "blocked") {
    return NextResponse.json(
      { success: false, message: "Blocked accounts cannot upload files" },
      { status: 403 },
    );
  }

  if (userDoc.role !== "seller" && userDoc.role !== "admin") {
    return NextResponse.json(
      {
        success: false,
        message: "Only sellers and admins can upload product thumbnails",
      },
      { status: 403 },
    );
  }

  if (
    await isRateLimitedPersistent(
      `product_img:${sessionUserId}`,
      SELLER_UPLOAD_WINDOW_MS,
      SELLER_MAX_UPLOADS,
    )
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many product image uploads. Please wait a few minutes.",
      },
      { status: 429 },
    );
  }

  return handleCloudinaryImageUpload(request, {
    folder: "pixelmart/products",
    fallbackFilename: "product-thumbnail",
    maxSizeMessage: "Product thumbnail must be 4 MB or smaller",
    successMessage: "Product thumbnail uploaded",
    failureMessage:
      "Failed to upload product thumbnail. Please try again or paste an image URL.",
  });
}
