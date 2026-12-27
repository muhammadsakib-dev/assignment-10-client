import { Skeleton } from "@/components/ui/skeleton";

export default function PaymentLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="space-y-4">
        <Skeleton className="h-4 w-36" />
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-px w-8" />
          <Skeleton className="h-7 w-36 rounded-full" />
          <Skeleton className="h-px w-8" />
          <Skeleton className="h-7 w-32 rounded-full" />
        </div>
        <div className="space-y-2 pt-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {["gateway-1", "gateway-2"].map((key) => (
            <div
              key={key}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-start gap-4">
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-5 w-44" />
                  <Skeleton className="h-4 w-64 max-w-full" />
                  <div className="flex gap-2 pt-1">
                    <Skeleton className="h-5 w-16 rounded" />
                    <Skeleton className="h-5 w-20 rounded" />
                    <Skeleton className="h-5 w-16 rounded" />
                  </div>
                </div>
                <Skeleton className="size-5 shrink-0 rounded-full" />
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div className="space-y-4 rounded-xl border border-border bg-card p-6">
            <Skeleton className="h-5 w-36" />
            <div className="space-y-3">
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-6 w-full" />
            </div>
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
        </div>
      </div>
    </main>
  );
}
