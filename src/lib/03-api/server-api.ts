import type {
  ApiErrorResponse,
  ApiPaginationMeta,
  ApiSuccessResponse,
} from "@/types";
import { getServerEnv } from "../01-config/env";
import { getServerJwtToken } from "../02-auth/session";
import { ApiClientError } from "./api";

export interface ServerApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  requireAuth?: boolean;
  revalidate?: number;
}

export async function serverApiFetch<T>(
  path: string,
  options: ServerApiOptions = {},
): Promise<{ data: T; message?: string; meta?: ApiPaginationMeta }> {
  const { API_URL } = getServerEnv();
  const baseUrl = API_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const { body, requireAuth, revalidate, ...fetchInit } = options;

  const headers = new Headers(fetchInit.headers);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Only inspect request cookies / mint Better Auth JWTs on authenticated routes
  // so public pages remain cacheable and avoid unnecessary MongoDB round-trips.
  if (requireAuth) {
    const jwtToken = await getServerJwtToken();
    if (!jwtToken) {
      throw new ApiClientError(401, "Authentication required");
    }
    headers.set("Authorization", `Bearer ${jwtToken}`);
  }

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...fetchInit,
    headers,
    ...(revalidate !== undefined
      ? { next: { revalidate } }
      : { cache: fetchInit.cache ?? "no-store" }),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | null;

  if (!response.ok || !payload || !payload.success) {
    throw new ApiClientError(
      response.status,
      payload && !payload.success
        ? payload.message
        : `API request failed with status ${response.status}`,
      payload && !payload.success ? payload.error : undefined,
    );
  }

  return {
    data: payload.data,
    message: payload.message,
    meta: payload.meta,
  };
}
