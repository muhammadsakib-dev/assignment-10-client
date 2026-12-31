import crypto from "node:crypto";
import net from "node:net";
import { type NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/01-config/env";

// Allow up to 60s on Vercel so cold-starting backend hosts do not trigger 504 timeouts
export const maxDuration = 60;

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const PUBLIC_CATALOG_EXACT_PATHS = new Set([
  "categories",
  "products",
  "products/featured",
  "products/trending",
  "products/recent",
  "products/suggestions",
  "creators/featured",
  "reviews/featured",
]);
const PUBLIC_CATALOG_DETAIL_PATTERN = /^(products|creators)\/[a-f0-9]{24}$/;

function isPublicReadOnlyCatalogGet(
  method: string,
  relativeLowerPath: string,
): boolean {
  if (method.toUpperCase() !== "GET") return false;
  return (
    PUBLIC_CATALOG_EXACT_PATHS.has(relativeLowerPath) ||
    PUBLIC_CATALOG_DETAIL_PATTERN.test(relativeLowerPath)
  );
}

function hasBetterAuthSessionCookie(request: NextRequest): boolean {
  return Boolean(
    request.cookies.get("__Secure-better-auth.session_token")?.value ||
      request.cookies.get("better-auth.session_token")?.value,
  );
}

const SAFE_SEGMENT_PATTERN = /^[a-zA-Z0-9._-]+$/;

function isSafeSegment(segment: string): boolean {
  return (
    segment.length > 0 &&
    segment.length <= 128 &&
    segment !== "." &&
    segment !== ".." &&
    !segment.includes("..") &&
    SAFE_SEGMENT_PATTERN.test(segment)
  );
}

function extractClientIp(request: NextRequest): string | null {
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
  const rawAuthHeader = request.headers.get("authorization");
  if (rawAuthHeader !== null) {
    if (rawAuthHeader.startsWith("Bearer ")) {
      const token = rawAuthHeader.slice(7).trim();
      return token.length > 0 ? token : null;
    }
    return null;
  }

  // Skip importing Better Auth / MongoDB for unauthenticated public catalog requests
  if (!hasBetterAuthSessionCookie(request)) {
    return null;
  }

  try {
    const { auth } = await import("@/lib/02-auth/auth");
    try {
      const minted = await auth.api.getToken({ headers: request.headers });
      return minted?.token ?? null;
    } catch {
      await new Promise((resolve) => {
        setTimeout(resolve, 120);
      });
      const retried = await auth.api.getToken({ headers: request.headers });
      return retried?.token ?? null;
    }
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

  const encodedPath = segments.map(encodeURIComponent).join("/");
  const env = getServerEnv();
  const baseUrl = env.API_URL.replace(/\/+$/, "");
  const baseParsed = new URL(`${baseUrl}/`);
  const resolvedTarget = new URL(encodedPath, baseParsed);
  const basePathname = baseParsed.pathname.replace(/\/+$/, "");

  if (
    resolvedTarget.origin !== baseParsed.origin ||
    !resolvedTarget.pathname.startsWith(`${basePathname}/`)
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid API path" },
      { status: 400 },
    );
  }

  const relativeLowerPath = resolvedTarget.pathname
    .slice(basePathname.length + 1)
    .toLowerCase();
  if (relativeLowerPath === "payments/stripe/webhook") {
    return NextResponse.json(
      { success: false, message: "Gateway callback route cannot be proxied" },
      { status: 403 },
    );
  }

  const allowedOrigins = [new URL(env.APP_URL).origin];

  const rawAuthHeader = request.headers.get("authorization");
  const hasExplicitBearer = Boolean(
    rawAuthHeader?.startsWith("Bearer ") &&
      rawAuthHeader.slice(7).trim().length > 0,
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

  resolvedTarget.search = request.nextUrl.search;
  const targetUrl = resolvedTarget.toString();

  const forwardHeaders = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    forwardHeaders.set("content-type", contentType);
  }
  const accept = request.headers.get("accept");
  if (accept) {
    forwardHeaders.set("accept", accept);
  }

  const isPublicCatalogRead = isPublicReadOnlyCatalogGet(
    request.method,
    relativeLowerPath,
  );

  // Skip Better Auth + MongoDB JWT minting on strictly public GET catalog queries
  if (!isPublicCatalogRead) {
    const jwtToken = await resolveBearerJwt(request);
    if (jwtToken) {
      forwardHeaders.set("authorization", `Bearer ${jwtToken}`);
    }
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
      redirect: "manual",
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
      const upstreamCacheControl = upstream.headers.get("cache-control");
      if (isPublicCatalogRead && upstream.ok && upstreamCacheControl) {
        responseHeaders.set("cache-control", upstreamCacheControl);
      } else {
        responseHeaders.set("cache-control", "private, no-store");
      }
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
