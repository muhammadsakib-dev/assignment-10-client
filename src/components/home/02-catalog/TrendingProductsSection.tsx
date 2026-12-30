"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertCircle, PackageOpen, RefreshCw } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/05-motion";
import type { MarketplaceProduct } from "@/types";
import {
  TrendingRankedRow,
  TrendingSpotlightCard,
} from "./TrendingProductCards";

const ROW_SKELETON_KEYS = [
  "tr-row-2",
  "tr-row-3",
  "tr-row-4",
  "tr-row-5",
] as const;

interface TrendingProductsSectionProps {
  initialProducts?: MarketplaceProduct[];
}

export function TrendingProductsSection({
  initialProducts,
}: TrendingProductsSectionProps) {
  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["products", "trending"],
    queryFn: async () => {
      const response =
        await apiFetch<MarketplaceProduct[]>("/products/trending");
      return response.data;
    },
    initialData: initialProducts,
    staleTime: 60_000,
  });

  const rankedItems = products?.slice(0, 5) ?? [];
  const topProduct = rankedItems[0];
  const runnersUp = rankedItems.slice(1);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-[390px] rounded-lg lg:col-span-5" />
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card lg:col-span-7">
            {ROW_SKELETON_KEYS.map((key) => (
              <div key={key} className="flex items-center gap-4 p-4">
                <Skeleton className="h-4 w-6" />
                <Skeleton className="aspect-[16/10] w-20 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-5 w-14" />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (isError) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-12 text-center">
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
          <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
            Unable to load trending products
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Please make sure the PixelMart API server is running and try again.
          </p>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => void refetch()}
            className="mt-5 h-9 gap-2 rounded-md border-border bg-card px-4 text-sm font-medium"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      );
    }

    if (!topProduct) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <PackageOpen
            className="size-9 text-muted-foreground"
            aria-hidden="true"
          />
          <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
            No trending products yet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Best-selling digital products will appear here automatically as
            orders are completed.
          </p>
          <Link
            href="/explore"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className:
                "mt-5 h-9 rounded-md border-border bg-card px-4 text-sm",
            })}
          >
            Explore Catalog
          </Link>
        </div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOTION_VIEWPORT}
        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch"
      >
        <div
          className={runnersUp.length > 0 ? "lg:col-span-5" : "lg:col-span-12"}
        >
          <TrendingSpotlightCard product={topProduct} />
        </div>

        {runnersUp.length > 0 && (
          <div className="flex flex-col justify-between divide-y divide-border overflow-hidden rounded-lg border border-border bg-card lg:col-span-7">
            {runnersUp.map((product, index) => (
              <TrendingRankedRow
                key={product._id}
                product={product}
                rank={index + 2}
              />
            ))}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <section
      aria-label="Trending Products"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Popular Right Now"
          title="Trending Products"
          description="Top-ranked digital assets ordered by verified customer sales."
          actionLabel="Browse best sellers"
          actionHref="/explore?sort=best_selling"
        />
        <div className="mt-8">{renderContent()}</div>
      </div>
    </section>
  );
}
