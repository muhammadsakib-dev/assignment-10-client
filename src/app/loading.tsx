import { Skeleton } from "@/components/ui/skeleton";

const PREVIEW_CARDS = ["loading-card-1", "loading-card-2", "loading-card-3"];

export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      {/* Top Edge Indeterminate Studio Progress Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-border/60"
      >
        <div className="animate-studio-progress h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent" />
      </div>

      {/* Architectural Grid + Soft Evergreen Studio Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="bg-studio-grid absolute inset-0 opacity-[0.34] dark:opacity-[0.2]"
          style={{
            maskImage:
              "radial-gradient(ellipse 65% 58% at 50% 40%, black 20%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 65% 58% at 50% 40%, black 20%, transparent 100%)",
          }}
        />
        <div className="absolute top-1/3 left-1/2 h-72 w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.08] blur-3xl dark:bg-primary/[0.12]" />
      </div>

      {/* Centerpiece Animated PixelMart Matrix Loader */}
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="relative flex size-16 items-center justify-center rounded-2xl border border-border bg-card p-3 shadow-sm ring-1 ring-primary/15 sm:size-[4.5rem] sm:p-3.5"
        >
          <div className="grid size-full grid-cols-2 gap-1.5">
            <span
              className="animate-pixel-tile rounded-[4px] bg-primary"
              style={{ animationDelay: "0ms" }}
            />
            <span
              className="animate-pixel-tile rounded-[4px] bg-primary/50"
              style={{ animationDelay: "180ms" }}
            />
            <span
              className="animate-pixel-tile rounded-[4px] bg-primary/80"
              style={{ animationDelay: "360ms" }}
            />
            <span
              className="animate-pixel-tile rounded-[4px] border-2 border-primary bg-primary/15"
              style={{ animationDelay: "540ms" }}
            />
          </div>
        </div>

        <p className="mt-5 font-heading text-lg font-semibold tracking-[-0.025em] text-foreground">
          Pixel<span className="text-primary">Mart</span>
        </p>

        <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          <span
            aria-hidden="true"
            className="size-1.5 animate-pulse rounded-full bg-primary"
          />
          <span>Loading Studio Workspace</span>
        </div>

        <span className="sr-only">Loading PixelMart page content...</span>

        {/* Subtle Architectural Content Preview Skeleton */}
        <div
          aria-hidden="true"
          className="relative mt-10 grid w-full grid-cols-1 gap-4 opacity-70 sm:grid-cols-3"
          style={{
            maskImage:
              "linear-gradient(to bottom, black 35%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 35%, transparent 100%)",
          }}
        >
          {PREVIEW_CARDS.map((cardKey) => (
            <div
              key={cardKey}
              className="overflow-hidden rounded-xl border border-border bg-card/85 p-3.5"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-lg" />
              <div className="mt-3 space-y-2">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-4 w-4/5" />
                <div className="flex items-center justify-between pt-1.5">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
