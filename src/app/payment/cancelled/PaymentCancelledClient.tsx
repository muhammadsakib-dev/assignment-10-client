"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Ban, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/03-api/api";

interface PaymentCancelledClientProps {
  orderNumber: string;
  gateway?: string;
  canSyncCancel: boolean;
}

interface CancelOrderResponse {
  orderNumber: string;
  status: "cancelled" | "paid" | "failed" | "pending";
  alreadyPaid: boolean;
}

const ORDER_NUMBER_REGEX = /^PM-\d{8}-[A-F0-9]{6}$/;

function getGatewayLabel(gateway?: string): string {
  if (gateway === "sslcommerz") return "SSLCommerz";
  if (gateway === "stripe") return "Stripe";
  return "the payment gateway";
}

export function PaymentCancelledClient({
  orderNumber,
  gateway,
  canSyncCancel,
}: PaymentCancelledClientProps) {
  const queryClient = useQueryClient();
  const syncedOrderRef = useRef<string | null>(null);

  const gatewayLabel = getGatewayLabel(gateway);
  const validOrderNumber = ORDER_NUMBER_REGEX.test(orderNumber)
    ? orderNumber
    : "";
  const shouldSync = canSyncCancel && Boolean(validOrderNumber);

  const cancelMutation = useMutation({
    mutationFn: async (targetOrderNumber: string) => {
      const res = await apiFetch<CancelOrderResponse>("/payments/cancel", {
        method: "POST",
        body: { orderNumber: targetOrderNumber },
      });
      return res.data;
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
    },
  });

  useEffect(() => {
    if (!shouldSync || syncedOrderRef.current === orderNumber) {
      return;
    }
    syncedOrderRef.current = orderNumber;
    cancelMutation.mutate(orderNumber);
  }, [shouldSync, orderNumber, cancelMutation]);

  if (cancelMutation.data?.alreadyPaid) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-border bg-success-subtle text-success">
          <CheckCircle2 className="size-5" aria-hidden="true" />
        </div>

        <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
          Order already completed
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Order{" "}
          <span className="font-mono font-medium text-foreground">
            {orderNumber}
          </span>{" "}
          was already paid and confirmed via {gatewayLabel}. Your downloads are
          available in My Purchases.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard/buyer/purchases"
            className={buttonVariants({
              variant: "default",
              className:
                "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Open My Purchases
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

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-warning-subtle text-warning">
        <Ban className="size-5" aria-hidden="true" />
      </div>

      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        Checkout cancelled
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {validOrderNumber
          ? `Checkout for order ${validOrderNumber} on ${gatewayLabel} was cancelled. No payment was captured and your saved cart items remain untouched.`
          : `Your checkout session on ${gatewayLabel} was cancelled. No payment was captured and your saved cart items remain untouched.`}
      </p>

      {shouldSync && cancelMutation.isPending && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          Updating pending order status...
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/payment"
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Try Payment Again
        </Link>
        <Link
          href="/checkout"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          Review Cart
        </Link>
        <Link
          href="/explore"
          className={buttonVariants({ variant: "ghost", className: "h-9" })}
        >
          Return to Marketplace
        </Link>
      </div>
    </main>
  );
}
