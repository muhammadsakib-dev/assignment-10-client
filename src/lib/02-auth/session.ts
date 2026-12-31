import crypto from "node:crypto";
import { ObjectId } from "mongodb";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { AccountStatus, SessionUser, UserRole } from "@/types";
import { getServerEnv } from "../01-config/env";
import { getMongoDb } from "../01-config/mongodb";
import { getSafeCallbackUrl } from "../06-validations/auth.schema";
import { auth } from "./auth";

const SESSION_COOKIE_NAMES = [
  "__Secure-better-auth.session_token",
  "better-auth.session_token",
] as const;

const INTENDED_PATH_HEADER = "x-pixelmart-intended-path";
const TRANSIENT_RETRY_DELAY_MS = 120;

interface MongoSessionRecord {
  token: string;
  userId: ObjectId | string;
  expiresAt: Date | string;
}

interface MongoUserRecord {
  _id: ObjectId | string;
  id?: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: unknown;
  accountStatus?: unknown;
}

function parseRole(value: unknown): UserRole {
  if (value === "admin" || value === "seller" || value === "buyer") {
    return value;
  }
  return "buyer";
}

function parseAccountStatus(value: unknown): AccountStatus {
  return value === "blocked" ? "blocked" : "active";
}

function hasSessionCookieHeader(reqHeaders: Headers): boolean {
  const cookie = reqHeaders.get("cookie") ?? "";
  return (
    cookie.includes("__Secure-better-auth.session_token=") ||
    cookie.includes("better-auth.session_token=")
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function withSingleRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch {
    await delay(TRANSIENT_RETRY_DELAY_MS);
    return operation();
  }
}

function timingSafeStringEqual(left: string, right: string): boolean {
  const leftBuf = Buffer.from(left, "utf8");
  const rightBuf = Buffer.from(right, "utf8");
  return (
    leftBuf.length === rightBuf.length &&
    crypto.timingSafeEqual(leftBuf, rightBuf)
  );
}

function verifySignedCookieToken(
  rawCookieValue: string,
  secret: string,
): string | null {
  let decoded = rawCookieValue;
  try {
    decoded = decodeURIComponent(rawCookieValue);
  } catch {
    decoded = rawCookieValue;
  }

  const dotIndex = decoded.lastIndexOf(".");
  if (dotIndex < 1) {
    return null;
  }

  const tokenPart = decoded.slice(0, dotIndex);
  const providedSig = decoded.slice(dotIndex + 1);
  if (!tokenPart || !providedSig) {
    return null;
  }

  const expectedBase64 = crypto
    .createHmac("sha256", secret)
    .update(tokenPart)
    .digest("base64");
  const expectedBase64Url = expectedBase64
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

  const isValid =
    timingSafeStringEqual(providedSig, expectedBase64) ||
    timingSafeStringEqual(providedSig, expectedBase64Url);

  return isValid ? tokenPart : null;
}

function extractVerifiedSessionTokens(
  cookieHeader: string,
  secret: string,
): string[] {
  if (!cookieHeader) {
    return [];
  }

  const secureTokens: string[] = [];
  const standardTokens: string[] = [];

  for (const part of cookieHeader.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex === -1) continue;

    const name = part.slice(0, eqIndex).trim();
    if (
      name !== SESSION_COOKIE_NAMES[0] &&
      name !== SESSION_COOKIE_NAMES[1]
    ) {
      continue;
    }

    let rawValue = part.slice(eqIndex + 1).trim();
    if (rawValue.startsWith('"') && rawValue.endsWith('"')) {
      rawValue = rawValue.slice(1, -1);
    }

    const verifiedToken = verifySignedCookieToken(rawValue, secret);
    if (!verifiedToken) continue;

    if (name === SESSION_COOKIE_NAMES[0]) {
      secureTokens.push(verifiedToken);
    } else {
      standardTokens.push(verifiedToken);
    }
  }

  return Array.from(new Set([...secureTokens, ...standardTokens]));
}

