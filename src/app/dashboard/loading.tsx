import { Loader2 } from "lucide-react";

export default function DashboardEntryLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="flex min-h-[70vh] flex-1 flex-col items-center justify-center px-4 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm">
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
      </div>
      <p className="mt-4 font-heading text-base font-semibold text-foreground">
        Opening your dashboard...
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Verifying your workspace permissions and live account metrics.
      </p>
    </main>
  );
}
