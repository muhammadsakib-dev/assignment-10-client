import { headers } from "next/headers";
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

export async function getServerSession(): Promise<SessionUser | null> {
  try {
    const reqHeaders = await headers();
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
  try {
    const reqHeaders = await headers();
    const result = await auth.api.getToken({ headers: reqHeaders });
    return result?.token ?? null;
  } catch {
    return null;
  }
}
