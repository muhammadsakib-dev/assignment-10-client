"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AvatarUploadField } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/02-auth/auth-client";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import {
  type ProfileFormValues,
  profileFormSchema,
} from "@/lib/06-validations";
import type { UserProfile } from "@/types";
import { DashboardRefreshButton } from "../01-layout";
import { ProfileAccountSummary } from "./ProfileAccountSummary";

interface ProfileSettingsPanelProps {
  initialProfile: UserProfile;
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
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);

  const { data: profile, isFetching } = useQuery({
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

  const previewAvatar = watchedImage;
  const previewName = watchedName.trim() || profile.name;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <ProfileAccountSummary
        profile={profile}
        previewAvatar={previewAvatar}
        previewName={previewName}
      />

      {/* Right Column: Profile Edit Form */}
      <section
        aria-labelledby="edit-profile-heading"
        className="rounded-lg border border-border bg-card p-6 lg:col-span-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
          <div>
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
          <DashboardRefreshButton
            queryKeys={[["user", "profile"]]}
            refreshServer
            isFetching={isFetching}
          />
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
            onUploadingChange={setIsAvatarUploading}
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
              disabled={
                !isDirty || updateMutation.isPending || isAvatarUploading
              }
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
