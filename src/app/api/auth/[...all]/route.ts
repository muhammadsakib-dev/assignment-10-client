import { toNextJsHandler } from "better-auth/next-js";
import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/02-auth/auth";
import { getServerEnv } from "@/lib/01-config/env";

const handlers = toNextJsHandler(auth);

function isBrowserNavigation(request: NextRequest): boolean {
  if (request.headers.get("sec-fetch-mode") === "navigate") {
    return true;
  }
  if ((request.headers.get("accept") ?? "").includes("text/html")) {
    return true;
  }
  return request.nextUrl.pathname.startsWith("/api/auth/callback/");
}

export async function GET(request: NextRequest): Promise<Response> {
  const response = await handlers.GET(request);

  // Redirect OAuth/browser navigations cleanly to the blocked page instead of rendering raw 403 JSON
  if (response.status === 403 && isBrowserNavigation(request)) {
    const payload = (await response
      .clone()
      .json()
      .catch(() => null)) as { message?: unknown } | null;

    if (
      typeof payload?.message === "string" &&
      payload.message.toLowerCase().includes("blocked")
    ) {
      const origin = new URL(getServerEnv().APP_URL).origin;
      return NextResponse.redirect(
        new URL("/unauthorized?reason=blocked", origin),
        303,
      );
    }
  }

  return response;
}

export const POST = handlers.POST;
