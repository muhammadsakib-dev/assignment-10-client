"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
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

interface BecomeSellerClientProps {
  initialProfile: UserProfile;
}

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

  const { data: profile } = useQuery({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const res = await apiFetch<UserProfile>("/users/me");
      return res.data;
    },
    initialData: initialProfile,
    staleTime: 30_000,
  });

  const app = profile.sellerApplication;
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

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="max-w-2xl">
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
      </div>

      {/* Benefits Strip */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {CREATOR_BENEFITS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-lg border border-border bg-card p-5"
            >
              <Icon className="size-4 text-primary" aria-hidden="true" />
              <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Role & Status-Aware Workspace */}
      <div className="mt-8 rounded-lg border border-border bg-card p-6 sm:p-8">
        {profile.role === "seller" ? (
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Your Seller storefront is active
                  </h2>
                  <StatusBadge status="approved" />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Store:{" "}
                  <strong className="font-medium text-foreground">
                    {app?.storeName || profile.name}
                  </strong>
                  . Manage your products, sales, and earnings in the Seller
                  Dashboard.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/seller"
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className:
                  "h-10 shrink-0 gap-2 bg-primary text-primary-foreground hover:bg-primary-hover",
              })}
            >
              Open Seller Dashboard
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : profile.role === "admin" ? (
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Signed in as Administrator
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Seller applications are exclusively for Buyer accounts. Review
                pending creator requests from the Admin Dashboard.
              </p>
            </div>
            <Link
              href="/dashboard/admin/sellers"
              className={buttonVariants({
                variant: "outline",
                className: "h-9 shrink-0",
              })}
            >
              Review Seller Applications
            </Link>
          </div>
        ) : appStatus === "pending" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
              <div className="flex items-center gap-2.5">
                <Clock className="size-5 text-warning" aria-hidden="true" />
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Application Under Review
                </h2>
              </div>
              <StatusBadge status="pending" />
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Thank you for applying to become a creator on PixelMart. An
              administrator is reviewing your store application. Once approved,
              your account role upgrades to Seller automatically.
            </p>

            <dl className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-surface-subtle/50 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Store Name
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {app?.storeName}
                </dd>
              </div>
              {app?.portfolioUrl && (
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Portfolio
                  </dt>
                  <dd className="mt-1 truncate">
                    <a
                      href={app.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Globe className="size-3.5" aria-hidden="true" />
                      <span>{app.portfolioUrl}</span>
                    </a>
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Store Description
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {app?.storeDescription}
                </dd>
              </div>
            </dl>
          </div>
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
              onSubmit={handleSubmit((values) => applyMutation.mutate(values))}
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
                    Portfolio / Website URL (Optional)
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
    </div>
  );
}
