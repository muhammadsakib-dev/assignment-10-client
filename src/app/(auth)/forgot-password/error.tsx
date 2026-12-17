"use client";

import { Button } from "@/components/ui/button";

export default function ForgotPasswordError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
      <h2 className="font-heading text-xl font-semibold text-foreground">
        Unable to load password recovery
      </h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {error.message ||
          "Something went wrong while loading account recovery."}
      </p>
      <Button
        type="button"
        variant="default"
        size="lg"
        onClick={reset}
        className="h-9 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
      >
        Try again
      </Button>
    </div>
  );
}
