"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  BadgeCheck,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import {
  type SellerVerificationFormValues,
  sellerVerificationSchema,
} from "@/lib/06-validations";
import type { SellerVerificationInfo, UserProfile } from "@/types";

interface SellerVerificationCardProps {
  initialProfile: UserProfile;
}

export function SellerVerificationCard({
  initialProfile,
}: SellerVerificationCardProps) {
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

  const verification = profile.sellerVerification;
  const status = verification?.status ?? "unverified";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SellerVerificationFormValues>({
    resolver: zodResolver(sellerVerificationSchema),
    defaultValues: {
      documentUrl: verification?.documentUrl ?? "",
      notes: verification?.notes ?? "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: (values: SellerVerificationFormValues) =>
      apiFetch<SellerVerificationInfo>("/seller/verification", {
        method: "POST",
        body: {
          documentUrl: values.documentUrl.trim(),
          notes: values.notes.trim() || undefined,
        },
      }),
    onSuccess: (res) => {
      queryClient.setQueryData<UserProfile>(["user", "profile"], (prev) =>
        prev ? { ...prev, sellerVerification: res.data } : prev,
      );
      toast.success("Verification request submitted for Admin review");
      router.refresh();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to submit verification request.",
      );
    },
  });

  return (
    <section
      aria-labelledby="seller-verification-heading"
      className="rounded-lg border border-border bg-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
          <div>
            <h2
              id="seller-verification-heading"
              className="font-heading text-lg font-semibold tracking-tight text-foreground"
            >
              Creator Verification Badge
            </h2>
            <p className="text-xs text-muted-foreground">
              Display a verified studio badge across product cards and your
              public storefront.
            </p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      {status === "verified" ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-success/30 bg-success-subtle p-4 text-sm">
          <BadgeCheck
            className="mt-0.5 size-5 shrink-0 text-success"
            aria-hidden="true"
          />
          <div>
            <p className="font-heading font-semibold text-foreground">
              Your Seller account is verified
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              The verified badge is displayed alongside your studio name across
              listings and your public profile.
            </p>
          </div>
        </div>
      ) : status === "pending" ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-warning/30 bg-warning-subtle p-4 text-sm">
          <Clock
            className="mt-0.5 size-5 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-heading font-semibold text-foreground">
              Verification Request Pending
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              An administrator is reviewing your submitted verification link:{" "}
              <span className="break-all font-mono">
                {verification?.documentUrl}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit((values) => submitMutation.mutate(values))}
          noValidate
          className="mt-5 space-y-4"
        >
          {status === "rejected" && (
            <div className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive-subtle p-3.5 text-xs">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-foreground">
                  Previous verification request rejected
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {verification?.rejectionReason ||
                    "Please provide a clear portfolio or studio identity link and resubmit."}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="verify-doc-url">
              Verification / Portfolio Document URL
            </Label>
            <Input
              id="verify-doc-url"
              type="url"
              placeholder="https://yourstudio.design/verify"
              disabled={submitMutation.isPending}
              aria-invalid={Boolean(errors.documentUrl)}
              className="h-10 bg-card"
              {...register("documentUrl")}
            />
            {errors.documentUrl && (
              <p className="text-xs text-destructive">
                {errors.documentUrl.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="verify-notes">Notes for Admin (Optional)</Label>
            <Textarea
              id="verify-notes"
              rows={3}
              placeholder="Include studio ownership details, GitHub/Dribbble links, or context..."
              disabled={submitMutation.isPending}
              aria-invalid={Boolean(errors.notes)}
              className="bg-card"
              {...register("notes")}
            />
            {errors.notes && (
              <p className="text-xs text-destructive">{errors.notes.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={submitMutation.isPending}
              className="h-9 gap-2 bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              {submitMutation.isPending && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              Request Creator Verification
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
