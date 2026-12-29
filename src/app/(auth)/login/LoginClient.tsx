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

export function LoginClient() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [isRedirecting, setIsRedirecting] = useState(false);

  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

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
          setIsRedirecting(true);
          window.location.assign("/unauthorized?reason=blocked");
          return;
        }
        toast.error(
          result.error.message ??
            "Invalid email or password. Please try again.",
        );
        return;
      }

      const freshSession = await authClient.getSession();
      const userRecord = freshSession.data?.user as
        | Record<string, unknown>
        | undefined;

      if (!userRecord) {
        toast.error(
          "Sign-in succeeded, but the session cookie could not be verified. Please allow cookies and try again.",
        );
        return;
      }

      if (userRecord.accountStatus === "blocked") {
        await signOut();
        setIsRedirecting(true);
        window.location.assign("/unauthorized?reason=blocked");
        return;
      }

      queryClient.clear();
      toast.success("Signed in successfully");
      setIsRedirecting(true);
      // Use a full navigation so the browser sends the fresh HttpOnly session cookie without stale RSC router cache
      window.location.assign(
        resolvePostLoginPath(userRecord.role, safeCallbackUrl),
      );
    } catch {
      setIsRedirecting(false);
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
              <p className="text-xs text-destructive">{errors.email.message}</p>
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
                Signing in...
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
  );
}
