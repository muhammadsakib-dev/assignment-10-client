import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {["row-1", "row-2"].map((key) => (
            <div
              key={key}
              className="flex items-start gap-4 rounded-xl border border-border bg-card p-4"
            >
              <Skeleton className="aspect-[16/10] w-28 shrink-0 rounded-md" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-3 w-2/5" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div className="space-y-4 rounded-xl border border-border bg-card p-6">
            <Skeleton className="h-5 w-36" />
            <div className="space-y-2.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-6 w-full" />
            </div>
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        </div>
      </div>
    </main>
  );
}
