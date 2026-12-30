"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import { calculateOrderTotals, toCartItem, useCartStore } from "@/stores";
import {
  getProductSellerRef,
  type MarketplaceProduct,
  type PaymentGatewaysResponse,
  type UserRole,
} from "@/types";
import {
  PaymentAlreadyOwnedView,
  PaymentCartSkeletonView,
  PaymentEmptyCartView,
  PaymentMethodPanel,
  PaymentOrderSummaryCard,
  PaymentProductMissingView,
  PaymentRoleNoticeView,
  PaymentSelfPurchaseView,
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
]);

function isSafeRedirectUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_PAYMENT_HOSTS.has(host);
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorStatus, setSubmitErrorStatus] = useState<number | null>(
    null,
  );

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

  if (!isBuyer) {
    return <PaymentRoleNoticeView userRole={userRole} userEmail={userEmail} />;
  }

  if (directProductMissing) {
    return <PaymentProductMissingView />;
  }

  if (directProduct) {
    const sellerRef = getProductSellerRef(directProduct);
    if (sellerRef?._id && sellerRef._id === userId) {
      return (
        <PaymentSelfPurchaseView
          productId={directProduct._id}
          productName={directProduct.name}
        />
      );
    }

    if (directOwnedOrderId) {
      return (
        <PaymentAlreadyOwnedView
          orderId={directOwnedOrderId}
          productId={directProduct._id}
          productName={directProduct.name}
        />
      );
    }
  }

  if (isCartMode && !mounted) {
    return <PaymentCartSkeletonView />;
  }

  if (isCartMode && mounted && checkoutItems.length === 0) {
    return <PaymentEmptyCartView />;
  }

  const backHref = directProduct
    ? `/products/${directProduct._id}`
    : "/checkout";
  const backLabel = directProduct ? "Back to Product" : "Back to Order Review";

  const hasOwnedItemInCart =
    isCartMode &&
    checkoutItems.some((item) => ownedProductIds.has(item.productId));
  const stripeEnabled = Boolean(gateways?.stripe.enabled);
  const canSubmit =
    checkoutItems.length > 0 && stripeEnabled && !hasOwnedItemInCart;

  const handleConfirmPayment = async () => {
    if (isSubmitting || checkoutItems.length === 0) return;

    setSubmitError(null);
    setSubmitErrorStatus(null);

    if (!stripeEnabled) {
      const msg =
        "Stripe payment is currently unavailable. Please check back later.";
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
            gateway: "stripe",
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
            gateways={gateways}
            isLoadingGateways={gatewaysQuery.isLoading}
            isGatewaysError={gatewaysQuery.isError}
            onRetryGateways={() => void gatewaysQuery.refetch()}
            totalUsd={totals.totalAmount}
          />
        </div>

        <div className="lg:col-span-5">
          <PaymentOrderSummaryCard
            items={checkoutItems}
            totals={totals}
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
