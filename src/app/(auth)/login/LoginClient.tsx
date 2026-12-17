"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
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
import { authClient, signIn, signOut, useSession } from "@/lib/auth-client";
import {
  getDashboardPathForRole,
  getSafeCallbackUrl,
  type LoginFormValues,
  loginSchema,
} from "@/lib/validations";

function resolvePostLoginPath(
  role: unknown,
  safeCallbackUrl: string | null,
): string {
  const roleHome = getDashboardPathForRole(role);
  if (!safeCallbackUrl) {
    return roleHome;
  }
  if (
    safeCallbackUrl === "/dashboard" ||
    !safeCallbackUrl.startsWith("/dashboard") ||
    safeCallbackUrl.startsWith(roleHome)
  ) {
    return safeCallbackUrl;
  }
  return roleHome;
}

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const { data: session } = useSession();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    const userRecord = session?.user as Record<string, unknown> | undefined;
    if (!userRecord) return;

    if (userRecord.accountStatus === "blocked") {
      void signOut().then(() => {
        toast.error(
          "Your account has been blocked by an administrator. Contact support.",
        );
      });
      return;
    }

    const target = resolvePostLoginPath(userRecord.role, safeCallbackUrl);
    router.replace(target);
  }, [session, safeCallbackUrl, router]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const result = await signIn.email({
        email: values.email,
        password: values.password,
      });

      if (result.error) {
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

      if (userRecord?.accountStatus === "blocked") {
        await signOut();
        toast.error(
          "Your account has been blocked by an administrator. Contact support.",
        );
        return;
      }

      toast.success("Signed in successfully");
      router.push(resolvePostLoginPath(userRecord?.role, safeCallbackUrl));
      router.refresh();
    } catch {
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
          callbackURL={safeCallbackUrl ?? "/login"}
          disabled={isSubmitting}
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
              disabled={isSubmitting}
              className="h-10 bg-card"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="login-password">Password</Label>
              <Link
                href={
                  safeCallbackUrl
                    ? `/forgot-password?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
                    : "/forgot-password"
                }
                className="text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              disabled={isSubmitting}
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
            disabled={isSubmitting}
            className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            {isSubmitting ? (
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
