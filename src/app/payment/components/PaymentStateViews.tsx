"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Lock,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardPathForRole } from "@/lib/06-validations";
import type { UserRole } from "@/types";

export function PaymentRoleNoticeView({
  userRole,
  userEmail,
}: {
  userRole: UserRole;
  userEmail: string;
}) {
  const dashboardHref = getDashboardPathForRole(userRole);
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-warning-subtle text-warning">
        <Lock className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        Buyer account required
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Your current account ({userEmail}) has the{" "}
        <span className="font-mono font-medium uppercase text-foreground">
          {userRole}
        </span>{" "}
        role. Only Buyer accounts can complete digital asset purchases.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={dashboardHref}
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          Go to My Dashboard
        </Link>
        <Link
          href="/explore"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          Browse Catalog
        </Link>
      </div>
    </main>
  );
}

export function PaymentProductMissingView() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-destructive-subtle text-destructive">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        Product unavailable for payment
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        The product you selected could not be found or is no longer available
        for purchase.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/explore"
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          Explore Catalog
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
        <Link
          href="/checkout"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          View Cart Checkout
        </Link>
      </div>
    </main>
  );
}

export function PaymentSelfPurchaseView({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-warning-subtle text-warning">
        <Lock className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        Cannot purchase your own product
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        You are listed as the creator of{" "}
        <span className="font-medium text-foreground">{productName}</span>.
        Creators cannot complete orders for their own assets.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/products/${productId}`}
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          Back to Product
        </Link>
        <Link
          href="/explore"
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          Explore Marketplace
        </Link>
      </div>
    </main>
  );
}

export function PaymentAlreadyOwnedView({
  orderId,
  productId,
  productName,
}: {
  orderId: string;
  productId: string;
  productName: string;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-success-subtle text-success">
        <CheckCircle2 className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        You already own this product
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">{productName}</span> is
        already in your purchased library with lifetime download access.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a
          href={`/api/v1/buyer/orders/${orderId}/download/${productId}`}
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          <Download className="size-4" aria-hidden="true" />
          Download Asset
        </a>
        <Link
          href="/dashboard/buyer/purchases"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          Open My Purchases
        </Link>
      </div>
    </main>
  );
}

export function PaymentCartSkeletonView() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Skeleton className="h-7 w-60" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    </main>
  );
}

export function PaymentEmptyCartView() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-subtle text-muted-foreground">
        <ShoppingBag className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        Your cart is empty
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Add digital assets to your cart before choosing a payment method.
      </p>
      <Link
        href="/explore"
        className={buttonVariants({
          variant: "default",
          className:
            "mt-6 h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
        })}
      >
        Explore Digital Products
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </main>
  );
}
