import { z } from "zod";
import type { UserRole } from "@/types";

export const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Profile photo is required (upload a file or paste an image URL)")
  .max(500, "Image URL must be at most 500 characters")
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Please provide a valid http or https image URL");

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name cannot exceed 120 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  image: safeImageUrlSchema,
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password cannot exceed 128 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;

export function getSafeCallbackUrl(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  if (trimmed.startsWith("/login") || trimmed.startsWith("/register")) {
    return null;
  }
  return trimmed;
}

export function getDashboardPathForRole(role: unknown): string {
  const normalized: UserRole =
    role === "admin" || role === "seller" ? role : "buyer";
  return `/dashboard/${normalized}`;
}
