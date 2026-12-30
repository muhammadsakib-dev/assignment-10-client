"use client";

import { cn } from "cn";
import { BadgeCheck, ExternalLink, XCircle } from "lucide-react";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { toSafeExternalHref } from "@/lib/06-validations";
import type { AdminSellerVerificationRecord } from "@/types";
import { formatAdminDate } from "../../components/admin-utils";

interface SellerVerificationsSectionProps {
  verifications: AdminSellerVerificationRecord[];
  verStatus: "pending" | "verified" | "rejected";
  isFetching: boolean;
  isSubmitting: boolean;
  onVerify: (userId: string) => void;
  onReject: (userId: string, label: string) => void;
}

export function SellerVerificationsSection({
  verifications,
  verStatus,
  isFetching,
  isSubmitting,
  onVerify,
  onReject,
}: SellerVerificationsSectionProps) {
  return (
    <section
      aria-label="Creator verifications"
      className={cn("space-y-4", isFetching && "opacity-60")}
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
            Sellers requesting a Verified Creator storefront badge will appear
            here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {verifications.map((seller) => {
            const verification = seller.sellerVerification;
            const storeTitle =
              seller.sellerApplication?.storeName || seller.name;
            const safeDocumentUrl = toSafeExternalHref(
              verification.documentUrl,
            );
            return (
              <article
                key={seller._id}
                className="flex flex-col justify-between rounded-lg border border-border bg-card p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-heading text-base font-semibold text-foreground">
                        {storeTitle}
                      </h3>
                      <p className="break-words text-xs text-muted-foreground">
                        Creator: {seller.name} ({seller.email})
                      </p>
                    </div>
                    <StatusBadge
                      status={verification.status}
                      className="shrink-0"
                    />
                  </div>

                  {verification.notes ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {verification.notes}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>
                      Submitted: {formatAdminDate(verification.submittedAt)}
                    </span>
                    {safeDocumentUrl ? (
                      <a
                        href={safeDocumentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      >
                        Verification Link
                        <ExternalLink className="size-3" aria-hidden="true" />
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
                      onClick={() => onVerify(seller._id)}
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
                      onClick={() => onReject(seller._id, storeTitle)}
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
