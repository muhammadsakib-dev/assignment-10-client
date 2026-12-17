import { z } from "zod";
import type { UserRole } from "@/types";

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Profile photo is required (upload a file or paste an image URL)")
  .max(500, "Image URL must be at most 500 characters")
  .refine(isValidHttpUrl, "Please provide a valid http or https image URL");

export const strongPasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password cannot exceed 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter");

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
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
        code: z.ZodIssueCode.custom,
        path: ["storeName"],
        message: "Store / Studio name must be at least 2 characters",
      });
    }

    if (data.portfolioUrl.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["portfolioUrl"],
        message: "Portfolio URL is required to sign up as a Seller",
      });
    } else if (!isValidHttpUrl(data.portfolioUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["portfolioUrl"],
        message: "Please provide a valid http or https portfolio URL",
      });
    }

    if (data.storeDescription.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["storeDescription"],
        message: "Store description must be at least 10 characters",
      });
    }
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export function getSafeCallbackUrl(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  if (
    trimmed.startsWith("/login") ||
    trimmed.startsWith("/register") ||
    trimmed.startsWith("/forgot-password") ||
    trimmed.startsWith("/reset-password")
  ) {
    return null;
  }
  return trimmed;
}

export function getDashboardPathForRole(role: unknown): string {
  const normalized: UserRole =
    role === "admin" || role === "seller" ? role : "buyer";
  return `/dashboard/${normalized}`;
}
