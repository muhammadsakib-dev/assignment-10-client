"use client";

import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { BetterAuthInstance } from "./auth";

export const authClient = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields<BetterAuthInstance>()],
});

export const { useSession, signIn, signUp, signOut } = authClient;

export async function getClientJwtToken(): Promise<string | null> {
  const response = await authClient.token();
  if (response.error || !response.data?.token) {
    return null;
  }
  return response.data.token;
}
