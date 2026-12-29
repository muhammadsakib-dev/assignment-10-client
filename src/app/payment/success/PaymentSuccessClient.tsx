"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import { useCartStore } from "@/stores";
import { type BuyerOrder, formatCurrency, formatPrice } from "@/types";

interface PaymentSuccessClientProps {
  sessionId?: string;
  gateway?: string;
  orderNumber?: string;
}

export function PaymentSuccessClient({
  sessionId,
  gateway,
  orderNumber,
}: PaymentSuccessClientProps) {
  const queryClient = useQueryClient();
  const removeItem = useCartStore((state) => state.removeItem);
  const verifiedKeyRef = useRef<string | null>(null);

  const isSslcommerz = gateway === "sslcommerz" && Boolean(orderNumber);
  const verificationKey = isSslcommerz
    ? `sslcommerz:${orderNumber}`
    : sessionId
      ? `stripe:${sessionId}`
      : null;

  const verifyMutation = useMutation({
    mutationFn: async () => {
      if (isSslcommerz && orderNumber) {
        const res = await apiFetch<BuyerOrder>(
          `/buyer/orders/by-number/${encodeURIComponent(orderNumber)}`,
        );
        if (res.data.paymentStatus !== "paid") {
          throw new ApiClientError(
            400,
            `Payment for order ${orderNumber} is currently ${res.data.paymentStatus}.`,
          );
        }
        return res.data;
      }

      if (!sessionId) {
        throw new ApiClientError(400, "Missing payment session reference.");
      }

      const res = await apiFetch<BuyerOrder>("/payments/verify", {
        method: "POST",
        body: { sessionId },
      });
      return res.data;
    },
    onSuccess: (order) => {
      // Remove only purchased items so single-product Buy Now preserves unrelated cart items
      for (const item of order.items) {
        removeItem(item.productId);
      }
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
    },
  });

  useEffect(() => {
    if (!verificationKey || verifiedKeyRef.current === verificationKey) {
      return;
    }
    verifiedKeyRef.current = verificationKey;
    verifyMutation.mutate();
  }, [verificationKey, verifyMutation]);

  if (!verificationKey) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-border bg-warning-subtle text-warning">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
          Missing payment reference
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No checkout session or order reference was provided. Check your Buyer
          library to confirm completed purchases.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/buyer/purchases"
            className={buttonVariants({
              variant: "default",
              className:
                "h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Go to My Purchases
          </Link>
          <Link
            href="/explore"
            className={buttonVariants({ variant: "outline", className: "h-9" })}
          >
            Explore Catalog
          </Link>
        </div>
      </main>
    );
  }

  if (
    verifyMutation.isPending ||
    (!verifyMutation.data && !verifyMutation.isError)
  ) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-subtle text-primary">
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold tracking-tight text-foreground">
          {isSslcommerz
            ? "Confirming SSLCommerz payment..."
            : "Verifying Stripe payment..."}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Confirming your order amount and unlocking private digital downloads.
        </p>
      </main>
    );
  }

  if (verifyMutation.isError) {
    const errorMessage =
      verifyMutation.error instanceof ApiClientError
        ? verifyMutation.error.message
        : "We could not verify your payment right now.";

    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-border bg-destructive-subtle text-destructive">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
          Verification incomplete
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {errorMessage}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={() => verifyMutation.mutate()}
            className="h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Retry Verification
          </Button>
          <Link
            href="/dashboard/buyer/purchases"
            className={buttonVariants({ variant: "outline", className: "h-9" })}
          >
            View My Purchases
          </Link>
        </div>
      </main>
    );
  }

  const order = verifyMutation.data;
  const paidInBdt =
    order.gatewayCurrency === "BDT" && typeof order.gatewayAmount === "number";

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start gap-3.5 border-b border-border pb-6">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              Payment Verified ·{" "}
              {order.paymentGateway === "sslcommerz" ? "SSLCommerz" : "Stripe"}
            </p>
            <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground">
              Thank you for your purchase
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Order{" "}
              <span className="font-mono font-medium text-foreground">
                {order.orderNumber}
              </span>{" "}
              is complete (
              {paidInBdt
                ? `${formatCurrency(order.gatewayAmount as number, "BDT")} BDT`
                : `${formatPrice(order.totalAmount)} paid`}
              ).
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Your Digital Downloads
          </h2>
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface-subtle/40">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-semibold text-foreground">
                    {item.productName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Value {formatPrice(item.effectivePrice)}
                  </p>
                </div>
                <a
                  href={`/api/v1/buyer/orders/${order._id}/download/${item.productId}`}
                  className={buttonVariants({
                    variant: "default",
                    size: "sm",
                    className:
                      "h-8 gap-1.5 bg-primary text-xs text-primary-foreground hover:bg-primary-hover",
                  })}
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Download
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <Link
            href="/explore"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "h-9",
            })}
          >
            Continue Exploring
          </Link>
          <Link
            href="/dashboard/buyer/purchases"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className:
                "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Open Purchases Library
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  );
}
