"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

interface AdminDashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminDashboardError({
  error,
  reset,
}: AdminDashboardErrorProps) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-destructive-subtle text-destructive">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </div>

      <h2 className="mt-4 font-heading text-xl font-semibold tracking-tight text-foreground">
        Unable to load Admin workspace
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {error.message ||
          "Could not load the platform administration console right now. Please try again."}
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
          href="/"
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
