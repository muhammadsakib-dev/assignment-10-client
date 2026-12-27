import { z } from "zod";

const DEV_APP_URL = "http://localhost:3000";
const DEV_API_URL = "http://localhost:5000/api";

const emptyToUndefined = (val: unknown): unknown =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const isPlaceholder = (val: string | undefined): boolean => {
  if (!val) return true;
  const trimmed = val.trim();
  const lower = trimmed.toLowerCase();
  return (
    trimmed.length === 0 ||
    trimmed.startsWith("<") ||
    lower.includes("your_dev_") ||
    lower.includes("your_prod_") ||
    lower.includes("your-pixelmart-") ||
    lower.includes("placeholder") ||
    lower.includes("yourdomain.com") ||
    lower.includes("changeme")
  );
};

const isHttpsOrLocalLoopback = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "::1"
    );
  } catch {
    return false;
  }
};

const isPublicHttpsUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname !== "localhost" &&
      parsed.hostname !== "127.0.0.1" &&
      parsed.hostname !== "::1"
    );
  } catch {
    return false;
  }
};

const normalizeApiUrl = (rawUrl: string): string => {
  const parsed = new URL(rawUrl);
  const trimmedPath = parsed.pathname.replace(/\/+$/, "");
  parsed.pathname = trimmedPath === "" ? "/api" : trimmedPath;
  return parsed.toString().replace(/\/+$/, "");
};

const rawEnvSchema = z.object({
  APP_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  API_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  BETTER_AUTH_SECRET: z
    .string()
    .trim()
    .min(32, "BETTER_AUTH_SECRET must be at least 32 characters")
    .refine(
      (val) => !isPlaceholder(val),
      "BETTER_AUTH_SECRET must not use a placeholder value",
    ),
  MONGODB_URI: z
    .string()
    .trim()
    .min(1, "MONGODB_URI is required")
    .refine(
      (val) => !isPlaceholder(val),
      "MONGODB_URI must not use a placeholder value",
    ),
  GOOGLE_CLIENT_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  GOOGLE_CLIENT_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  CLOUDINARY_URL: z.preprocess(emptyToUndefined, z.string().optional()),
});

export interface ServerEnv {
  APP_URL: string;
  API_URL: string;
  BETTER_AUTH_URL: string;
  BETTER_AUTH_SECRET: string;
  MONGODB_URI: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  CLOUDINARY_URL?: string;
}

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    const parsed = rawEnvSchema.safeParse(process.env);
    if (!parsed.success) {
      const details = parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      throw new Error(`Invalid client server environment: ${details}`);
    }

    const isProduction = process.env.NODE_ENV === "production";
    const isVercel = Boolean(process.env.VERCEL);
    const vercelHost =
      process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
      process.env.VERCEL_URL?.trim();
    const fallbackProdAppUrl = vercelHost
      ? `https://${vercelHost.replace(/^https?:\/\//i, "")}`
      : DEV_APP_URL;

    // Local development always uses localhost URLs so .env stays production-ready
    const resolvedAppUrl = isProduction
      ? (parsed.data.APP_URL ?? (isVercel ? fallbackProdAppUrl : DEV_APP_URL))
      : DEV_APP_URL;

    if (isProduction && isVercel && !parsed.data.API_URL) {
      throw new Error(
        "Invalid client server environment: API_URL is required in Vercel production (e.g. https://your-api.vercel.app/api)",
      );
    }

    const resolvedApiUrl = isProduction
      ? (parsed.data.API_URL ?? DEV_API_URL)
      : DEV_API_URL;

    if (isProduction) {
      const validateProdUrl = isVercel
        ? isPublicHttpsUrl
        : isHttpsOrLocalLoopback;
      for (const [field, value] of [
        ["APP_URL", resolvedAppUrl],
        ["API_URL", resolvedApiUrl],
      ] as const) {
        if (!validateProdUrl(value) || isPlaceholder(value)) {
          throw new Error(
            isVercel
              ? `Invalid client server environment: ${field} must be a valid public non-placeholder https:// URL on Vercel`
              : `Invalid client server environment: ${field} must be a valid non-placeholder https:// URL in production`,
          );
        }
      }
    }

    const normalizedAppOrigin = new URL(resolvedAppUrl).origin;
    const normalizedApiUrl = normalizeApiUrl(resolvedApiUrl);

    cachedEnv = {
      APP_URL: normalizedAppOrigin,
      API_URL: normalizedApiUrl,
      BETTER_AUTH_URL: normalizedAppOrigin,
      BETTER_AUTH_SECRET: parsed.data.BETTER_AUTH_SECRET,
      MONGODB_URI: parsed.data.MONGODB_URI,
      GOOGLE_CLIENT_ID: parsed.data.GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET: parsed.data.GOOGLE_CLIENT_SECRET,
      CLOUDINARY_URL: parsed.data.CLOUDINARY_URL,
    };
  }
  return cachedEnv;
}

export function isGoogleOAuthConfigured(): boolean {
  const env = getServerEnv();
  return (
    !isPlaceholder(env.GOOGLE_CLIENT_ID) &&
    !isPlaceholder(env.GOOGLE_CLIENT_SECRET)
  );
}

export function isCloudinaryConfigured(): boolean {
  const env = getServerEnv();
  return (
    !isPlaceholder(env.CLOUDINARY_URL) &&
    Boolean(env.CLOUDINARY_URL?.startsWith("cloudinary://"))
  );
}
