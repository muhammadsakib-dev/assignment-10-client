import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { consumeDevResetPreview } from "@/lib/password-reset-preview";
import { forgotPasswordSchema } from "@/lib/validations";

interface RateLimitBucket {
  timestamps: number[];
}

const MAX_REQUESTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const globalForRateLimit = globalThis as unknown as {
  __pixelmartResetRateLimit?: Map<string, RateLimitBucket>;
};

function getRateLimitMap(): Map<string, RateLimitBucket> {
  if (!globalForRateLimit.__pixelmartResetRateLimit) {
    globalForRateLimit.__pixelmartResetRateLimit = new Map();
  }
  return globalForRateLimit.__pixelmartResetRateLimit;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstHop = forwarded.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

function isRateLimited(key: string): boolean {
  const store = getRateLimitMap();
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  for (const [entryKey, bucket] of store.entries()) {
    const recent = bucket.timestamps.filter((ts) => ts > cutoff);
    if (recent.length === 0) {
      store.delete(entryKey);
    } else if (recent.length !== bucket.timestamps.length) {
      store.set(entryKey, { timestamps: recent });
    }
  }

  const current = store.get(key)?.timestamps ?? [];
  if (current.length >= MAX_REQUESTS) {
    return true;
  }

  store.set(key, { timestamps: [...current, now] });
  return false;
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = forgotPasswordSchema.safeParse(rawBody);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please enter a valid email address.";
    return NextResponse.json(
      { success: false, message },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const rateLimitKey = `${getClientIp(request)}:${normalizedEmail}`;

  if (isRateLimited(rateLimitKey)) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many reset requests. Please try again in a few minutes.",
      },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    await auth.api.requestPasswordReset({
      body: {
        email: normalizedEmail,
        redirectTo: "/reset-password",
      },
      headers: request.headers,
    });

    const devResetUrl = consumeDevResetPreview(normalizedEmail);

    return NextResponse.json(
      {
        success: true,
        message:
          "If an active Buyer or Seller account exists for this email, a password reset link has been generated.",
        ...(devResetUrl ? { devResetUrl } : {}),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to process password reset request right now.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
