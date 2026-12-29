import net from "node:net";
import type { NextRequest } from "next/server";
import { getServerEnv } from "@/lib/01-config/env";
import { getMongoDb } from "@/lib/01-config/mongodb";

const RATE_LIMIT_COLLECTION = "upload_rate_limits";

const globalForUploadLimit = globalThis as unknown as {
  __pixelmartUploadRateLimit?: Map<string, { count: number; resetAt: number }>;
  __pixelmartUploadRateIndexReady?: boolean;
};

const fallbackUploadCounts =
  globalForUploadLimit.__pixelmartUploadRateLimit ??
  new Map<string, { count: number; resetAt: number }>();
if (!globalForUploadLimit.__pixelmartUploadRateLimit) {
  globalForUploadLimit.__pixelmartUploadRateLimit = fallbackUploadCounts;
}

export function isAllowedUploadOrigin(request: NextRequest): boolean {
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

export function extractTrustedClientIp(request: NextRequest): string {
  if (process.env.VERCEL) {
    const vercelIp = request.headers
      .get("x-vercel-forwarded-for")
      ?.split(",")[0]
      ?.trim();
    if (vercelIp && net.isIP(vercelIp) !== 0) return vercelIp;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const rightmost = parts[parts.length - 1];
    if (rightmost && net.isIP(rightmost) !== 0) return rightmost;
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

export async function isRateLimitedPersistent(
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

    if (!globalForUploadLimit.__pixelmartUploadRateIndexReady) {
      globalForUploadLimit.__pixelmartUploadRateIndexReady = true;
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
