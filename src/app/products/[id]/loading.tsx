import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Skeleton className="mb-6 h-4 w-64" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-6 lg:col-span-7">
          <Skeleton className="aspect-[16/10] w-full rounded-lg" />
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
            <Skeleton className="aspect-[16/10] w-full rounded-md" />
            <Skeleton className="aspect-[16/10] w-full rounded-md" />
            <Skeleton className="aspect-[16/10] w-full rounded-md" />
          </div>
          <div className="space-y-3 border-t border-border pt-7">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="space-y-4 rounded-lg border border-border bg-card p-6">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
