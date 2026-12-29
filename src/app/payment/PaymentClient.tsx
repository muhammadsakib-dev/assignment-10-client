"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Lock,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiClientError, apiFetch } from "@/lib/api";
import { getDashboardPathForRole } from "@/lib/validations";
import { calculateOrderTotals, toCartItem, useCartStore } from "@/stores";
import {
  getProductSellerRef,
  type MarketplaceProduct,
  type PaymentGateway,
  type PaymentGatewaysResponse,
  type UserRole,
} from "@/types";
import {
  PaymentMethodPanel,
  PaymentOrderSummaryCard,
  PaymentStepHeader,
} from "./components";

interface PaymentClientProps {
  userRole: UserRole;
  userEmail: string;
  userId: string;
  initialGateways: PaymentGatewaysResponse | null;
  directProduct: MarketplaceProduct | null;
  directProductMissing: boolean;
}

interface BuyerOrderOwnershipRecord {
  _id: string;
  paymentStatus: string;
  items: Array<{ productId: string }>;
}

const ALLOWED_PAYMENT_HOSTS = new Set([
  "checkout.stripe.com",
  "billing.stripe.com",
  "sandbox.sslcommerz.com",
  "securepay.sslcommerz.com",
]);

function isSafeRedirectUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      ALLOWED_PAYMENT_HOSTS.has(host) || host.endsWith(".sslcommerz.com")
    );
  } catch {
    return false;
  }
}

