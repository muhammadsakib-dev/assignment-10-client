"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Download,
  ImageOff,
  Loader2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { CartItem, OrderSummaryTotals } from "@/stores";
import { formatCurrency, formatPrice, type PaymentGateway } from "@/types";

interface PaymentOrderSummaryCardProps {
  items: CartItem[];
  totals: OrderSummaryTotals;
  gateway: PaymentGateway;
  usdToBdtRate: number;
  ownedProductIds: Set<string>;
  hasOwnedItemInCart?: boolean;
  isCartMode: boolean;
  backHref: string;
  backLabel: string;
  canSubmit: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  submitErrorStatus: number | null;
  onRemoveItem: (productId: string) => void;
  onConfirmPayment: () => void;
}

export function PaymentOrderSummaryCard({
  items,
  totals,
  gateway,
  usdToBdtRate,
  ownedProductIds,
  hasOwnedItemInCart = false,
  isCartMode,
  backHref,
  backLabel,
  canSubmit,
  isSubmitting,
  submitError,
  submitErrorStatus,
  onRemoveItem,
  onConfirmPayment,
}: PaymentOrderSummaryCardProps) {
  const estimatedBdt = Math.round(totals.totalAmount * usdToBdtRate * 100) / 100;

  const payButtonLabel =
    gateway === "sslcommerz"
      ? `Pay ${formatCurrency(estimatedBdt, "BDT")} with SSLCommerz`
      : `Pay ${formatPrice(totals.totalAmount)} with Stripe`;

  const submittingLabel =
    gateway === "sslcommerz"
      ? "Redirecting to SSLCommerz..."
      : "Redirecting to Stripe...";

  return (
    <aside
      aria-label="Order summary"
      className="space-y-5 rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Order Summary
        </h2>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Compact Item List */}
      <ul className="divide-y divide-border/70 rounded-lg border border-border bg-surface-subtle/30">
        {items.map((item) => {
          const hasDiscount =
            typeof item.discountPrice === "number" &&
            item.discountPrice > 0 &&
            item.discountPrice < item.regularPrice;
          const effectivePrice = hasDiscount
            ? (item.discountPrice as number)
            : item.regularPrice;
          const isOwned = ownedProductIds.has(item.productId);

          return (
            <li key={item.productId} className="flex items-start gap-3 p-3">
              <Link
                href={`/products/${item.productId}`}
                className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded border border-border bg-muted"
              >
                {item.thumbnail ? (
                  <Image
                    src={item.thumbnail}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ImageOff className="size-3.5" aria-hidden="true" />
                  </div>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="line-clamp-1 font-heading text-xs font-semibold text-foreground transition-colors hover:text-primary sm:text-sm"
                >
                  {item.name}
                </Link>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {item.sellerName} ·{" "}
                  <span className="font-mono uppercase">{item.fileType}</span>
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-2 tabular-nums">
                  <span className="text-xs font-semibold text-foreground">
                    {formatPrice(effectivePrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-[11px] text-muted-foreground line-through">
                      {formatPrice(item.regularPrice)}
                    </span>
                  )}
                  {isOwned && (
                    <span className="rounded bg-warning-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-warning-foreground">
                      Already Purchased
                    </span>
                  )}
                </div>
              </div>

              {isCartMode && isOwned && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={isSubmitting}
                  aria-label={`Remove already purchased ${item.name} from cart`}
                  onClick={() => onRemoveItem(item.productId)}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      {/* Totals Breakdown */}
      <div className="space-y-3 text-sm tabular-nums">
        <div className="flex items-center justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span>{formatPrice(totals.subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-muted-foreground">
          <span>Creator Discount</span>
          <span className={totals.discountAmount > 0 ? "text-success" : ""}>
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
        {gateway === "sslcommerz" && (
          <div className="flex items-center justify-between rounded-md bg-primary/5 px-3 py-2 text-xs">
            <span className="text-muted-foreground">Estimated BDT Charge</span>
            <span className="font-mono font-semibold text-primary">
              {formatCurrency(estimatedBdt, "BDT")} BDT
            </span>
          </div>
        )}
      </div>

      {/* Owned Item Warning */}
      {hasOwnedItemInCart && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning-subtle p-3.5 text-xs text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-warning-foreground"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            Remove items marked <strong>Already Purchased</strong> from your
            cart above to continue with checkout.
          </p>
        </div>
      )}

      {/* Inline Submit Error */}
      {submitError && (
        <div
          role="alert"
          className="space-y-2 rounded-lg border border-destructive/30 bg-destructive-subtle p-3.5 text-xs text-foreground"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <p className="leading-relaxed">{submitError}</p>
          </div>
          {submitErrorStatus === 409 && (
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex font-medium text-primary underline-offset-4 hover:underline"
            >
              Open My Purchases
            </Link>
          )}
        </div>
      )}

      {/* Primary CTA */}
      <div className="space-y-2.5">
        <Button
          type="button"
          size="lg"
          disabled={!canSubmit || isSubmitting}
          onClick={onConfirmPayment}
          className="h-11 w-full gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {submittingLabel}
            </>
          ) : (
            <>
              <ShieldCheck className="size-4" aria-hidden="true" />
              {payButtonLabel}
            </>
          )}
        </Button>

        <Link
          href={backHref}
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "h-9 w-full gap-1.5",
          })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          {backLabel}
        </Link>
      </div>

      {/* Assurances */}
      <div className="space-y-2.5 rounded-lg border border-border bg-surface-subtle/50 p-4 text-xs text-muted-foreground">
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            {gateway === "sslcommerz"
              ? "Card and mobile banking details stay strictly on SSLCommerz's secure gateway."
              : "Card details are handled exclusively on Stripe's encrypted checkout page."}
          </span>
        </div>
        <div className="flex items-start gap-2.5">
          <Download
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            Verified purchases unlock immediately in My Purchases after payment
            confirmation.
          </span>
        </div>
      </div>
    </aside>
  );
}