async function resolveVerifiedMongoSession(
  cookieHeader: string,
): Promise<SessionUser | null> {
  const { BETTER_AUTH_SECRET } = getServerEnv();
  const tokens = extractVerifiedSessionTokens(cookieHeader, BETTER_AUTH_SECRET);
  if (tokens.length === 0) {
    return null;
  }

  const db = getMongoDb();
  const now = Date.now();

  for (const token of tokens) {
    const sessionDoc = await withSingleRetry(() =>
      db.collection<MongoSessionRecord>("session").findOne({ token }),
    );
    if (!sessionDoc) continue;

    const expiresMs = new Date(sessionDoc.expiresAt).getTime();
    if (Number.isNaN(expiresMs) || expiresMs <= now) {
      continue;
    }

    const userIdStr = String(sessionDoc.userId);
    const userFilter = ObjectId.isValid(userIdStr)
      ? { _id: new ObjectId(userIdStr) }
      : { id: userIdStr };

    const userDoc = await withSingleRetry(() =>
      db.collection<MongoUserRecord>("users").findOne(userFilter),
    );
    if (!userDoc || typeof userDoc.email !== "string") {
      continue;
    }

    const resolvedId =
      typeof userDoc.id === "string" && userDoc.id.length > 0
        ? userDoc.id
        : String(userDoc._id);

    return {
      id: resolvedId,
      name: typeof userDoc.name === "string" ? userDoc.name : "PixelMart User",
      email: userDoc.email,
      image: typeof userDoc.image === "string" ? userDoc.image : null,
      role: parseRole(userDoc.role),
      accountStatus: parseAccountStatus(userDoc.accountStatus),
    };
  }

  return null;
}

export const getServerSession = cache(async (): Promise<SessionUser | null> => {
  // Keep headers() outside try/catch so Next.js detects dynamic rendering during `next build`
  const reqHeaders = await headers();
  if (!hasSessionCookieHeader(reqHeaders)) {
    return null;
  }

  try {
    const session = await withSingleRetry(() =>
      auth.api.getSession({
        headers: reqHeaders,
        query: { disableRefresh: true },
      }),
    );

    if (session?.user) {
      const rawUser = session.user as Record<string, unknown>;
      return {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
        role: parseRole(rawUser.role),
        accountStatus: parseAccountStatus(rawUser.accountStatus),
      };
    }
  } catch (error) {
    console.error(
      "[getServerSession] Primary session lookup failed, attempting direct verification:",
      error instanceof Error ? error.message : "Unknown error",
    );
  }

  try {
    return await resolveVerifiedMongoSession(reqHeaders.get("cookie") ?? "");
  } catch (fallbackError) {
    console.error(
      "[getServerSession] Fallback session verification failed:",
      fallbackError instanceof Error ? fallbackError.message : "Unknown error",
    );
    return null;
  }
});

export const getServerJwtToken = cache(async (): Promise<string | null> => {
  // Keep headers() outside try/catch so Next.js detects dynamic rendering during `next build`
  const reqHeaders = await headers();
  if (!hasSessionCookieHeader(reqHeaders)) {
    return null;
  }
  try {
    const result = await withSingleRetry(() =>
      auth.api.getToken({ headers: reqHeaders }),
    );
    return result?.token ?? null;
  } catch (error) {
    console.error(
      "[getServerJwtToken] Failed to mint JWT:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return null;
  }
});

export async function requireRoleSession(
  requiredRole: UserRole,
  callbackPath: string,
): Promise<SessionUser> {
  const [session, reqHeaders] = await Promise.all([
    getServerSession(),
    headers(),
  ]);

  if (!session) {
    const intendedPath = getSafeCallbackUrl(
      reqHeaders.get(INTENDED_PATH_HEADER),
    );
    const targetCallback = intendedPath ?? callbackPath;
    redirect(`/login?callbackUrl=${encodeURIComponent(targetCallback)}`);
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== requiredRole) {
    redirect("/unauthorized");
  }
  return session;
}
