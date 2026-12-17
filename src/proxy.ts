import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAMES = [
  "__Secure-better-auth.session_token",
  "better-auth.session_token",
];

function hasSessionCookie(request: NextRequest): boolean {
  return SESSION_COOKIE_NAMES.some((name) => {
    const cookie = request.cookies.get(name);
    return Boolean(cookie?.value && cookie.value.trim().length > 0);
  });
}

export function proxy(request: NextRequest): NextResponse {
  // Optimistic cookie check keeps private route reloads seamless for authenticated users;
  // full cryptographic JWT + live role/block checks run in Server Components and Express API.
  if (!hasSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    const intendedPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    loginUrl.searchParams.set("callbackUrl", intendedPath);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/checkout/:path*",
    "/payment/:path*",
    "/profile/:path*",
    "/become-a-seller/:path*",
  ],
};
