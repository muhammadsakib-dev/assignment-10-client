import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-1 flex-col p-4">
        <Skeleton className="h-3.5 w-40" />
        <Skeleton className="mt-2.5 h-4 w-4/5" />
        <Skeleton className="mt-2 h-3.5 w-full" />
        <Skeleton className="mt-1.5 h-3.5 w-2/3" />

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-border/70 pt-3">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="mt-3 h-9 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}
