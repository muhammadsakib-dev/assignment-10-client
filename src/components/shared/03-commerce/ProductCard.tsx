"use client";

import { cn } from "cn";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, ImageOff, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import {
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  getProductSellerInfo,
  type MarketplaceProduct,
} from "@/types";

interface ProductCardProps {
  product: MarketplaceProduct;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const categoryName = getProductCategoryName(product);
  const seller = getProductSellerInfo(product);
  const { effectivePrice, regularPrice, hasDiscount, discountPercent } =
    getProductPricing(product);

  const detailHref = `/products/${product._id}`;
  const showFallback = imageFailed || !product.thumbnail;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.995 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40",
        className,
      )}
    >
      {/* Thumbnail */}
      <Link
        href={detailHref}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted"
      >
        {showFallback ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-surface-subtle text-muted-foreground">
            <ImageOff className="size-6 opacity-60" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-wider">
              Preview unavailable
            </span>
          </div>
        ) : (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImageFailed(true)}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}

        <span className="absolute top-2.5 left-2.5 rounded-sm border border-border bg-card/95 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-foreground">
          {product.fileType}
        </span>

        {hasDiscount && discountPercent > 0 && (
          <span className="absolute top-2.5 right-2.5 rounded-sm bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold text-primary-foreground">
            -{discountPercent}%
          </span>
        )}
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="truncate font-medium text-foreground/80">
            {categoryName}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <span className="truncate">{seller.name}</span>
            {seller.isVerified && (
              <BadgeCheck
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
            )}
          </span>
        </div>

        <h3 className="mt-1.5 font-heading text-[15px] font-semibold leading-snug text-foreground">
          <Link
            href={detailHref}
            className="line-clamp-1 transition-colors hover:text-primary"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 min-h-10 text-xs leading-relaxed text-muted-foreground">
          {product.shortDescription}
        </p>

        {/* Pinned Footer */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-base font-semibold text-foreground">
                {formatPrice(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(regularPrice)}
                </span>
              )}
            </div>

            <div className="inline-flex items-center gap-1 text-xs tabular-nums">
              <Star
                className="size-3.5 fill-warning text-warning"
                aria-hidden="true"
              />
              <span className="font-medium text-foreground">
                {product.reviewCount > 0
                  ? product.averageRating.toFixed(1)
                  : "New"}
              </span>
              {product.reviewCount > 0 && (
                <span className="text-muted-foreground">
                  ({product.reviewCount})
                </span>
              )}
            </div>
          </div>

          <Link
            href={detailHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-3 h-9 w-full gap-1.5 rounded-md border-border bg-surface-subtle/60 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground",
            )}
          >
            View Details
            <ArrowRight
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
