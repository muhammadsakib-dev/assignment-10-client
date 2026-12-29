import { AlertCircle, ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Payment Failed — PixelMart",
  description:
    "Your PixelMart payment could not be completed. Review your order or try another payment method.",
};

interface PaymentFailedPageProps {
  searchParams: Promise<{ order?: string; gateway?: string; reason?: string }>;
}

const FAILURE_REASON_MESSAGES: Readonly<Record<string, string>> = {
  validation_unreachable:
    "We could not reach the payment gateway to confirm the transaction right now. Please check your order history before retrying.",
  validation_failed:
    "The payment gateway could not validate the transaction amount or status. No paid order was issued.",
  missing_validation_id:
    "The payment gateway returned an incomplete confirmation response. Please check your order history or retry payment.",
  order_not_found:
    "We could not match this payment callback to an active order. Please return to the payment page to start a new checkout.",
};

const ORDER_NUMBER_REGEX = /^PM-\d{8}-[A-F0-9]{6}$/;

function getGatewayLabel(gateway?: string): string | null {
  if (gateway === "sslcommerz") return "SSLCommerz";
  if (gateway === "stripe") return "Stripe";
  return null;
}

export default async function PaymentFailedPage({
  searchParams,
}: PaymentFailedPageProps) {
  const resolved = await searchParams;
  const rawOrder =
    typeof resolved.order === "string" ? resolved.order.trim() : "";
  const orderNumber = ORDER_NUMBER_REGEX.test(rawOrder) ? rawOrder : "";
  const gatewayLabel = getGatewayLabel(
    typeof resolved.gateway === "string" ? resolved.gateway.trim() : undefined,
  );
  const rawReason =
    typeof resolved.reason === "string" ? resolved.reason.trim() : "";
  const reasonMessage = FAILURE_REASON_MESSAGES[rawReason];

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-destructive-subtle text-destructive">
        <AlertCircle className="size-5" aria-hidden="true" />
      </div>

      {gatewayLabel && (
        <p className="mt-4 font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          {gatewayLabel}
        </p>
      )}
      <h1
        className={`${gatewayLabel ? "mt-1" : "mt-4"} font-heading text-2xl font-semibold tracking-tight text-foreground`}
      >
        Payment could not be completed
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {reasonMessage
          ? orderNumber
            ? `Order ${orderNumber}: ${reasonMessage}`
            : reasonMessage
          : orderNumber
            ? `Order ${orderNumber} could not be processed${gatewayLabel ? ` via ${gatewayLabel}` : ""}. No paid order was issued—you can retry safely with Stripe or SSLCommerz.`
            : `The payment processor declined or interrupted the transaction${gatewayLabel ? ` on ${gatewayLabel}` : ""}. No paid order was issued—you can retry safely from the payment page.`}
      </p>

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
          href="/dashboard/buyer/purchases"
          className={buttonVariants({ variant: "ghost", className: "h-9" })}
        >
          Check Order History
        </Link>
      </div>
    </main>
  );
}
