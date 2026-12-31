"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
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
import {
  authClient,
  signIn,
  signOut,
  useSession,
} from "@/lib/02-auth/auth-client";
import {
  getSafeCallbackUrl,
  type LoginFormValues,
  loginSchema,
  resolvePostLoginPath,
  resolveRoleAwareCallbackUrl,
} from "@/lib/06-validations";

interface RedirectOverlayState {
  title: string;
  subtitle: string;
}

const SESSION_RECOVERY_STORAGE_KEY = "pixelmart_auth_recovery";
const SESSION_RECOVERY_COOLDOWN_MS = 10_000;

function getRoleDestinationLabel(role: unknown): string {
  if (role === "admin") {
    return "Opening your Admin Console...";
  }
  if (role === "seller") {
    return "Opening your Seller Studio...";
  }
  return "Loading your Buyer Dashboard...";
}

function shouldAttemptSessionRecovery(sessionKey: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(SESSION_RECOVERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { key?: unknown; ts?: unknown };
      if (
        parsed.key === sessionKey &&
        typeof parsed.ts === "number" &&
        Date.now() - parsed.ts < SESSION_RECOVERY_COOLDOWN_MS
      ) {
        return false;
      }
    }
    window.sessionStorage.setItem(
      SESSION_RECOVERY_STORAGE_KEY,
      JSON.stringify({ key: sessionKey, ts: Date.now() }),
    );
    return true;
  } catch {
    return false;
  }
}

function clearSessionRecoveryGuard(): void {
  try {
    window.sessionStorage.removeItem(SESSION_RECOVERY_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
}

export function LoginClient() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const { data: activeSession, isPending: isSessionPending } = useSession();
  const [redirectOverlay, setRedirectOverlay] =
    useState<RedirectOverlayState | null>(null);

  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const oauthCallbackUrl = resolveRoleAwareCallbackUrl(safeCallbackUrl);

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

  useEffect(() => {
    if (isSessionPending || isSubmitting || isRedirecting) {
      return;
    }

    const activeUser = activeSession?.user as
      | Record<string, unknown>
      | undefined;
    const activeSessionDoc = activeSession?.session as
      | Record<string, unknown>
      | undefined;

    if (!activeUser || typeof activeUser.id !== "string") {
      return;
    }

    const sessionKey =
      typeof activeSessionDoc?.id === "string"
        ? activeSessionDoc.id
        : activeUser.id;
    if (!shouldAttemptSessionRecovery(sessionKey)) {
      return;
    }

    if (activeUser.accountStatus === "blocked") {
      setRedirectOverlay({
        title: "Checking account status...",
        subtitle: "Redirecting to account status notice...",
      });
      void signOut().finally(() => {
        window.location.replace("/unauthorized?reason=blocked");
      });
      return;
    }

    const targetPath = resolvePostLoginPath(activeUser.role, safeCallbackUrl);
    setRedirectOverlay({
      title: "Session active — Redirecting...",
      subtitle: getRoleDestinationLabel(activeUser.role),
    });
    window.location.replace(targetPath);
  }, [
    activeSession,
    isRedirecting,
    isSessionPending,
    isSubmitting,
    safeCallbackUrl,
  ]);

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
        const freshSession = await authClient.getSession().catch(() => null);
        userRecord =
          (freshSession?.data?.user as Record<string, unknown> | undefined) ??
          inlineUser;
      }

      clearSessionRecoveryGuard();

      if (!userRecord) {
        setRedirectOverlay({
          title: "Signed in — Redirecting...",
          subtitle: "Opening your PixelMart workspace...",
        });
        queryClient.clear();
        window.location.assign(oauthCallbackUrl);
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

      setRedirectOverlay({
        title: "Signed in — Redirecting...",
        subtitle: getRoleDestinationLabel(userRecord.role),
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
            callbackURL={oauthCallbackUrl}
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
