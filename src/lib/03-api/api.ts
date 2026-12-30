import type {
  ApiErrorResponse,
  ApiPaginationMeta,
  ApiSuccessResponse,
} from "@/types";

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export interface ApiFetchResult<T> {
  data: T;
  message?: string;
  meta?: ApiPaginationMeta;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<ApiFetchResult<T>> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = new Headers(options.headers);
  if (
    !isFormData &&
    options.body !== undefined &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api/v1${normalizedPath}`, {
    ...options,
    headers,
    credentials: "same-origin",
    body: isFormData
      ? (options.body as FormData)
      : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | null;

  if (!response.ok || !payload || !payload.success) {
    const fallbackMessage =
      response.status === 413
        ? "Request payload is too large for the server limit. Please try a smaller file."
        : `Request failed with status ${response.status}`;

    throw new ApiClientError(
      response.status,
      payload && !payload.success ? payload.message : fallbackMessage,
      payload && !payload.success ? payload.error : undefined,
    );
  }

  return {
    data: payload.data,
    message: payload.message,
    meta: payload.meta,
  };
}
