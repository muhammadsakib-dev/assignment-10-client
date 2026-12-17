import { Skeleton } from "@/components/ui/skeleton";

export default function BuyerDashboardLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-24 w-full rounded-lg" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-80 rounded-lg lg:col-span-7" />
        <Skeleton className="h-80 rounded-lg lg:col-span-5" />
      </div>
    </div>
  );
}
