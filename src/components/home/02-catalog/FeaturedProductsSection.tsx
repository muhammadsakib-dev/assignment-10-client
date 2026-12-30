"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { motion } from "framer-motion";
import { AlertCircle, PackageOpen, RefreshCw } from "lucide-react";
import Link from "next/link";
import {
  ProductCard,
  ProductCardSkeleton,
  SectionHeading,
} from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/05-motion";
import type { MarketplaceProduct } from "@/types";

const SKELETON_KEYS = [
  "featured-sk-1",
  "featured-sk-2",
  "featured-sk-3",
  "featured-sk-4",
  "featured-sk-5",
  "featured-sk-6",
] as const;

function FeaturedErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-12 text-center">
      <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
      <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
        Unable to load featured products
      </h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        Please make sure the PixelMart API server is running and try again.
      </p>
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={onRetry}
        className="mt-5 h-9 gap-2 rounded-md border-border bg-card px-4 text-sm font-medium"
      >
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

function FeaturedEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-14 text-center">
      <PackageOpen
        className="size-9 text-muted-foreground"
        aria-hidden="true"
      />
      <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
        No featured products available yet
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        Approved digital assets published by creators will appear here
        automatically.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/explore"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-9 rounded-md border-border bg-card px-4 text-sm font-medium",
          )}
        >
          Explore Marketplace
        </Link>
        <Link
          href="/become-a-seller"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover",
          )}
        >
          Become a Seller
        </Link>
      </div>
    </div>
  );
}

interface FeaturedProductsSectionProps {
  initialProducts?: MarketplaceProduct[];
}

export function FeaturedProductsSection({
  initialProducts,
}: FeaturedProductsSectionProps) {
  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: async () => {
      const response =
        await apiFetch<MarketplaceProduct[]>("/products/featured");
      return response.data;
    },
    initialData: initialProducts,
    staleTime: 60_000,
  });

  const featuredItems = products?.slice(0, 6) ?? [];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {SKELETON_KEYS.map((key) => (
            <ProductCardSkeleton key={key} />
          ))}
        </div>
      );
    }

    if (isError) {
      return <FeaturedErrorState onRetry={() => void refetch()} />;
    }

    if (featuredItems.length === 0) {
      return <FeaturedEmptyState />;
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOTION_VIEWPORT}
        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
      >
        {featuredItems.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </motion.div>
    );
  };

  return (
    <section
      aria-label="Featured Products"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Featured Assets"
          title="Featured Products"
          description="Hand-picked, admin-reviewed digital templates, UI kits, and developer tools."
          actionLabel="View all products"
          actionHref="/explore"
        />
        <div className="mt-8 sm:mt-10">{renderContent()}</div>
      </div>
    </section>
  );
}
