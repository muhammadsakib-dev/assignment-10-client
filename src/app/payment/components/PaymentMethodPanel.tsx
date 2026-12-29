"use client";

import { cn } from "cn";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  CreditCard,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import {
  formatCurrency,
  formatPrice,
  type PaymentGateway,
  type PaymentGatewaysResponse,
} from "@/types";

interface PaymentMethodPanelProps {
  value: PaymentGateway;
  onChange: (gateway: PaymentGateway) => void;
  gateways: PaymentGatewaysResponse | undefined;
  isLoadingGateways: boolean;
  isGatewaysError: boolean;
  onRetryGateways: () => void;
  totalUsd: number;
  disabled?: boolean;
}

function getBadgeLabel(
  enabled: boolean,
  mode: "test" | "sandbox" | "live" | "unconfigured",
): string {
  if (!enabled) return "Unavailable";
  if (mode === "sandbox") return "Sandbox";
  if (mode === "test") return "Test Mode";
  return "Live";
}

export function PaymentMethodPanel({
  value,
  onChange,
  gateways,
  isLoadingGateways,
  isGatewaysError,
  onRetryGateways,
  totalUsd,
  disabled = false,
}: PaymentMethodPanelProps) {
  const radioButtonRefs = useRef<
    Partial<Record<PaymentGateway, HTMLButtonElement | null>>
  >({});
  const usdToBdtRate = gateways?.sslcommerz.usdToBdtRate ?? 120;
  const estimatedBdt = Math.round(totalUsd * usdToBdtRate * 100) / 100;

  if (!gateways && isLoadingGateways) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-40" />
        {["stripe-skeleton", "sslcommerz-skeleton"].map((key) => (
          <div
            key={key}
            className="rounded-xl border border-border bg-card p-5"
          >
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
        ))}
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
          Unable to check payment gateways
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          We could not retrieve live gateway availability from the server.
          Please try again.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetryGateways}
          className="mt-4 h-9 gap-1.5"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Retry Gateway Check
        </Button>
      </div>
    );
  }

  const stripeEnabled = gateways ? gateways.stripe.enabled : false;
  const sslcommerzEnabled = gateways ? gateways.sslcommerz.enabled : false;
  const bothUnavailable = Boolean(
    gateways && !stripeEnabled && !sslcommerzEnabled,
  );
  const belowSslMin =
    totalUsd > 0 &&
    value === "sslcommerz" &&
    sslcommerzEnabled &&
    estimatedBdt < 10;

  const options: Array<{
    id: PaymentGateway;
    title: string;
    subtitle: string;
    description: string;
    icon: typeof CreditCard;
    enabled: boolean;
    mode: "test" | "sandbox" | "live" | "unconfigured";
    chips: string[];
    chargeLabel: string;
    chargeDetail?: string;
  }> = [
    {
      id: "stripe",
      title: "Stripe",
      subtitle: "International Cards · USD",
      description:
        "Pay directly in US Dollars using Visa, Mastercard, or American Express on Stripe's encrypted checkout.",
      icon: CreditCard,
      enabled: stripeEnabled,
      mode: gateways?.stripe.mode ?? "unconfigured",
      chips: ["Visa", "Mastercard", "Amex"],
      chargeLabel: formatPrice(totalUsd),
    },
    {
      id: "sslcommerz",
      title: "SSLCommerz (BD)",
      subtitle: "Bangladesh Local Payments · BDT",
      description:
        "Pay securely in Bangladeshi Taka via mobile banking, internet banking, or local debit/credit cards.",
      icon: Smartphone,
      enabled: sslcommerzEnabled,
      mode: gateways?.sslcommerz.mode ?? "unconfigured",
      chips: ["bKash", "Nagad", "Rocket", "Upay", "BD Cards"],
      chargeLabel: `${formatCurrency(estimatedBdt, "BDT")} BDT`,
      chargeDetail: `${formatPrice(totalUsd)} × ${usdToBdtRate} = ${formatCurrency(estimatedBdt, "BDT")} BDT`,
    },
  ];

  return (
    <section aria-labelledby="payment-method-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="payment-method-heading"
          className="font-heading text-base font-semibold text-foreground"
        >
          Available Gateways
        </h2>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
          Encrypted Checkout
        </span>
      </div>

      {bothUnavailable && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning-subtle p-4 text-sm text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium">No payment gateways are active</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Both Stripe and SSLCommerz are currently unconfigured on the
              server. Please check back later or contact support.
            </p>
          </div>
        </div>
      )}

      <fieldset role="radiogroup" className="space-y-3">
        <legend className="sr-only">Payment method</legend>
        {options.map((opt) => {
          const Icon = opt.icon;
          const selected = value === opt.id && opt.enabled;
          const badge = getBadgeLabel(opt.enabled, opt.mode);
          const isOptionDisabled = disabled || !opt.enabled;
          const enabledOptions = options.filter((item) => item.enabled);
          const isFocusable =
            selected ||
            (!options.some((item) => value === item.id && item.enabled) &&
              enabledOptions[0]?.id === opt.id);

          return (
            <motion.button
              key={opt.id}
              ref={(el) => {
                radioButtonRefs.current[opt.id] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={isOptionDisabled ? -1 : isFocusable ? 0 : -1}
              disabled={isOptionDisabled}
              whileHover={isOptionDisabled ? undefined : { y: -1 }}
              whileTap={isOptionDisabled ? undefined : { scale: 0.995 }}
              transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              onClick={() => onChange(opt.id)}
              onKeyDown={(event) => {
                if (
                  event.key === "ArrowDown" ||
                  event.key === "ArrowRight" ||
                  event.key === "ArrowUp" ||
                  event.key === "ArrowLeft"
                ) {
                  event.preventDefault();
                  if (enabledOptions.length <= 1) return;
                  const idx = enabledOptions.findIndex(
                    (item) => item.id === opt.id,
                  );
                  const step =
                    event.key === "ArrowDown" || event.key === "ArrowRight"
                      ? 1
                      : -1;
                  const next =
                    enabledOptions[
                      (idx + step + enabledOptions.length) %
                        enabledOptions.length
                    ];
                  if (next) {
                    onChange(next.id);
                    radioButtonRefs.current[next.id]?.focus();
                  }
                }
              }}
              className={cn(
                "flex w-full items-start gap-4 rounded-xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
                selected
                  ? "border-primary bg-primary/5 ring-1 ring-primary/25"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/30",
              )}
            >
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-lg border",
                  selected
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border bg-surface-subtle text-muted-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-base font-semibold text-foreground">
                    {opt.title}
                  </span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide",
                      opt.enabled
                        ? "bg-success-subtle text-success"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {badge}
                  </span>
                </div>

                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                  {opt.subtitle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {opt.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {opt.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] font-medium text-foreground/80"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-2 border-t border-border/70 pt-3 tabular-nums">
                  <span className="text-xs text-muted-foreground">
                    Estimated charge
                  </span>
                  <span className="font-heading text-sm font-semibold text-foreground">
                    {opt.chargeLabel}
                  </span>
                </div>

                {opt.chargeDetail && (
                  <p className="mt-1 text-right font-mono text-[11px] text-primary tabular-nums">
                    {opt.chargeDetail}
                  </p>
                )}
              </div>

              <div
                aria-hidden="true"
                className={cn(
                  "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card",
                )}
              >
                {selected && <Check className="size-3" />}
              </div>
            </motion.button>
          );
        })}
      </fieldset>

      {belowSslMin && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-warning/40 bg-warning-subtle px-4 py-3 text-xs text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <span>
            Minimum payable amount for SSLCommerz is <strong>10.00 BDT</strong>.
            Please choose Stripe (USD) or add another item to your order.
          </span>
        </div>
      )}

      <div className="rounded-lg border border-border bg-surface-subtle/50 p-4 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">
          How server-verified payment works
        </p>
        <p className="mt-1 leading-relaxed">
          Final prices are always calculated on our Express API directly from
          MongoDB before redirecting you to your chosen gateway. Downloads
          unlock automatically after verification.
        </p>
      </div>
    </section>
  );
}
