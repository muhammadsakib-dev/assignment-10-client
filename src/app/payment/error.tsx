"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function PaymentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <h2 className="font-heading text-xl font-semibold text-foreground">
        Unable to load payment page
      </h2>
      <p className="text-sm text-muted-foreground">
        {error.message ||
          "Something went wrong while loading available payment methods."}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button type="button" onClick={reset} size="sm" className="h-9">
          Try again
        </Button>
        <Link
          href="/checkout"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "h-9",
          })}
        >
          Back to Checkout
        </Link>
        <Link
          href="/explore"
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "h-9",
          })}
        >
          Browse Catalog
        </Link>
      </div>
    </div>
  );
}
