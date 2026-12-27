import crypto from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";

// Allow up to 60s on Vercel so cold-starting backend hosts do not trigger 504 timeouts
export const maxDuration = 60;

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function hasBetterAuthSessionCookie(request: NextRequest): boolean {
  return Boolean(
    request.cookies.get("__Secure-better-auth.session_token")?.value ||
      request.cookies.get("better-auth.session_token")?.value,
  );
}

function isSafeSegment(segment: string): boolean {
  const lower = segment.toLowerCase();
  return (
    segment.length > 0 &&
    segment !== "." &&
    segment !== ".." &&
    !segment.includes("\\") &&
    !segment.includes("://") &&
    !lower.includes("%2e") &&
    !lower.includes("%2f") &&
    !lower.includes("%5c")
  );
}

function extractClientIp(request: NextRequest): string | null {
  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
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

  return null;
}

function attachSignedClientIpHeaders(
  headers: Headers,
  clientIp: string,
  secret: string,
): void {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const derivedKey = crypto
    .createHmac("sha256", secret)
    .update("pixelmart-proxy-ip-v1")
    .digest();
  const signature = crypto
    .createHmac("sha256", derivedKey)
    .update(`${clientIp}:${timestamp}`)
    .digest("hex");

  headers.set("x-pixelmart-client-ip", clientIp);
  headers.set("x-pixelmart-client-ts", timestamp);
  headers.set("x-pixelmart-client-sig", signature);
}

function isAllowedOrigin(
  request: NextRequest,
  allowedOrigins: string[],
): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (origin) {
    return allowedOrigins.includes(origin);
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowedOrigins.includes(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return false;
}

async function resolveBearerJwt(request: NextRequest): Promise<string | null> {
  const explicitAuth = request.headers.get("authorization");
  if (explicitAuth?.startsWith("Bearer ")) {
    const token = explicitAuth.slice(7).trim();
    if (token.length > 0) {
      return token;
    }
  }

  // Skip importing Better Auth / MongoDB for unauthenticated public catalog requests
  if (!hasBetterAuthSessionCookie(request)) {
    return null;
  }

  try {
    const { auth } = await import("@/lib/auth");
    const minted = await auth.api.getToken({ headers: request.headers });
    return minted?.token ?? null;
  } catch {
    return null;
  }
}

async function proxyToExpress(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0 || !segments.every(isSafeSegment)) {
    return NextResponse.json(
      { success: false, message: "Invalid API path" },
      { status: 400 },
    );
  }

  const joinedPath = segments.join("/");

  const env = getServerEnv();
  const allowedOrigins = [new URL(env.APP_URL).origin];

  const hasExplicitBearer = Boolean(
    request.headers.get("authorization")?.startsWith("Bearer "),
  );
  if (
    MUTATING_METHODS.has(request.method.toUpperCase()) &&
    !hasExplicitBearer &&
    !isAllowedOrigin(request, allowedOrigins)
  ) {
    return NextResponse.json(
      { success: false, message: "Cross-origin request rejected" },
      { status: 403 },
    );
  }

  const baseUrl = env.API_URL.replace(/\/+$/, "");
  const targetUrl = `${baseUrl}/${joinedPath}${request.nextUrl.search}`;

  const forwardHeaders = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    forwardHeaders.set("content-type", contentType);
  }
  const accept = request.headers.get("accept");
  if (accept) {
    forwardHeaders.set("accept", accept);
  }

  const jwtToken = await resolveBearerJwt(request);
  if (jwtToken) {
    forwardHeaders.set("authorization", `Bearer ${jwtToken}`);
  }

  const clientIp = extractClientIp(request);
  if (clientIp) {
    attachSignedClientIpHeaders(
      forwardHeaders,
      clientIp,
      env.BETTER_AUTH_SECRET,
    );
  }

  const hasBody =
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    request.body !== null;
  const isMultipart = Boolean(
    contentType?.toLowerCase().includes("multipart/form-data"),
  );

  try {
    const fetchOptions: RequestInit & { duplex?: "half" } = {
      method: request.method,
      headers: forwardHeaders,
      cache: "no-store",
      signal: request.signal,
    };

    if (hasBody) {
      if (isMultipart) {
        fetchOptions.body = request.body;
        fetchOptions.duplex = "half";
      } else {
        fetchOptions.body = await request.arrayBuffer();
      }
    }

    const upstream = await fetch(targetUrl, fetchOptions);

    const responseHeaders = new Headers();
    responseHeaders.set("x-content-type-options", "nosniff");
    const upstreamContentType = upstream.headers.get("content-type");
    if (upstreamContentType) {
      responseHeaders.set("content-type", upstreamContentType);
    }
    const contentDisposition = upstream.headers.get("content-disposition");
    if (contentDisposition) {
      responseHeaders.set("content-disposition", contentDisposition);
    }
    const retryAfter = upstream.headers.get("retry-after");
    if (retryAfter) {
      responseHeaders.set("retry-after", retryAfter);
    }
    const isEventStream = Boolean(
      upstreamContentType?.toLowerCase().includes("text/event-stream"),
    );
    if (isEventStream) {
      responseHeaders.set("cache-control", "no-cache, no-transform");
      responseHeaders.set("x-accel-buffering", "no");
      responseHeaders.set("connection", "keep-alive");
    } else {
      responseHeaders.set("cache-control", "private, no-store");
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    if (request.signal.aborted) {
      return new Response(null, { status: 499 });
    }
    return NextResponse.json(
      {
        success: false,
        message: "Backend API service is temporarily unavailable",
      },
      { status: 502 },
    );
  }
}

export const GET = proxyToExpress;
export const POST = proxyToExpress;
export const PUT = proxyToExpress;
export const PATCH = proxyToExpress;
export const DELETE = proxyToExpress;
