"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { BadgeCheck, Store } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardRefreshButton } from "@/components/dashboard";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import type {
  AdminSellerApplicationRecord,
  AdminSellerVerificationRecord,
} from "@/types";
import {
  SellerApplicationsSection,
  SellerRejectionDialog,
  type SellerRejectTarget,
  SellerVerificationsSection,
} from "./components";

interface AdminSellersClientProps {
  initialApplications: AdminSellerApplicationRecord[];
  initialVerifications: AdminSellerVerificationRecord[];
}

type ActiveSection = "applications" | "verifications";
type AppStatusFilter = "pending" | "approved" | "rejected";
type VerStatusFilter = "pending" | "verified" | "rejected";

export function AdminSellersClient({
  initialApplications,
  initialVerifications,
}: AdminSellersClientProps) {
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] =
    useState<ActiveSection>("applications");
  const [appStatus, setAppStatus] = useState<AppStatusFilter>("pending");
  const [verStatus, setVerStatus] = useState<VerStatusFilter>("pending");
  const [rejectTarget, setRejectTarget] = useState<SellerRejectTarget | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");

  const { data: applications = [], isFetching: isFetchingApps } = useQuery({
    queryKey: ["admin", "seller-applications", appStatus],
    queryFn: async () => {
      const res = await apiFetch<AdminSellerApplicationRecord[]>(
        `/admin/seller-applications?status=${appStatus}`,
      );
      return res.data;
    },
    initialData: appStatus === "pending" ? initialApplications : undefined,
  });

  const { data: verifications = [], isFetching: isFetchingVers } = useQuery({
    queryKey: ["admin", "seller-verifications", verStatus],
    queryFn: async () => {
      const res = await apiFetch<AdminSellerVerificationRecord[]>(
        `/admin/seller-verifications?status=${verStatus}`,
      );
      return res.data;
    },
    initialData: verStatus === "pending" ? initialVerifications : undefined,
  });

  const applicationMutation = useMutation({
    mutationFn: async ({
      userId,
      decision,
      reason,
    }: {
      userId: string;
      decision: "approved" | "rejected";
      reason?: string;
    }) => {
      const res = await apiFetch<AdminSellerApplicationRecord>(
        `/admin/seller-applications/${userId}`,
        {
          method: "PATCH",
          body: {
            decision,
            ...(reason ? { rejectionReason: reason } : {}),
          },
        },
      );
      return res.data;
    },
    onSuccess: (updated, variables) => {
      toast.success(
        variables.decision === "approved"
          ? `${updated.name} promoted to Seller.`
          : `${updated.name}'s seller application rejected.`,
      );
      setRejectTarget(null);
      setRejectionReason("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "seller-applications"],
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to process seller application.",
      );
    },
  });

  const verificationMutation = useMutation({
    mutationFn: async ({
      userId,
      decision,
      reason,
    }: {
      userId: string;
      decision: "verified" | "rejected";
      reason?: string;
    }) => {
      const res = await apiFetch<AdminSellerVerificationRecord>(
        `/admin/seller-verifications/${userId}`,
        {
          method: "PATCH",
          body: {
            decision,
            ...(reason ? { rejectionReason: reason } : {}),
          },
        },
      );
      return res.data;
    },
    onSuccess: (updated, variables) => {
      toast.success(
        variables.decision === "verified"
          ? `${updated.name} received the Verified Creator badge.`
          : `${updated.name}'s verification request rejected.`,
      );
      setRejectTarget(null);
      setRejectionReason("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "seller-verifications"],
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to process verification request.",
      );
    },
  });

  function handleRejectSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!rejectTarget) return;
    const trimmed = rejectionReason.trim();
    if (trimmed.length < 3) {
      toast.error(
        "Please enter a clear rejection reason (at least 3 characters).",
      );
      return;
    }
    if (rejectTarget.kind === "applications") {
      applicationMutation.mutate({
        userId: rejectTarget.userId,
        decision: "rejected",
        reason: trimmed,
      });
    } else {
      verificationMutation.mutate({
        userId: rejectTarget.userId,
        decision: "rejected",
        reason: trimmed,
      });
    }
  }

  const isSubmitting =
    applicationMutation.isPending || verificationMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              Creator Onboarding
            </p>
            <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
              Seller Applications &amp; Verifications
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Approve Buyer applications to grant Seller access, and review
              Verified Creator badge requests.
            </p>
          </div>

          <DashboardRefreshButton
            queryKeys={[
              ["admin", "seller-applications"],
              ["admin", "seller-verifications"],
            ]}
            isFetching={isFetchingApps || isFetchingVers}
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid w-full grid-cols-2 rounded-lg border border-border bg-surface-subtle p-1 sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveSection("applications")}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                activeSection === "applications"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Store className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Seller Applications</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("verifications")}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                activeSection === "verifications"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Creator Verifications</span>
            </button>
          </div>

          {/* Sub-filter tabs */}
          {activeSection === "applications" ? (
            <div className="flex flex-wrap gap-2">
              {(["pending", "approved", "rejected"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setAppStatus(status)}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                    appStatus === status
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {status}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(["pending", "verified", "rejected"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setVerStatus(status)}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                    verStatus === status
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {activeSection === "applications" ? (
        <SellerApplicationsSection
          applications={applications}
          appStatus={appStatus}
          isFetching={isFetchingApps}
          isSubmitting={isSubmitting}
          onApprove={(userId) =>
            applicationMutation.mutate({ userId, decision: "approved" })
          }
          onReject={(userId, label) => {
            setRejectionReason("");
            setRejectTarget({ kind: "applications", userId, label });
          }}
        />
      ) : (
        <SellerVerificationsSection
          verifications={verifications}
          verStatus={verStatus}
          isFetching={isFetchingVers}
          isSubmitting={isSubmitting}
          onVerify={(userId) =>
            verificationMutation.mutate({ userId, decision: "verified" })
          }
          onReject={(userId, label) => {
            setRejectionReason("");
            setRejectTarget({ kind: "verifications", userId, label });
          }}
        />
      )}

      <SellerRejectionDialog
        target={rejectTarget}
        reason={rejectionReason}
        onReasonChange={setRejectionReason}
        onClose={() => {
          setRejectTarget(null);
          setRejectionReason("");
        }}
        onSubmit={handleRejectSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
