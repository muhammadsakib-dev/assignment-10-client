"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AuthFormTransition, PasswordInput } from "@/components/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import {
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from "@/lib/validations";

function isTokenErrorMessage(code?: string, message?: string): boolean {
  if (code === "INVALID_TOKEN") return true;
  if (!message) return false;
  const lower = message.toLowerCase();
  return lower.includes("invalid token") || lower.includes("expired");
}

export function ResetPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token")?.trim() ?? "";
  const tokenErrorParam = searchParams.get("error");

  const [tokenExpired, setTokenExpired] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const passwordValue = watch("newPassword");
  const passwordChecks = [
    { label: "6+ characters", met: passwordValue.length >= 6 },
    { label: "Uppercase letter", met: /[A-Z]/.test(passwordValue) },
    { label: "Lowercase letter", met: /[a-z]/.test(passwordValue) },
  ];

  const isInvalidTokenState =
    !token || tokenErrorParam === "INVALID_TOKEN" || tokenExpired;

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (!token) {
      setTokenExpired(true);
      toast.error("Your password reset link is missing or invalid.");
      return;
    }

    try {
      const result = await authClient.resetPassword({
        newPassword: values.newPassword,
        token,
      });

      if (result.error) {
        const msg =
          result.error.message ??
          "Unable to reset password. Please request a fresh link.";
        if (isTokenErrorMessage(result.error.code, msg)) {
          setTokenExpired(true);
        }
        toast.error(msg);
        return;
      }

      setIsSuccess(true);
      toast.success(
        "Password reset successfully! Please log in with your new password.",
      );
      router.push("/login");
    } catch {
      toast.error("Unable to reset password right now. Please try again.");
    }
  };

  if (isSuccess) {
    return (
      <AuthFormTransition
        eyebrow="Password Updated"
        title="You are all set"
        description="Your password has been changed and all previous sessions have been securely signed out."
      >
        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-success-subtle text-success">
              <CheckCircle2 className="size-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-sm font-semibold text-foreground">
                Password updated successfully
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Use your new password to log back into your Buyer or Seller
                account.
              </p>
            </div>
          </div>

          <Link
            href="/login"
            className={buttonVariants({
              variant: "default",
              size: "lg",
              className:
                "h-10 w-full gap-1.5 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Continue to Log in
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </AuthFormTransition>
    );
  }

  if (isInvalidTokenState) {
    return (
      <AuthFormTransition
        eyebrow="Account Recovery"
        title="Reset link unavailable"
        description="This password reset link is invalid, has already been used, or expired after 15 minutes."
      >
        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-destructive-subtle text-destructive">
              <AlertCircle className="size-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-sm font-semibold text-foreground">
                Link invalid or expired
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                For security, single-use reset links expire automatically.
                Request a fresh link to continue.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <Link
              href="/forgot-password"
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className:
                  "h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover",
              })}
            >
              Request a New Reset Link
            </Link>
            <Link
              href="/login"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-10 w-full gap-1.5 rounded-md text-sm font-medium",
              })}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Log in
            </Link>
          </div>
        </div>
      </AuthFormTransition>
    );
  }

  return (
    <AuthFormTransition
      eyebrow="Account Recovery"
      title="Set a new password"
      description="Choose a strong new password for your active Buyer or Seller account."
    >
      <div className="space-y-5">
        <form
          onSubmit={handleSubmit(onSubmit, () =>
            toast.error("Please fix the password fields before continuing."),
          )}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="reset-new-password">New Password</Label>
            <PasswordInput
              id="reset-new-password"
              autoComplete="new-password"
              placeholder="Enter new password"
              aria-invalid={Boolean(errors.newPassword)}
              disabled={isSubmitting}
              {...register("newPassword")}
            />
            {errors.newPassword && (
              <p className="text-xs text-destructive">
                {errors.newPassword.message}
              </p>
            )}

            <ul
              aria-label="Password requirements"
              className="flex flex-wrap items-center gap-x-3.5 gap-y-1 pt-0.5"
            >
              {passwordChecks.map((rule) => (
                <li
                  key={rule.label}
                  className={cn(
                    "inline-flex items-center gap-1 text-[11px] transition-colors",
                    rule.met ? "text-success" : "text-muted-foreground",
                  )}
                >
                  <Check
                    className={cn(
                      "size-3 shrink-0",
                      rule.met ? "opacity-100" : "opacity-35",
                    )}
                    aria-hidden="true"
                  />
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-confirm-password">Confirm New Password</Label>
            <PasswordInput
              id="reset-confirm-password"
              autoComplete="new-password"
              placeholder="Confirm your new password"
              aria-invalid={Boolean(errors.confirmPassword)}
              disabled={isSubmitting}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Updating password...
              </>
            ) : (
              "Update Password"
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Remembered your password?{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Back to Log in
          </Link>
        </p>
      </div>
    </AuthFormTransition>
  );
}
