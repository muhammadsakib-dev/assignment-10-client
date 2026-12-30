"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AuthFormTransition,
  AuthRedirectOverlay,
  GoogleAuthButton,
  PasswordInput,
} from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authClient, signIn, signOut } from "@/lib/02-auth/auth-client";
import {
  getSafeCallbackUrl,
  type LoginFormValues,
  loginSchema,
  resolvePostLoginPath,
} from "@/lib/06-validations";

interface RedirectOverlayState {
  title: string;
  subtitle: string;
}

export function LoginClient() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [redirectOverlay, setRedirectOverlay] =
    useState<RedirectOverlayState | null>(null);

  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const isRedirecting = redirectOverlay !== null;
  const isBusy = isSubmitting || isRedirecting;

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const result = await signIn.email({
        email: values.email,
        password: values.password,
      });

      if (result.error) {
        if (
          result.error.status === 403 ||
          result.error.message?.toLowerCase().includes("blocked")
        ) {
          setRedirectOverlay({
            title: "Checking account status...",
            subtitle: "Redirecting to account status notice...",
          });
          window.location.assign("/unauthorized?reason=blocked");
          return;
        }
        toast.error(
          result.error.message ??
            "Invalid email or password. Please try again.",
        );
        return;
      }

      const inlineUser = result.data?.user as
        | Record<string, unknown>
        | undefined;
      let userRecord = inlineUser;

      // Only make a second getSession round-trip if role/user wasn't returned inline
      if (!userRecord || typeof userRecord.role !== "string") {
        const freshSession = await authClient.getSession();
        userRecord = freshSession.data?.user as
          | Record<string, unknown>
          | undefined;
      }

      if (!userRecord) {
        toast.error(
          "Sign-in succeeded, but the session cookie could not be verified. Please allow cookies and try again.",
        );
        return;
      }

      if (userRecord.accountStatus === "blocked") {
        await signOut();
        setRedirectOverlay({
          title: "Checking account status...",
          subtitle: "Redirecting to account status notice...",
        });
        window.location.assign("/unauthorized?reason=blocked");
        return;
      }

      const targetPath = resolvePostLoginPath(userRecord.role, safeCallbackUrl);
      const destinationLabel =
        userRecord.role === "admin"
          ? "Opening your Admin Console..."
          : userRecord.role === "seller"
            ? "Opening your Seller Studio..."
            : "Loading your Buyer Dashboard...";

      setRedirectOverlay({
        title: "Signed in — Redirecting...",
        subtitle: destinationLabel,
      });
      queryClient.clear();
      toast.success("Signed in successfully");
      // Full navigation ensures the browser sends the fresh HttpOnly session cookie cleanly
      window.location.assign(targetPath);
    } catch {
      setRedirectOverlay(null);
      toast.error("Unable to sign in right now. Please try again.");
    }
  };

  const registerHref =
    safeCallbackUrl === "/become-a-seller"
      ? "/register?seller=1"
      : safeCallbackUrl
        ? `/register?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
        : "/register";

  return (
    <>
      <AuthRedirectOverlay
        open={isRedirecting}
        title={redirectOverlay?.title ?? "Redirecting..."}
        subtitle={
          redirectOverlay?.subtitle ?? "Preparing your PixelMart workspace..."
        }
      />

      <AuthFormTransition
        eyebrow="Account Access"
        title="Welcome back"
        description="Sign in to access your purchased digital assets, downloads, and dashboard."
      >
        <div className="space-y-5">
          <GoogleAuthButton
            label="Continue with Google"
            callbackURL={safeCallbackUrl ?? "/dashboard"}
            disabled={isBusy}
            onRedirectStart={() =>
              setRedirectOverlay({
                title: "Connecting to Google...",
                subtitle: "Redirecting securely to Google sign-in...",
              })
            }
            onRedirectReset={() => setRedirectOverlay(null)}
          />

          <div className="relative flex items-center py-1">
            <Separator className="flex-1" />
            <span className="px-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              or with email
            </span>
            <Separator className="flex-1" />
          </div>

          <form
            onSubmit={handleSubmit(onSubmit, () =>
              toast.error("Please enter a valid email and password."),
            )}
            noValidate
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                disabled={isBusy}
                className="h-10 bg-card"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <PasswordInput
                id="login-password"
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                disabled={isBusy}
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isBusy}
              className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              {isBusy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  {isRedirecting ? "Redirecting..." : "Signing in..."}
                </>
              ) : (
                "Log in"
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            New to PixelMart?{" "}
            <Link
              href={registerHref}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </AuthFormTransition>
    </>
  );
}
