import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServerEnv } from "@/lib/env";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function isSafeSegment(segment: string): boolean {
  return (
    segment.length > 0 &&
    segment !== "." &&
    segment !== ".." &&
    !segment.includes("\\") &&
    !segment.includes("://")
  );
}

function isAllowedOrigin(
  request: NextRequest,
  allowedOrigins: string[],
): boolean {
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

  try {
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
  // Webhooks must hit Express directly with Stripe's raw-body signature, never via client proxy
  if (joinedPath === "payments/webhook") {
    return NextResponse.json(
      { success: false, message: "Forbidden proxy path" },
      { status: 403 },
    );
  }

  const env = getServerEnv();
  const allowedOrigins = Array.from(
    new Set([env.APP_URL, env.BETTER_AUTH_URL]),
  );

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
