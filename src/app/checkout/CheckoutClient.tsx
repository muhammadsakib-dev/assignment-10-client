"use client";

import { cn } from "cn";
import {
  ArrowRight,
  Download,
  ImageOff,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardPathForRole } from "@/lib/06-validations";
import { calculateOrderTotals, useCartStore } from "@/stores";
import { formatPrice, type UserRole } from "@/types";

interface CheckoutClientProps {
  userRole: UserRole;
  userEmail: string;
}

const CHECKOUT_STEPS = [
  { number: 1, label: "Order Review", status: "active" as const },
  { number: 2, label: "Payment Method", status: "upcoming" as const },
  { number: 3, label: "Confirmation", status: "upcoming" as const },
];

export function CheckoutClient({ userRole, userEmail }: CheckoutClientProps) {
  const [mounted, setMounted] = useState(false);

  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (userRole !== "buyer") {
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

  if (!mounted) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        </div>
      </main>
    );
  }

  const visibleItems = items;
  const totals = calculateOrderTotals(visibleItems);

  if (visibleItems.length === 0) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-14 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-subtle text-muted-foreground">
          <ShoppingBag className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
          Your cart is empty
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Add templates, UI kits, source code packages, or e-books to your cart
          before proceeding to payment selection.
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

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <nav aria-label="Checkout progress" className="mb-5">
        <ol className="flex flex-wrap items-center gap-2 sm:gap-3">
          {CHECKOUT_STEPS.map((step, index) => (
            <li key={step.number} className="flex items-center gap-2 sm:gap-3">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
                  step.status === "active"
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-surface-subtle text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full font-mono text-[10px] font-semibold",
                    step.status === "active"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {step.number}
                </span>
                <span>{step.label}</span>
              </div>

              {index < CHECKOUT_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden h-px w-6 bg-border sm:inline-block"
                />
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="max-w-2xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Secure Checkout
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground">
          Review your order
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Confirm the items below for{" "}
          <span className="font-medium text-foreground">{userEmail}</span>. On
          the next step, you will choose Stripe (USD) or SSLCommerz (BDT) to
          complete payment.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items Column */}
        <section
          aria-label="Cart items"
          className="space-y-4 lg:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Items ({visibleItems.length})
            </h2>
            {visibleItems.length > 0 && (
              <button
                type="button"
                onClick={() => clearCart()}
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
              >
                Clear all
              </button>
            )}
          </div>

          <ul className="space-y-3">
            {visibleItems.map((item) => {
              const hasDiscount =
                typeof item.discountPrice === "number" &&
                item.discountPrice > 0 &&
                item.discountPrice < item.regularPrice;
              const effectivePrice = hasDiscount
                ? (item.discountPrice as number)
                : item.regularPrice;

              return (
                <li
                  key={item.productId}
                  className="flex items-start gap-4 rounded-xl border border-border bg-card p-4"
                >
                  <Link
                    href={`/products/${item.productId}`}
                    className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-md border border-border bg-muted sm:w-28"
                  >
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 96px, 112px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <ImageOff className="size-4" aria-hidden="true" />
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="line-clamp-1 font-heading text-sm font-semibold text-foreground transition-colors hover:text-primary sm:text-base"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      By {item.sellerName} ·{" "}
                      <span className="font-mono uppercase">
                        {item.fileType}
                      </span>{" "}
                      · {item.fileSize}
                    </p>

                    <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                      <span className="text-sm font-semibold text-foreground">
                        {formatPrice(effectivePrice)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatPrice(item.regularPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${item.name} from cart`}
                    onClick={() => removeItem(item.productId)}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Order Summary Column */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-5 rounded-xl border border-border bg-card p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm tabular-nums">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Creator Discount</span>
                <span
                  className={totals.discountAmount > 0 ? "text-success" : ""}
                >
                  {totals.discountAmount > 0
                    ? `-${formatPrice(totals.discountAmount)}`
                    : "$0.00"}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between font-heading text-base font-semibold text-foreground">
                <span>Final Amount</span>
                <span>{formatPrice(totals.totalAmount)}</span>
              </div>
            </div>

            {mounted && visibleItems.length > 0 ? (
              <Link
                href="/payment"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-10 w-full gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover",
                )}
              >
                Proceed to Payment
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <Button
                type="button"
                size="lg"
                disabled
                className="h-10 w-full gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground"
              >
                Proceed to Payment
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            )}

            <div className="space-y-2.5 rounded-lg border border-border bg-surface-subtle/50 p-4 text-xs text-muted-foreground">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Choose between Stripe (USD cards) and SSLCommerz (bKash,
                  Nagad, Rocket &amp; BD cards) on the next step.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Download
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Verified purchases unlock immediately in My Purchases after
                  payment confirmation.
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
