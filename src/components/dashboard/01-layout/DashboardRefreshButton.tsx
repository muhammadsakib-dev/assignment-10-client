"use client";

import { type QueryKey, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface DashboardRefreshButtonProps {
  queryKeys?: readonly QueryKey[];
  refreshServer?: boolean;
  isFetching?: boolean;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

export function DashboardRefreshButton({
  queryKeys,
  refreshServer = false,
  isFetching = false,
  label = "Refresh",
  ariaLabel = "Refresh page data",
  className,
}: DashboardRefreshButtonProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [isServerRefreshing, startTransition] = useTransition();

  const isActivelyRefreshing = isManualRefreshing || isServerRefreshing;
  const isBusy = isFetching || isActivelyRefreshing;

  const handleRefresh = async () => {
    if (isBusy) return;
    setIsManualRefreshing(true);

    try {
      if (queryKeys && queryKeys.length > 0) {
        for (const queryKey of queryKeys) {
          void queryClient.invalidateQueries({
            queryKey,
            refetchType: "none",
          });
        }
        await Promise.all(
          queryKeys.map((queryKey) =>
            queryClient.refetchQueries(
              { queryKey, type: "active" },
              { throwOnError: true },
            ),
          ),
        );
      }

      if (refreshServer) {
        startTransition(() => {
          router.refresh();
        });
      }

      toast.success("Refreshed latest data", {
        id: "dashboard-refresh",
        duration: 1800,
      });
    } catch {
      toast.error("Unable to refresh data. Please try again.", {
        id: "dashboard-refresh",
      });
    } finally {
      setIsManualRefreshing(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isBusy}
      aria-label={ariaLabel}
      onClick={() => void handleRefresh()}
      className={cn(
        "h-9 gap-1.5 rounded-md bg-card px-3 text-xs font-medium",
        className,
      )}
    >
      <RefreshCw
        className={cn("size-3.5", isBusy && "animate-spin")}
        aria-hidden="true"
      />
      <span>{isActivelyRefreshing ? "Refreshing..." : label}</span>
    </Button>
  );
}
