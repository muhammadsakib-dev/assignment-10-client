"use client";

import { ArrowRight, BadgeCheck, ImageOff, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  getProductSellerInfo,
  type MarketplaceProduct,
} from "@/types";

export function TrendingSpotlightCard({
  product,
}: {
  product: MarketplaceProduct;
}) {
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

export function TrendingRankedRow({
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
