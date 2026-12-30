"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowUpRight, ImageOff, Layers, PackageOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import {
  formatFileSize,
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  type MarketplaceProduct,
} from "@/types";

const SKELETON_KEYS = [
  "hero-sk-1",
  "hero-sk-2",
  "hero-sk-3",
  "hero-sk-4",
] as const;

interface HeroAssetPreviewProps {
  initialProducts?: MarketplaceProduct[];
}

export function HeroAssetPreview({ initialProducts }: HeroAssetPreviewProps) {
  const { data: products, isLoading } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: async () => {
      const response =
        await apiFetch<MarketplaceProduct[]>("/products/featured");
      return response.data;
    },
    initialData: initialProducts,
    staleTime: 60_000,
  });

  const previewItems = products?.slice(0, 4) ?? [];

  return (
    <div className="rounded-xl border border-border bg-surface-subtle/70 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Catalog Highlights
        </span>
        <Link
          href="/explore"
          className="font-mono text-[11px] font-medium text-primary hover:underline"
        >
          Browse all
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SKELETON_KEYS.map((key) => (
            <div
              key={key}
              className="flex flex-col overflow-hidden rounded-lg border border-border bg-card p-3"
            >
              <Skeleton className="h-24 w-full rounded-md" />
              <Skeleton className="mt-3 h-3 w-20" />
              <Skeleton className="mt-2 h-4 w-3/4" />
              <Skeleton className="mt-3 h-3 w-full" />
            </div>
          ))}
        </div>
      ) : previewItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-4 py-12 text-center">
          <PackageOpen
            className="size-8 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="mt-3 font-heading text-sm font-semibold text-foreground">
            Catalog assets loading from database
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Explore published digital products once the PixelMart API is online.
          </p>
          <Link
            href="/explore"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "mt-4 h-8 text-xs",
            })}
          >
            Open Explore
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {previewItems.map((product, index) => {
            const categoryName = getProductCategoryName(product);
            const { effectivePrice } = getProductPricing(product);

            return (
              <motion.div
                key={product._id}
                whileHover={{ y: -2 }}
                transition={{
                  duration: MOTION_DURATION.fast,
                  ease: MOTION_EASE,
                }}
              >
                <Link
                  href={`/products/${product._id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40"
                >
                  <div className="relative h-24 w-full overflow-hidden border-b border-border bg-surface-subtle/80">
                    {product.thumbnail ? (
                      <Image
                        src={product.thumbnail}
                        alt={product.name}
                        fill
                        priority={index < 2}
                        sizes="(max-width: 640px) 100vw, 240px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <ImageOff className="size-5" aria-hidden="true" />
                      </div>
                    )}
                    <span className="absolute top-2 right-2 rounded-sm border border-border bg-card/95 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-foreground/80">
                      {product.fileType}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] text-muted-foreground">
                        <Layers
                          className="size-3 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="truncate">{categoryName}</span>
                      </span>
                      <ArrowUpRight
                        className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 truncate font-heading text-sm font-medium text-foreground">
                      {product.name}
                    </p>
                    <div className="mt-2 flex items-center justify-between border-t border-border/70 pt-2 text-xs">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {formatFileSize(product.fileSize)}
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatPrice(effectivePrice)}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