export function PaymentClient({
  userRole,
  userEmail,
  userId,
  initialGateways,
  directProduct,
  directProductMissing,
}: PaymentClientProps) {
  const [mounted, setMounted] = useState(false);
  const [gateway, setGateway] = useState<PaymentGateway>(() => {
    if (
      initialGateways &&
      !initialGateways.stripe.enabled &&
      initialGateways.sslcommerz.enabled
    ) {
      return "sslcommerz";
    }
    return "stripe";
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorStatus, setSubmitErrorStatus] = useState<number | null>(
    null,
  );
  const autoSelectedRef = useRef(false);

  const cartItems = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isBuyer = userRole === "buyer";
  const isCartMode = !directProduct;

  const gatewaysQuery = useQuery({
    queryKey: ["payments", "gateways"],
    queryFn: async () => {
      const res = await apiFetch<PaymentGatewaysResponse>("/payments/gateways");
      return res.data;
    },
    initialData: initialGateways ?? undefined,
    staleTime: 60_000,
    retry: 1,
  });

  const ownershipQuery = useQuery({
    queryKey: ["buyer", "orders", "ownership"],
    queryFn: async () => {
      const res = await apiFetch<BuyerOrderOwnershipRecord[]>(
        "/buyer/orders?limit=50",
      );
      return res.data;
    },
    enabled: isBuyer,
    staleTime: 30_000,
  });

  const gateways = gatewaysQuery.data;

  useEffect(() => {
    if (!gateways || autoSelectedRef.current) return;
    autoSelectedRef.current = true;
    if (!gateways[gateway].enabled) {
      if (gateways.sslcommerz.enabled) {
        setGateway("sslcommerz");
      } else if (gateways.stripe.enabled) {
        setGateway("stripe");
      }
    }
  }, [gateways, gateway]);

  const ownedProductIds = useMemo(() => {
    const owned = new Set<string>();
    for (const order of ownershipQuery.data ?? []) {
      if (order.paymentStatus !== "paid") continue;
      for (const item of order.items ?? []) {
        owned.add(String(item.productId));
      }
    }
    return owned;
  }, [ownershipQuery.data]);

  const directOwnedOrderId = useMemo(() => {
    if (!directProduct) return null;
    return (
      ownershipQuery.data?.find(
        (order) =>
          order.paymentStatus === "paid" &&
          order.items?.some(
            (item) => String(item.productId) === directProduct._id,
          ),
      )?._id ?? null
    );
  }, [directProduct, ownershipQuery.data]);

  const checkoutItems = useMemo(() => {
    if (directProduct) {
      return [toCartItem(directProduct)];
    }
    return mounted ? cartItems : [];
  }, [directProduct, mounted, cartItems]);

  const totals = calculateOrderTotals(checkoutItems);
  const usdToBdtRate = gateways?.sslcommerz.usdToBdtRate ?? 120;
  const estimatedBdt = Math.round(totals.totalAmount * usdToBdtRate * 100) / 100;

  if (!isBuyer) {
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

  if (directProductMissing) {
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

  if (directProduct) {
    const sellerRef = getProductSellerRef(directProduct);
    if (sellerRef?._id && sellerRef._id === userId) {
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
            <span className="font-medium text-foreground">
              {directProduct.name}
            </span>
            . Creators cannot complete orders for their own assets.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/products/${directProduct._id}`}
              className={buttonVariants({
                variant: "outline",
                className: "h-9",
              })}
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

    if (directOwnedOrderId) {
      return (
        <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full border border-border bg-success-subtle text-success">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
            You already own this product
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">
              {directProduct.name}
            </span>{" "}
            is already in your purchased library with lifetime download access.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={`/api/v1/buyer/orders/${directOwnedOrderId}/download/${directProduct._id}`}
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
              className={buttonVariants({
                variant: "outline",
                className: "h-9",
              })}
            >
              Open My Purchases
            </Link>
          </div>
        </main>
      );
    }
  }

  if (isCartMode && !mounted) {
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

  if (isCartMode && mounted && checkoutItems.length === 0) {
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

  const backHref = directProduct
    ? `/products/${directProduct._id}`
    : "/checkout";
  const backLabel = directProduct
    ? "Back to Product"
    : "Back to Order Review";

  const hasOwnedItemInCart =
    isCartMode && checkoutItems.some((item) => ownedProductIds.has(item.productId));
  const selectedGatewayEnabled = Boolean(gateways?.[gateway].enabled);
  const meetsSslMinimum = gateway !== "sslcommerz" || estimatedBdt >= 10;
  const canSubmit =
    checkoutItems.length > 0 &&
    selectedGatewayEnabled &&
    meetsSslMinimum &&
    !hasOwnedItemInCart;

  const handleConfirmPayment = async () => {
    if (isSubmitting || checkoutItems.length === 0) return;

    setSubmitError(null);
    setSubmitErrorStatus(null);

    if (!gateways?.[gateway].enabled) {
      const msg =
        "The selected payment gateway is currently unavailable. Please choose another method.";
      setSubmitError(msg);
      toast.error(msg);
      return;
    }

    if (gateway === "sslcommerz" && estimatedBdt < 10) {
      const msg =
        "Minimum payable amount for SSLCommerz is 10 BDT. Please use Stripe (USD) instead.";
      setSubmitError(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiFetch<{ checkoutUrl: string | null }>(
        "/orders/checkout",
        {
          method: "POST",
          body: {
            gateway,
            items: checkoutItems.map((item) => ({ productId: item.productId })),
          },
        },
      );

      const checkoutUrl = response.data.checkoutUrl?.trim() ?? "";
      if (checkoutUrl && isSafeRedirectUrl(checkoutUrl)) {
        // Intentionally keep isSubmitting true while browser navigates away
        window.location.assign(checkoutUrl);
        return;
      }

      const fallbackMessage =
        "Payment gateway did not return a valid checkout link. Please try again.";
      setSubmitError(fallbackMessage);
      toast.error(fallbackMessage);
      setIsSubmitting(false);
    } catch (error) {
      const status = error instanceof ApiClientError ? error.statusCode : null;
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to initiate payment right now. Please try again.";
      setSubmitError(message);
      setSubmitErrorStatus(status);
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <PaymentStepHeader
        userEmail={userEmail}
        backHref={backHref}
        backLabel={backLabel}
      />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PaymentMethodPanel
            value={gateway}
            onChange={(nextGateway) => {
              setGateway(nextGateway);
              setSubmitError(null);
              setSubmitErrorStatus(null);
            }}
            gateways={gateways}
            isLoadingGateways={gatewaysQuery.isLoading}
            isGatewaysError={gatewaysQuery.isError}
            onRetryGateways={() => void gatewaysQuery.refetch()}
            totalUsd={totals.totalAmount}
            disabled={isSubmitting}
          />
        </div>

        <div className="lg:col-span-5">
          <PaymentOrderSummaryCard
            items={checkoutItems}
            totals={totals}
            gateway={gateway}
            usdToBdtRate={usdToBdtRate}
            ownedProductIds={ownedProductIds}
            hasOwnedItemInCart={hasOwnedItemInCart}
            isCartMode={isCartMode}
            backHref={backHref}
            backLabel={backLabel}
            canSubmit={canSubmit}
            isSubmitting={isSubmitting}
            submitError={submitError}
            submitErrorStatus={submitErrorStatus}
            onRemoveItem={removeItem}
            onConfirmPayment={() => void handleConfirmPayment()}
          />
        </div>
      </div>
    </main>
  );
}
