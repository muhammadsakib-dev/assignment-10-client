"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AuthFormTransition,
  AuthRedirectOverlay,
  AvatarUploadField,
  GoogleAuthButton,
  PasswordInput,
  RegisterSellerFields,
} from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authClient, signUp } from "@/lib/02-auth/auth-client";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import {
  getSafeCallbackUrl,
  type RegisterFormValues,
  registerSchema,
  resolvePostLoginPath,
} from "@/lib/06-validations";

interface RedirectOverlayState {
  title: string;
  subtitle: string;
}

export function RegisterClient() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const initialSellerMode = searchParams.get("seller") === "1";
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [redirectOverlay, setRedirectOverlay] =
    useState<RedirectOverlayState | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      image: "",
      password: "",
      becomeSeller: initialSellerMode,
      storeName: "",
      portfolioUrl: "",
      storeDescription: "",
    },
  });

  const passwordValue = watch("password");
  const avatarValue = watch("image");
  const becomeSeller = watch("becomeSeller");
  const isRedirecting = redirectOverlay !== null;
  const isBusy = isSubmitting || isRedirecting;

  const passwordChecks = [
    { label: "6+ chars", met: passwordValue.length >= 6 },
    { label: "Uppercase (A-Z)", met: /[A-Z]/.test(passwordValue) },
    { label: "Lowercase (a-z)", met: /[a-z]/.test(passwordValue) },
  ];

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const result = await signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        image: values.image,
      });

      if (result.error) {
        toast.error(
          result.error.message ?? "Could not create account. Please try again.",
        );
        return;
      }

      let createdUser = result.data?.user;
      if (!createdUser) {
        const freshSession = await authClient.getSession();
        createdUser = freshSession.data?.user;
      }

      if (!createdUser) {
        toast.error(
          "Account created, but your session cookie could not be verified. Please log in with your new credentials.",
        );
        setRedirectOverlay({
          title: "Redirecting to Sign In...",
          subtitle: "Opening the login page for your new account...",
        });
        window.location.assign("/login");
        return;
      }

      queryClient.clear();

      if (values.becomeSeller) {
        setRedirectOverlay({
          title: "Submitting Seller Application...",
          subtitle: "Sending your studio portfolio for Admin review...",
        });

        try {
          await apiFetch("/seller-applications", {
            method: "POST",
            body: {
              storeName: values.storeName,
              storeDescription: values.storeDescription,
              portfolioUrl: values.portfolioUrl,
            },
          });
          toast.success(
            "Seller application sent to Admin! Once approved, your Seller Dashboard will unlock.",
          );
        } catch (err) {
          toast.error(
            err instanceof ApiClientError
              ? err.message
              : "Account created, but your seller application could not be sent. Please submit your portfolio below.",
          );
        }

        setRedirectOverlay({
          title: "Opening Application Tracker...",
          subtitle: "Redirecting to your Seller onboarding page...",
        });
        window.location.assign("/become-a-seller");
        return;
      }

      setRedirectOverlay({
        title: "Account Created — Redirecting...",
        subtitle: "Preparing your Buyer Dashboard workspace...",
      });
      toast.success("Account created successfully! Welcome to PixelMart.");
      // Full navigation ensures the browser sends the fresh HttpOnly session cookie cleanly
      window.location.assign(resolvePostLoginPath("buyer", safeCallbackUrl));
    } catch {
      setRedirectOverlay(null);
      toast.error("Registration failed. Please try again.");
    }
  };

  const loginHref = safeCallbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
    : "/login";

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
        eyebrow={becomeSeller ? "Creator Sign-Up" : "Create Account"}
        title={becomeSeller ? "Apply as a Seller" : "Join PixelMart"}
        description={
          becomeSeller
            ? "Register with your studio details and portfolio URL for Admin approval."
            : "Create your Buyer account to purchase, download, and review assets."
        }
      >
        <div className="space-y-3">
          {!becomeSeller && (
            <>
              <GoogleAuthButton
                label="Sign up with Google"
                callbackURL={safeCallbackUrl ?? "/dashboard"}
                disabled={isBusy}
                className="h-9"
                onRedirectStart={() =>
                  setRedirectOverlay({
                    title: "Connecting to Google...",
                    subtitle: "Redirecting securely to Google sign-up...",
                  })
                }
                onRedirectReset={() => setRedirectOverlay(null)}
              />

              <div className="relative flex items-center py-0">
                <Separator className="flex-1" />
                <span className="px-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  or register with email
                </span>
                <Separator className="flex-1" />
              </div>
            </>
          )}

          <form
            onSubmit={handleSubmit(onSubmit, () =>
              toast.error(
                "Please fix the highlighted validation requirements.",
              ),
            )}
            noValidate
            className="space-y-2.5"
          >
            <RegisterSellerFields
              enabled={becomeSeller}
              onToggle={(checked) => {
                setValue("becomeSeller", checked, { shouldValidate: false });
                clearErrors(["storeName", "portfolioUrl", "storeDescription"]);
              }}
              register={register}
              errors={errors}
              disabled={isBusy}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="register-name">Full Name</Label>
                <Input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Sakib Rahman"
                  aria-invalid={Boolean(errors.name)}
                  disabled={isBusy}
                  className="h-9 bg-card"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="register-email">Email Address</Label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  disabled={isBusy}
                  className="h-9 bg-card"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <AvatarUploadField
              value={avatarValue}
              onChange={(url) =>
                setValue("image", url, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              onUploadingChange={setIsAvatarUploading}
              error={errors.image?.message}
              disabled={isBusy}
            />

            <div className="space-y-1">
              <Label htmlFor="register-password">Password</Label>
              <PasswordInput
                id="register-password"
                autoComplete="new-password"
                placeholder="Create a strong password"
                aria-invalid={Boolean(errors.password)}
                disabled={isBusy}
                className="h-9"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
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

            <Button
              type="submit"
              size="lg"
              disabled={isBusy || isAvatarUploading}
              className="h-9 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              {isBusy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  {isRedirecting
                    ? "Redirecting..."
                    : becomeSeller
                      ? "Submitting seller sign-up..."
                      : "Creating account..."}
                </>
              ) : becomeSeller ? (
                "Sign Up & Submit to Admin"
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground sm:text-sm">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </AuthFormTransition>
    </>
  );
}
