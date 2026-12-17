"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

interface ProductDetailErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProductDetailError({
  error,
  reset,
}: ProductDetailErrorProps) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-destructive-subtle text-destructive">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </div>

      <h1 className="mt-4 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        Unable to load product details
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {error.message ||
          "We could not retrieve this digital asset right now. Please try again."}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          onClick={reset}
          className="h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Try again
        </Button>
        <Link
          href="/explore"
          className={buttonVariants({
            variant: "outline",
            className: "h-9",
          })}
        >
          Back to Marketplace
        </Link>
      </div>
    </div>
  );
}
