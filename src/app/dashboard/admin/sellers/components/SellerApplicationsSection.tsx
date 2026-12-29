"use client";

import { cn } from "cn";
import { CheckCircle2, ExternalLink, Store, XCircle } from "lucide-react";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { toSafeExternalHref } from "@/lib/06-validations";
import type { AdminSellerApplicationRecord } from "@/types";
import { formatAdminDate } from "../../components/admin-utils";

interface SellerApplicationsSectionProps {
  applications: AdminSellerApplicationRecord[];
  appStatus: "pending" | "approved" | "rejected";
  isFetching: boolean;
  isSubmitting: boolean;
  onApprove: (userId: string) => void;
  onReject: (userId: string, label: string) => void;
}

export function SellerApplicationsSection({
  applications,
  appStatus,
  isFetching,
  isSubmitting,
  onApprove,
  onReject,
}: SellerApplicationsSectionProps) {
  return (
    <section
      aria-label="Seller applications"
      className={cn("space-y-4", isFetching && "opacity-60")}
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
            const label = app.storeName || applicant.name;
            const safePortfolioUrl = toSafeExternalHref(app.portfolioUrl);
            return (
              <article
                key={applicant._id}
                className="flex flex-col justify-between rounded-lg border border-border bg-card p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-heading text-base font-semibold text-foreground">
                        {label}
                      </h3>
                      <p className="break-words text-xs text-muted-foreground">
                        Applicant: {applicant.name} ({applicant.email})
                      </p>
                    </div>
                    <StatusBadge status={app.status} className="shrink-0" />
                  </div>

                  {app.storeDescription ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {app.storeDescription}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>Applied: {formatAdminDate(app.submittedAt)}</span>
                    {safePortfolioUrl ? (
                      <a
                        href={safePortfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      >
                        Portfolio
                        <ExternalLink className="size-3" aria-hidden="true" />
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
                      onClick={() => onApprove(applicant._id)}
                      className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
                    >
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      Approve &amp; Promote
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => onReject(applicant._id, label)}
                      className="h-8 gap-1.5 border-destructive/30 text-destructive hover:bg-destructive-subtle hover:text-destructive dark:border-destructive/40 dark:hover:bg-destructive-subtle"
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
  );
}
