"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AuthFormTransition } from "@/components/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
  getSafeCallbackUrl,
} from "@/lib/validations";

interface RequestResetApiResponse {
  success: boolean;
  message: string;
  devResetUrl?: string;
}

export function ForgotPasswordClient() {
  const searchParams = useSearchParams();
  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [responseMessage, setResponseMessage] = useState<string>("");
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const loginHref = safeCallbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
    : "/login";

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      const response = await fetch("/api/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: values.email }),
      });

      const payload = (await response.json()) as RequestResetApiResponse;

      if (!response.ok || !payload.success) {
        toast.error(
          payload.message || "Unable to process password reset request.",
        );
        return;
      }

      setSubmittedEmail(values.email.trim().toLowerCase());
      setResponseMessage(payload.message);
      setDevResetUrl(payload.devResetUrl ?? null);
      toast.success("Password reset request processed");
    } catch {
      toast.error("Unable to reach the authentication service right now.");
    }
  };

  const handleCopyDevLink = async () => {
    if (!devResetUrl) return;
    try {
      await navigator.clipboard.writeText(devResetUrl);
      toast.success("Reset link copied to clipboard");
    } catch {
      toast.error("Could not copy link automatically.");
    }
  };

  const handleResetAnother = () => {
    setSubmittedEmail(null);
    setResponseMessage("");
    setDevResetUrl(null);
  };

  return (
    <AuthFormTransition
      eyebrow="Account Recovery"
      title="Forgot your password?"
      description="Enter your Buyer or Seller account email to generate a secure 15-minute password reset link."
    >
      <div className="space-y-5">
        {submittedEmail ? (
          <div className="space-y-4 rounded-lg border border-border bg-card p-5">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-success-subtle text-success">
                <CheckCircle2 className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-sm font-semibold text-foreground">
                  Reset request processed
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {responseMessage}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                  Checked address: {submittedEmail}
                </p>
              </div>
            </div>

            {devResetUrl && (
              <div className="space-y-3 rounded-md border border-primary/25 bg-primary/5 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
                    <KeyRound className="size-3.5" aria-hidden="true" />
                    Local Dev Reset Link
                  </span>
                  <span className="rounded bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    15 min expiry
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Development preview active (also logged in the client
                  terminal).
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={devResetUrl}
                    className={buttonVariants({
                      variant: "default",
                      size: "sm",
                      className:
                        "h-8 gap-1.5 bg-primary text-xs text-primary-foreground hover:bg-primary-hover",
                    })}
                  >
                    Reset Password Now
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </a>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleCopyDevLink()}
                    className="h-8 gap-1.5 bg-card text-xs"
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                    Copy Link
                  </Button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetAnother}
                className="h-8 text-xs"
              >
                Send another link
              </Button>
              <Link
                href={loginHref}
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "h-8 gap-1.5 text-xs",
                })}
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Back to Log in
              </Link>
            </div>
          </div>
        ) : (
          <>
            <form
              onSubmit={handleSubmit(onSubmit, () =>
                toast.error("Please enter a valid account email address."),
              )}
              noValidate
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="forgot-email">Account Email</Label>
                <Input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  disabled={isSubmitting}
                  className="h-10 bg-card"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">
                    {errors.email.message}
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
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Generating reset link...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </Button>
            </form>

            <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface-subtle/60 p-3 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p>
                Available for active Buyer and Seller accounts. Administrator
                credentials are protected from self-service resets.
              </p>
            </div>
          </>
        )}

        <p className="text-center text-sm text-muted-foreground">
          Remembered your password?{" "}
          <Link
            href={loginHref}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Back to Log in
          </Link>
        </p>
      </div>
    </AuthFormTransition>
  );
}
