"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  Store,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import type {
  AdminSellerApplicationRecord,
  AdminSellerVerificationRecord,
} from "@/types";
import { formatAdminDate } from "../admin-utils";

interface AdminSellersClientProps {
  initialApplications: AdminSellerApplicationRecord[];
  initialVerifications: AdminSellerVerificationRecord[];
}

type ActiveSection = "applications" | "verifications";
type AppStatusFilter = "pending" | "approved" | "rejected";
type VerStatusFilter = "pending" | "verified" | "rejected";

interface RejectTarget {
  kind: ActiveSection;
  userId: string;
  label: string;
}

export function AdminSellersClient({
  initialApplications,
  initialVerifications,
}: AdminSellersClientProps) {
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] =
    useState<ActiveSection>("applications");
  const [appStatus, setAppStatus] = useState<AppStatusFilter>("pending");
  const [verStatus, setVerStatus] = useState<VerStatusFilter>("pending");
  const [rejectTarget, setRejectTarget] = useState<RejectTarget | null>(null);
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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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

          <div className="inline-flex rounded-lg border border-border bg-surface-subtle p-1">
            <button
              type="button"
              onClick={() => setActiveSection("applications")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                activeSection === "applications"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Store className="size-3.5" aria-hidden="true" />
              Seller Applications
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("verifications")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                activeSection === "verifications"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              Creator Verifications
            </button>
          </div>
        </div>

        {/* Sub-filter tabs */}
        {activeSection === "applications" ? (
          <div className="mt-5 flex flex-wrap gap-2">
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
          <div className="mt-5 flex flex-wrap gap-2">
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
      </section>

      {/* Section Body */}
      {activeSection === "applications" ? (
        <section
          aria-label="Seller applications"
          className={cn("space-y-4", isFetchingApps && "opacity-60")}
        >
          {applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-14 text-center">
              <Store
                className="size-8 text-muted-foreground/60"
                aria-hidden="true"
              />
              <p className="mt-3 font-heading text-base font-semibold text-foreground">
                No {appStatus} seller applications
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                New Buyer requests to open a creator studio will appear under
                Pending.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {applications.map((applicant) => {
                const app = applicant.sellerApplication;
                return (
                  <article
                    key={applicant._id}
                    className="flex flex-col justify-between rounded-lg border border-border bg-card p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-heading text-base font-semibold text-foreground">
                            {app.storeName || applicant.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Applicant: {applicant.name} ({applicant.email})
                          </p>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>

                      {app.storeDescription ? (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {app.storeDescription}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>Applied: {formatAdminDate(app.appliedAt)}</span>
                        {app.portfolioUrl ? (
                          <a
                            href={app.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                          >
                            Portfolio
                            <ExternalLink
                              className="size-3"
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}
                      </div>

                      {app.rejectionReason ? (
                        <p className="rounded-md bg-destructive-subtle px-3 py-2 text-xs text-destructive">
                          Rejection reason: {app.rejectionReason}
                        </p>
                      ) : null}
                    </div>

                    {app.status === "pending" ? (
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                        <Button
                          type="button"
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() =>
                            applicationMutation.mutate({
                              userId: applicant._id,
                              decision: "approved",
                            })
                          }
                          className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
                        >
                          <CheckCircle2
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          Approve &amp; Promote
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() => {
                            setRejectionReason("");
                            setRejectTarget({
                              kind: "applications",
                              userId: applicant._id,
                              label: app.storeName || applicant.name,
                            });
                          }}
                          className="h-8 gap-1.5 border-destructive/30 text-destructive hover:bg-destructive-subtle"
                        >
                          <XCircle className="size-3.5" aria-hidden="true" />
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section
          aria-label="Creator verifications"
          className={cn("space-y-4", isFetchingVers && "opacity-60")}
        >
          {verifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-14 text-center">
              <BadgeCheck
                className="size-8 text-muted-foreground/60"
                aria-hidden="true"
              />
              <p className="mt-3 font-heading text-base font-semibold text-foreground">
                No {verStatus} creator verifications
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Sellers requesting a Verified Creator storefront badge will
                appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {verifications.map((seller) => {
                const verification = seller.sellerVerification;
                const storeTitle =
                  seller.sellerApplication?.storeName || seller.name;
                return (
                  <article
                    key={seller._id}
                    className="flex flex-col justify-between rounded-lg border border-border bg-card p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-heading text-base font-semibold text-foreground">
                            {storeTitle}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Creator: {seller.name} ({seller.email})
                          </p>
                        </div>
                        <StatusBadge status={verification.status} />
                      </div>

                      {verification.note ? (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {verification.note}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>
                          Submitted: {formatAdminDate(verification.submittedAt)}
                        </span>
                        {verification.portfolioUrl ? (
                          <a
                            href={verification.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                          >
                            Verification Link
                            <ExternalLink
                              className="size-3"
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}
                      </div>

                      {verification.rejectionReason ? (
                        <p className="rounded-md bg-destructive-subtle px-3 py-2 text-xs text-destructive">
                          Rejection reason: {verification.rejectionReason}
                        </p>
                      ) : null}
                    </div>

                    {verification.status === "pending" ? (
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                        <Button
                          type="button"
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() =>
                            verificationMutation.mutate({
                              userId: seller._id,
                              decision: "verified",
                            })
                          }
                          className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
                        >
                          <BadgeCheck className="size-3.5" aria-hidden="true" />
                          Verify Creator
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() => {
                            setRejectionReason("");
                            setRejectTarget({
                              kind: "verifications",
                              userId: seller._id,
                              label: storeTitle,
                            });
                          }}
                          className="h-8 gap-1.5 border-destructive/30 text-destructive hover:bg-destructive-subtle"
                        >
                          <XCircle className="size-3.5" aria-hidden="true" />
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Rejection Reason Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectionReason("");
          }
        }}
      >
        <DialogContent>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                Reject{" "}
                {rejectTarget?.kind === "applications"
                  ? "Seller Application"
                  : "Verification Request"}
              </DialogTitle>
              <DialogDescription>
                Provide a required explanation for{" "}
                <span className="font-medium text-foreground">
                  {rejectTarget?.label}
                </span>
                . The creator will see this reason.
              </DialogDescription>
            </DialogHeader>

            <div>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain what needs to be improved before re-applying..."
                rows={4}
                required
                minLength={3}
                maxLength={500}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectionReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Confirm Rejection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
