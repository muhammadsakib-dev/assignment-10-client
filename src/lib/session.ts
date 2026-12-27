import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { AccountStatus, SessionUser, UserRole } from "@/types";
import { auth } from "./auth";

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

export async function getServerSession(): Promise<SessionUser | null> {
  // Keep headers() outside try/catch so Next.js detects dynamic rendering during `next build`
  const reqHeaders = await headers();
  if (!hasSessionCookieHeader(reqHeaders)) {
    return null;
  }
  try {
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session?.user) {
      return null;
    }

    const rawUser = session.user as Record<string, unknown>;
    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      image: session.user.image ?? null,
      role: parseRole(rawUser.role),
      accountStatus: parseAccountStatus(rawUser.accountStatus),
    };
  } catch {
    return null;
  }
}

export async function getServerJwtToken(): Promise<string | null> {
  // Keep headers() outside try/catch so Next.js detects dynamic rendering during `next build`
  const reqHeaders = await headers();
  if (!hasSessionCookieHeader(reqHeaders)) {
    return null;
  }
  try {
    const result = await auth.api.getToken({ headers: reqHeaders });
    return result?.token ?? null;
  } catch {
    return null;
  }
}

export async function requireRoleSession(
  requiredRole: UserRole,
  callbackPath: string,
): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== requiredRole) {
    redirect("/unauthorized");
  }
  return session;
}
