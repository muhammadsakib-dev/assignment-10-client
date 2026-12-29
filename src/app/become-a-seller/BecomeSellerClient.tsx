"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Store,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { StatusBadge } from "@/components/dashboard";
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import {
  type SellerApplicationFormValues,
  sellerApplicationSchema,
} from "@/lib/validations";
import type { SellerApplicationInfo, UserProfile } from "@/types";
import { SellerApplicationStatusCard } from "./components";

interface BecomeSellerClientProps {
  initialProfile: UserProfile | null;
}

const ONBOARDING_STEPS = [
  {
    step: "01",
    title: "Create or sign in as a Buyer",
    description:
      "Every new account begins with a free Buyer profile so you can apply and track approval status.",
  },
  {
    step: "02",
    title: "Submit your store & portfolio",
    description:
      "Share your studio name, creative focus, and portfolio URL for quality review.",
  },
  {
    step: "03",
    title: "Unlock your Seller Dashboard",
    description:
      "Once approved by an Admin, publish private digital files and keep 90% of every sale.",
  },
] as const;

const CREATOR_BENEFITS = [
  {
    icon: TrendingUp,
    title: "Keep 90% per sale",
    description:
      "Transparent 10% platform commission with real-time order and net earnings tracking.",
  },
  {
    icon: ShieldCheck,
    title: "Private encrypted storage",
    description:
      "Upload digital packages up to 50 MB stored outside public web roots and delivered only to verified buyers.",
  },
  {
    icon: Store,
    title: "Dedicated public storefront",
    description:
      "Showcase approved templates, UI kits, ebooks, and tools under your verified studio profile.",
  },
] as const;

export function BecomeSellerClient({
  initialProfile,
}: BecomeSellerClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: queriedProfile } = useQuery({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const res = await apiFetch<UserProfile>("/users/me");
      return res.data;
    },
    enabled: Boolean(initialProfile),
    initialData: initialProfile ?? undefined,
    staleTime: 30_000,
  });

  // Never show cached authenticated profile when rendered for a logged-out guest
  const profile = initialProfile ? queriedProfile : null;

  const app = profile?.sellerApplication;
  const appStatus = app?.status ?? "none";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SellerApplicationFormValues>({
    resolver: zodResolver(sellerApplicationSchema),
    defaultValues: {
      storeName: app?.storeName ?? "",
      storeDescription: app?.storeDescription ?? "",
      portfolioUrl: app?.portfolioUrl ?? "",
    },
  });

  const applyMutation = useMutation({
    mutationFn: (values: SellerApplicationFormValues) =>
      apiFetch<SellerApplicationInfo>("/seller-applications", {
        method: "POST",
        body: {
          storeName: values.storeName,
          storeDescription: values.storeDescription,
          portfolioUrl: values.portfolioUrl,
        },
      }),
    onSuccess: (res) => {
      queryClient.setQueryData<UserProfile>(["user", "profile"], (prev) =>
        prev ? { ...prev, sellerApplication: res.data } : prev,
      );
      toast.success("Seller application submitted for Admin review!");
      router.refresh();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to submit seller application right now.",
      );
    },
  });

  const showStatusCard =
    profile?.role === "seller" ||
    profile?.role === "admin" ||
    appStatus === "pending";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <MotionReveal mode="mount" y={10} className="max-w-2xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Creator Onboarding
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          Become a PixelMart Seller
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Launch your independent digital storefront, publish curated assets for
          quality review, and keep 90% of every verified purchase.
        </p>
      </MotionReveal>

      {/* Benefits Strip */}
      <MotionStagger
        mode="mount"
        className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        {CREATOR_BENEFITS.map((item) => {
          const Icon = item.icon;
          return (
            <MotionStaggerItem key={item.title}>
              <div className="h-full rounded-lg border border-border bg-card p-5">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </MotionStaggerItem>
          );
        })}
      </MotionStagger>

      {/* Role & Status-Aware Workspace */}
      <MotionReveal mode="view" delay={0.08} y={10} className="mt-8">
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          {!profile ? (
            <div className="space-y-6">
              <div className="border-b border-border/70 pb-4">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Ready to open your digital storefront?
                </h2>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  Sign in with your Buyer account to submit a Seller application
                  in under two minutes.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {ONBOARDING_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-lg border border-border bg-surface-subtle/50 p-4"
                  >
                    <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
                      Step {item.step}
                    </p>
                    <h3 className="mt-2 font-heading text-sm font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/login?callbackUrl=/become-a-seller"
                  className={buttonVariants({
                    variant: "default",
                    size: "lg",
                    className:
                      "h-10 gap-2 bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover",
                  })}
                >
                  Sign in to Apply
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/register?seller=1"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "h-10 px-6 text-sm font-medium",
                  })}
                >
                  Register as a Seller
                </Link>
              </div>
            </div>
          ) : showStatusCard ? (
            <SellerApplicationStatusCard profile={profile} application={app} />
          ) : (
            <div className="space-y-6">
              {appStatus === "rejected" && (
                <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive-subtle p-4">
                  <AlertTriangle
                    className="mt-0.5 size-5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading text-sm font-semibold text-foreground">
                        Previous Application Not Approved
                      </h2>
                      <StatusBadge status="rejected" />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {app?.rejectionReason ||
                        "Please refine your store details and portfolio link below before resubmitting."}
                    </p>
                  </div>
                </div>
              )}

              <div className="border-b border-border/70 pb-4">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  {appStatus === "rejected"
                    ? "Update & Resubmit Application"
                    : "Submit Your Store Application"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  Tell us about the digital products you plan to publish on
                  PixelMart.
                </p>
              </div>

              <form
                onSubmit={handleSubmit((values) =>
                  applyMutation.mutate(values),
                )}
                noValidate
                className="space-y-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="store-name">Store / Studio Name</Label>
                    <Input
                      id="store-name"
                      type="text"
                      placeholder="e.g. Studio North"
                      disabled={applyMutation.isPending}
                      aria-invalid={Boolean(errors.storeName)}
                      className="h-10 bg-card"
                      {...register("storeName")}
                    />
                    {errors.storeName && (
                      <p className="text-xs text-destructive">
                        {errors.storeName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="portfolio-url">
                      Portfolio / Website URL{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="portfolio-url"
                      type="url"
                      placeholder="https://yourstudio.design"
                      disabled={applyMutation.isPending}
                      aria-invalid={Boolean(errors.portfolioUrl)}
                      className="h-10 bg-card"
                      {...register("portfolioUrl")}
                    />
                    {errors.portfolioUrl && (
                      <p className="text-xs text-destructive">
                        {errors.portfolioUrl.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="store-description">Store Description</Label>
                  <Textarea
                    id="store-description"
                    rows={4}
                    placeholder="Describe your creative focus, tools, and the types of digital products you craft..."
                    disabled={applyMutation.isPending}
                    aria-invalid={Boolean(errors.storeDescription)}
                    className="bg-card"
                    {...register("storeDescription")}
                  />
                  {errors.storeDescription && (
                    <p className="text-xs text-destructive">
                      {errors.storeDescription.message}
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={applyMutation.isPending}
                    className="h-10 gap-2 bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
                  >
                    {applyMutation.isPending && (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    Submit Seller Application
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </MotionReveal>
    </main>
  );
}
