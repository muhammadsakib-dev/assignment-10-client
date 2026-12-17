"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Loader2, Mail, Phone, Store, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AvatarUploadField } from "@/components/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { type ProfileFormValues, profileFormSchema } from "@/lib/validations";
import type { UserProfile } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface ProfileSettingsPanelProps {
  initialProfile: UserProfile;
}

function formatMemberDate(dateInput?: string): string {
  if (!dateInput) return "Recently joined";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "Recently joined";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function toFormValues(profile: UserProfile): ProfileFormValues {
  return {
    name: profile.name ?? "",
    image: profile.image ?? "",
    phone: profile.phone ?? "",
    bio: profile.bio ?? "",
  };
}

export function ProfileSettingsPanel({
  initialProfile,
}: ProfileSettingsPanelProps) {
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

  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toFormValues(profile),
  });

  useEffect(() => {
    if (!isDirty) {
      reset(toFormValues(profile));
    }
  }, [profile, isDirty, reset]);

  const watchedName = watch("name");
  const watchedImage = watch("image");
  const watchedBio = watch("bio");

  const updateMutation = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      apiFetch<UserProfile>("/users/me", {
        method: "PATCH",
        body: {
          name: values.name,
          image: values.image,
          phone: values.phone,
          bio: values.bio,
        },
      }),
    onSuccess: (res) => {
      queryClient.setQueryData(["user", "profile"], res.data);
      reset(toFormValues(res.data));
      void authClient.getSession();
      toast.success("Profile updated successfully");
      router.refresh();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update your profile right now.",
      );
    },
  });

  const previewAvatar = watchedImage || profile.image || "";
  const previewName = watchedName.trim() || profile.name;
  const sellerAppStatus = profile.sellerApplication?.status ?? "none";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Column: Live Profile Card & Account Summary */}
      <div className="space-y-5 lg:col-span-4">
        <section
          aria-label="Profile overview"
          className="rounded-lg border border-border bg-card p-6"
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative flex size-20 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-subtle">
              {previewAvatar ? (
                <Image
                  src={previewAvatar}
                  alt={previewName}
                  fill
                  unoptimized
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <User
                  className="size-8 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </div>

            <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
              {previewName}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {profile.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-sm border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground">
                {profile.role}
              </span>
              <StatusBadge status={profile.accountStatus} />
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-border/70 pt-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Mail className="size-3.5" aria-hidden="true" />
                <span>Email</span>
              </dt>
              <dd className="truncate font-medium text-foreground">
                {profile.email}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Phone className="size-3.5" aria-hidden="true" />
                <span>Phone</span>
              </dt>
              <dd className="font-medium text-foreground">
                {profile.phone?.trim() || "Not provided"}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="size-3.5" aria-hidden="true" />
                <span>Member since</span>
              </dt>
              <dd className="font-medium text-foreground">
                {formatMemberDate(profile.createdAt)}
              </dd>
            </div>
          </dl>

          {profile.bio && (
            <div className="mt-4 border-t border-border/70 pt-4">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Bio
              </p>
              <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                {profile.bio}
              </p>
            </div>
          )}
        </section>

        {/* Seller Application Status for Buyers */}
        {profile.role === "buyer" && (
          <section
            aria-label="Creator application status"
            className="rounded-lg border border-border bg-surface-subtle/60 p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <Store className="size-4 text-primary" aria-hidden="true" />
                <h3 className="font-heading text-sm font-semibold text-foreground">
                  Become a Creator
                </h3>
              </div>
              {sellerAppStatus !== "none" && (
                <StatusBadge status={sellerAppStatus} />
              )}
            </div>

            {sellerAppStatus === "none" && (
              <>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Ready to sell UI kits, Next.js templates, or ebooks? Apply for
                  a Seller storefront and keep 90% per sale.
                </p>
                <Link
                  href="/become-a-seller"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "mt-3 h-9 w-full bg-card",
                  })}
                >
                  Apply to Become a Seller
                </Link>
              </>
            )}

            {sellerAppStatus === "pending" && (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Your application for{" "}
                <strong className="font-medium text-foreground">
                  {profile.sellerApplication?.storeName || "your store"}
                </strong>{" "}
                is currently under Admin review.
              </p>
            )}

            {sellerAppStatus === "rejected" && (
              <div className="mt-2 space-y-2.5">
                <p className="text-xs leading-relaxed text-destructive">
                  {profile.sellerApplication?.rejectionReason ||
                    "Your previous seller application was not approved."}
                </p>
                <Link
                  href="/become-a-seller"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "h-9 w-full bg-card",
                  })}
                >
                  Update & Reapply
                </Link>
              </div>
            )}

            {sellerAppStatus === "approved" && (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Storefront{" "}
                <strong className="font-medium text-foreground">
                  {profile.sellerApplication?.storeName}
                </strong>{" "}
                is approved.
              </p>
            )}
          </section>
        )}
      </div>

      {/* Right Column: Profile Edit Form */}
      <section
        aria-labelledby="edit-profile-heading"
        className="rounded-lg border border-border bg-card p-6 lg:col-span-8"
      >
        <div className="border-b border-border/70 pb-4">
          <h2
            id="edit-profile-heading"
            className="font-heading text-lg font-semibold tracking-tight text-foreground"
          >
            Edit Profile
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Update your public display name, profile photo, phone number, and
            short bio.
          </p>
        </div>

        <form
          onSubmit={handleSubmit((values) => updateMutation.mutate(values))}
          noValidate
          className="mt-5 space-y-5"
        >
          <AvatarUploadField
            value={watchedImage}
            onChange={(url) =>
              setValue("image", url, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            error={errors.image?.message}
            disabled={updateMutation.isPending}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                type="text"
                autoComplete="name"
                disabled={updateMutation.isPending}
                aria-invalid={Boolean(errors.name)}
                className="h-10 bg-card"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-email">Email Address</Label>
              <Input
                id="profile-email"
                type="email"
                value={profile.email}
                disabled
                readOnly
                className="h-10 bg-muted/60 text-muted-foreground"
              />
              <p className="text-[11px] text-muted-foreground">
                Account email is managed by Better Auth and cannot be changed.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">Phone Number (Optional)</Label>
            <Input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+8801711000000"
              disabled={updateMutation.isPending}
              aria-invalid={Boolean(errors.phone)}
              className="h-10 bg-card"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="profile-bio">Bio (Optional)</Label>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {watchedBio.length}/600
              </span>
            </div>
            <Textarea
              id="profile-bio"
              rows={4}
              placeholder="Tell creators and buyers a bit about what you design or build..."
              disabled={updateMutation.isPending}
              aria-invalid={Boolean(errors.bio)}
              className="bg-card"
              {...register("bio")}
            />
            {errors.bio && (
              <p className="text-xs text-destructive">{errors.bio.message}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border/70 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={!isDirty || updateMutation.isPending}
              onClick={() => reset(toFormValues(profile))}
              className="h-9"
            >
              Reset
            </Button>
            <Button
              type="submit"
              disabled={!isDirty || updateMutation.isPending}
              className="h-9 gap-2 bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              {updateMutation.isPending && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              Save Changes
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
