"use client";

import { ArrowRight, CheckCircle2, Clock, Globe } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { toSafeExternalHref } from "@/lib/06-validations";
import type { SellerApplicationInfo, UserProfile } from "@/types";

interface SellerApplicationStatusCardProps {
  profile: UserProfile;
  application?: SellerApplicationInfo;
}

export function SellerApplicationStatusCard({
  profile,
  application,
}: SellerApplicationStatusCardProps) {
  if (profile.role === "seller") {
    const safePortfolioUrl = toSafeExternalHref(application?.portfolioUrl);

  return (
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
                {application?.storeName || profile.name}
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
    );
  }

  if (profile.role === "admin") {
    const safePortfolioUrl = toSafeExternalHref(application?.portfolioUrl);

  return (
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
    );
  }

  const safePortfolioUrl = toSafeExternalHref(application?.portfolioUrl);

  return (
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
        administrator is reviewing your store application. Once approved, your
        account role upgrades to Seller automatically.
      </p>

      <dl className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-surface-subtle/50 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Store Name
          </dt>
          <dd className="mt-1 font-medium text-foreground">
            {application?.storeName}
          </dd>
        </div>
        {safePortfolioUrl && (
          <div className="min-w-0">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Portfolio
            </dt>
            <dd className="mt-1 min-w-0">
              <a
                href={safePortfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1 text-primary hover:underline"
              >
                <Globe className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{safePortfolioUrl}</span>
              </a>
            </dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Store Description
          </dt>
          <dd className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {application?.storeDescription}
          </dd>
        </div>
      </dl>
    </div>
  );
}
