"use client";

import { cn } from "cn";
import {
  AlertTriangle,
  Check,
  CreditCard,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, type PaymentGatewaysResponse } from "@/types";

interface PaymentMethodPanelProps {
  gateways: PaymentGatewaysResponse | undefined;
  isLoadingGateways: boolean;
  isGatewaysError: boolean;
  onRetryGateways: () => void;
  totalUsd: number;
}

function getBadgeLabel(
  enabled: boolean,
  mode: "test" | "live" | "unconfigured",
): string {
  if (!enabled) return "Unavailable";
  if (mode === "test") return "Test Mode";
  return "Live";
}

const STRIPE_CARD_BRANDS = ["Visa", "Mastercard", "Amex"] as const;

export function PaymentMethodPanel({
  gateways,
  isLoadingGateways,
  isGatewaysError,
  onRetryGateways,
  totalUsd,
}: PaymentMethodPanelProps) {
  if (!gateways && isLoadingGateways) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-40" />
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-start gap-4">
            <Skeleton className="size-10 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-72 max-w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded" />
                <Skeleton className="h-5 w-16 rounded" />
              </div>
            </div>
            <Skeleton className="size-5 shrink-0 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!gateways && isGatewaysError) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive-subtle p-6 text-center"
      >
        <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-card text-destructive">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </div>
        <h2 className="mt-3 font-heading text-base font-semibold text-foreground">
          Unable to check payment status
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          We could not retrieve live Stripe availability from the server. Please
          try again.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetryGateways}
          className="mt-4 h-9 gap-1.5"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Retry Status Check
        </Button>
      </div>
    );
  }

  const stripeEnabled = gateways ? gateways.stripe.enabled : false;
  const stripeMode = gateways?.stripe.mode ?? "unconfigured";
  const badge = getBadgeLabel(stripeEnabled, stripeMode);

  return (
    <section aria-labelledby="payment-method-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="payment-method-heading"
          className="font-heading text-base font-semibold text-foreground"
        >
          Payment Method
        </h2>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
          Encrypted Checkout
        </span>
      </div>

      {!stripeEnabled && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning-subtle p-4 text-sm text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium">Stripe payments are unavailable</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Stripe is currently unconfigured on the server. Please check back
              later or contact support.
            </p>
          </div>
        </div>
      )}

      <div
        className={cn(
          "flex w-full items-start gap-4 rounded-xl border p-5 text-left",
          stripeEnabled
            ? "border-primary bg-primary/5 ring-1 ring-primary/25"
            : "border-border bg-card opacity-60",
        )}
      >
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg border",
            stripeEnabled
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-border bg-surface-subtle text-muted-foreground",
          )}
        >
          <CreditCard className="size-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-base font-semibold text-foreground">
              Stripe
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide",
                stripeEnabled
                  ? "bg-success-subtle text-success"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {badge}
            </span>
          </div>

          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
            International Cards · USD
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Pay directly in US Dollars using Visa, Mastercard, or American
            Express on Stripe&apos;s encrypted checkout.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {STRIPE_CARD_BRANDS.map((brand) => (
              <span
                key={brand}
                className="rounded border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] font-medium text-foreground/80"
              >
                {brand}
              </span>
            ))}
          </div>

          <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-2 border-t border-border/70 pt-3 tabular-nums">
            <span className="text-xs text-muted-foreground">
              Estimated charge
            </span>
            <span className="font-heading text-sm font-semibold text-foreground">
              {formatPrice(totalUsd)} USD
            </span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className={cn(
            "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border",
            stripeEnabled
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card",
          )}
        >
          {stripeEnabled && <Check className="size-3" />}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface-subtle/50 p-4 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">
          How server-verified payment works
        </p>
        <p className="mt-1 leading-relaxed">
          Final prices are always calculated on our Express API directly from
          MongoDB before redirecting you to Stripe. Downloads unlock
          automatically after verification.
        </p>
      </div>
    </section>
  );
}
