import { AlertCircle, ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Payment Failed — PixelMart",
  description:
    "Your PixelMart payment could not be completed. Review your order or try another payment method.",
};

export default function PaymentFailedPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-destructive-subtle text-destructive">
        <AlertCircle className="size-5" aria-hidden="true" />
      </div>

      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
        Payment could not be completed
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        The payment processor declined or interrupted the transaction. No paid
        order was issued—you can retry checkout safely from your cart or product
        page.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/checkout"
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Return to Checkout
        </Link>
        <Link
          href="/explore"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          Browse Catalog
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
