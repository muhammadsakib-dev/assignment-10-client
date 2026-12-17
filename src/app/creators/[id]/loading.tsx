import { Skeleton } from "@/components/ui/skeleton";

export default function CreatorStorefrontLoading() {
  return (
    <div>
      <section className="border-b border-border bg-surface-subtle/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex items-center gap-4">
            <Skeleton className="size-20 rounded-full" />
            <div className="space-y-2.5">
              <Skeleton className="h-7 w-52" />
              <Skeleton className="h-4 w-80 max-w-full" />
              <Skeleton className="h-3.5 w-40" />
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        <Skeleton className="h-72 rounded-lg" />
        <Skeleton className="h-72 rounded-lg" />
        <Skeleton className="h-72 rounded-lg" />
      </div>
    </div>
  );
}
