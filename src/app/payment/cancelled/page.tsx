import { ArrowLeft, Ban } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Checkout Cancelled — PixelMart",
  description: "Your PixelMart Stripe checkout was cancelled without charge.",
};

interface PaymentCancelledPageProps {
  searchParams: Promise<{ order?: string }>;
}

export default async function PaymentCancelledPage({
  searchParams,
}: PaymentCancelledPageProps) {
  const resolved = await searchParams;
  const orderNumber =
    typeof resolved.order === "string" ? resolved.order.trim() : "";

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-warning-subtle text-warning">
        <Ban className="size-5" aria-hidden="true" />
      </div>

      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        Checkout cancelled
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {orderNumber
          ? `Checkout for order ${orderNumber} was cancelled. No payment was captured and your saved cart items remain untouched.`
          : "Your Stripe checkout session was cancelled. No payment was captured and your saved cart items remain untouched."}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/explore"
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Return to Marketplace
        </Link>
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
