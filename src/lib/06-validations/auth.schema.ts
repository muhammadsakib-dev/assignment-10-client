import { z } from "zod";
import type { UserRole } from "@/types";

function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    lower === "localhost" ||
    lower.endsWith(".localhost") ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower === "::" ||
    lower === "::1" ||
    lower === "0:0:0:0:0:0:0:1" ||
    lower.startsWith("::ffff:") ||
    /^fe[89ab][0-9a-f]:/.test(lower) ||
    /^f[cd][0-9a-f]{2}:/.test(lower)
  ) {
    return true;
  }

  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }

  return false;
}

export function isValidPublicHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.username || parsed.password) {
      return false;
    }
    if (isPrivateOrLocalHost(parsed.hostname)) {
      return false;
    }
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function toSafeExternalHref(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return null;
  return isValidPublicHttpUrl(trimmed) ? trimmed : null;
}

export const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function isValidObjectId(value: string): boolean {
  return OBJECT_ID_REGEX.test(value);
}

const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Profile photo is required (upload a file or paste an image URL)")
  .max(500, "Image URL must be at most 500 characters")
  .refine(
    isValidPublicHttpUrl,
    "Please provide a valid public http or https image URL",
  );

const strongPasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password cannot exceed 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter");

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(120, "Name cannot exceed 120 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    image: safeImageUrlSchema,
    password: strongPasswordSchema,
    becomeSeller: z.boolean(),
    storeName: z
      .string()
      .trim()
      .max(100, "Store name cannot exceed 100 characters"),
    portfolioUrl: z
      .string()
      .trim()
      .max(500, "Portfolio URL must be at most 500 characters"),
    storeDescription: z
      .string()
      .trim()
      .max(1000, "Store description cannot exceed 1000 characters"),
  })
  .superRefine((data, ctx) => {
    if (!data.becomeSeller) return;

    if (data.storeName.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["storeName"],
        message: "Store / Studio name must be at least 2 characters",
      });
    }

    if (data.portfolioUrl.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["portfolioUrl"],
        message: "Portfolio URL is required to sign up as a Seller",
      });
    } else if (!isValidPublicHttpUrl(data.portfolioUrl)) {
      ctx.addIssue({
        code: "custom",
        path: ["portfolioUrl"],
        message: "Please provide a valid public http or https portfolio URL",
      });
    }

    if (data.storeDescription.length < 10) {
      ctx.addIssue({
        code: "custom",
        path: ["storeDescription"],
        message: "Store description must be at least 10 characters",
      });
    }
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;

function hasControlCharacter(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

export function getSafeCallbackUrl(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    hasControlCharacter(trimmed)
  ) {
    return null;
  }
  try {
    const parsed = new URL(trimmed, "https://pixelmart.local");
    if (
      parsed.origin !== "https://pixelmart.local" ||
      !parsed.pathname.startsWith("/")
    ) {
      return null;
    }
    if (
      parsed.pathname.startsWith("/login") ||
      parsed.pathname.startsWith("/register")
    ) {
      return null;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

export function getDashboardPathForRole(role: unknown): string {
  const normalized: UserRole =
    role === "admin" || role === "seller" ? role : "buyer";
  return `/dashboard/${normalized}`;
}

export function resolvePostLoginPath(
  role: unknown,
  safeCallbackUrl: string | null,
): string {
  const roleHome = getDashboardPathForRole(role);
  if (!safeCallbackUrl) {
    return roleHome;
  }
  const isDashboardRoute =
    safeCallbackUrl === "/dashboard" ||
    safeCallbackUrl.startsWith("/dashboard/") ||
    safeCallbackUrl.startsWith("/dashboard?");
  if (!isDashboardRoute) {
    return safeCallbackUrl;
  }
  if (
    safeCallbackUrl === roleHome ||
    safeCallbackUrl.startsWith(`${roleHome}/`) ||
    safeCallbackUrl.startsWith(`${roleHome}?`)
  ) {
    return safeCallbackUrl;
  }
  return roleHome;
}

export function resolveRoleAwareCallbackUrl(
  safeCallbackUrl: string | null,
): string {
  if (!safeCallbackUrl || safeCallbackUrl === "/dashboard") {
    return "/dashboard";
  }
  if (
    safeCallbackUrl.startsWith("/dashboard/") ||
    safeCallbackUrl.startsWith("/dashboard?")
  ) {
    return `/dashboard?next=${encodeURIComponent(safeCallbackUrl)}`;
  }
  return safeCallbackUrl;
}
