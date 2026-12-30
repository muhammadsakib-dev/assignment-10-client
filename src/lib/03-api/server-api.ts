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
}

export async function serverApiFetch<T>(
  path: string,
  options: ServerApiOptions = {},
): Promise<{ data: T; message?: string; meta?: ApiPaginationMeta }> {
  const { API_URL } = getServerEnv();
  const baseUrl = API_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const jwtToken = await getServerJwtToken();
  if (jwtToken) {
    headers.set("Authorization", `Bearer ${jwtToken}`);
  } else if (options.requireAuth) {
    throw new ApiClientError(401, "Authentication required");
  }

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...options,
    headers,
    cache: options.cache ?? "no-store",
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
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
