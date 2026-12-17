"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  ImageOff,
  PackageOpen,
  RefreshCw,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/motion";
import { apiFetch } from "@/lib/api";
import {
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  getProductSellerInfo,
  type MarketplaceProduct,
} from "@/types";

const ROW_SKELETON_KEYS = [
  "tr-row-2",
  "tr-row-3",
  "tr-row-4",
  "tr-row-5",
] as const;

function TrendingSpotlightCard({ product }: { product: MarketplaceProduct }) {
  const categoryName = getProductCategoryName(product);
  const seller = getProductSellerInfo(product);
  const { effectivePrice, regularPrice, hasDiscount } =
    getProductPricing(product);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40">
      <Link
        href={`/products/${product._id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted"
      >
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-subtle text-muted-foreground">
            <ImageOff className="size-7 opacity-60" aria-hidden="true" />
          </div>
        )}

        <span className="absolute top-3 left-3 rounded-sm bg-primary px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
          #01 Best Seller
        </span>

        <span className="absolute top-3 right-3 rounded-sm border border-border bg-card/95 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-foreground">
          {product.fileType}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/85">{categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <span>{seller.name}</span>
            {seller.isVerified && (
              <BadgeCheck
                className="size-3.5 text-primary"
                aria-hidden="true"
              />
            )}
          </span>
        </div>

        <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-foreground">
          <Link
            href={`/products/${product._id}`}
            className="transition-colors hover:text-primary"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {product.shortDescription}
        </p>

        <div className="mt-auto space-y-3.5 pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3.5 text-xs tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-lg font-semibold text-foreground">
                {formatPrice(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-muted-foreground line-through">
                  {formatPrice(regularPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-muted-foreground">
              <span>{product.totalSales} sales</span>
              <span className="inline-flex items-center gap-1">
                <Star
                  className="size-3.5 fill-warning text-warning"
                  aria-hidden="true"
                />
                <strong className="font-medium text-foreground">
                  {product.reviewCount > 0
                    ? product.averageRating.toFixed(1)
                    : "New"}
                </strong>
              </span>
            </div>
          </div>

          <Link
            href={`/products/${product._id}`}
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className:
                "h-9 w-full gap-1.5 rounded-md border-border bg-surface-subtle/60 text-sm font-medium text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground",
            })}
          >
            View Details
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function TrendingRankedRow({
  product,
  rank,
}: {
  product: MarketplaceProduct;
  rank: number;
}) {
  const categoryName = getProductCategoryName(product);
  const seller = getProductSellerInfo(product);
  const { effectivePrice, regularPrice, hasDiscount } =
    getProductPricing(product);

  return (
    <Link
      href={`/products/${product._id}`}
      className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-subtle/60 sm:px-5"
    >
      <span className="w-6 shrink-0 font-mono text-xs font-semibold text-muted-foreground tabular-nums">
        {String(rank).padStart(2, "0")}
      </span>

      <div className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded border border-border bg-muted sm:w-24">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="96px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="size-4 opacity-60" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-1 font-heading text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
          {product.name}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground tabular-nums">
          <span className="truncate font-medium text-foreground/80">
            {categoryName}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{seller.name}</span>
          <span aria-hidden="true">·</span>
          <span>{product.totalSales} sales</span>
          {product.reviewCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5">
                <Star
                  className="size-3 fill-warning text-warning"
                  aria-hidden="true"
                />
                {product.averageRating.toFixed(1)}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
        <div className="text-right">
          <p className="font-heading text-sm font-semibold text-foreground">
            {formatPrice(effectivePrice)}
          </p>
          {hasDiscount && (
            <p className="text-[11px] text-muted-foreground line-through">
              {formatPrice(regularPrice)}
            </p>
          )}
        </div>
        <ArrowRight
          className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

export function TrendingProductsSection() {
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
