"use client";

import { cn } from "cn";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Check,
  Download,
  Heart,
  Loader2,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import {
  formatFileSize,
  formatPrice,
  getProductCategoryRef,
  getProductPricing,
  getProductSellerInfo,
  getProductSellerRef,
  type MarketplaceProduct,
} from "@/types";

interface ProductPurchaseCardProps {
  product: MarketplaceProduct;
  isGuest: boolean;
  isBuyer: boolean;
  isOwnProduct: boolean;
  ownedOrderId: string | null;
  isInCart: boolean;
  isWishlisted: boolean;
  isTogglingWishlist: boolean;
  onBuyNow: () => void;
  onAddToCart: () => void;
  onOpenCart: () => void;
  onToggleWishlist: () => void;
}

export function ProductPurchaseCard({
  product,
  isGuest,
  isBuyer,
  isOwnProduct,
  ownedOrderId,
  isInCart,
  isWishlisted,
  isTogglingWishlist,
  onBuyNow,
  onAddToCart,
  onOpenCart,
  onToggleWishlist,
}: ProductPurchaseCardProps) {
  const [copied, setCopied] = useState(false);

  const category = getProductCategoryRef(product);
  const seller = getProductSellerInfo(product);
  const sellerRef = getProductSellerRef(product);
  const { effectivePrice, regularPrice, hasDiscount, discountPercent } =
    getProductPricing(product);

  const sellerBio =
    sellerRef?.sellerApplication?.storeDescription || sellerRef?.bio;
  const nonBuyerBlocked = !isGuest && !isBuyer && !isOwnProduct;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Product link copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy link");
    }
  };

  return (
    <aside
      aria-label="Purchase options and creator details"
      className="rounded-lg border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-24"
    >
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
        <Link
          href={
            category?.slug
              ? `/explore?category=${encodeURIComponent(category.slug)}`
              : "/explore"
          }
          className="font-medium text-primary hover:underline"
        >
          {category?.name ?? "Digital Asset"}
        </Link>
        <span aria-hidden="true">·</span>
        <a
          href="#reviews"
          className="inline-flex items-center gap-1 tabular-nums transition-colors hover:text-foreground"
        >
          <Star
            className="size-3.5 fill-warning text-warning"
            aria-hidden="true"
          />
          <span className="font-medium text-foreground">
            {product.reviewCount > 0 ? product.averageRating.toFixed(1) : "New"}
          </span>
          {product.reviewCount > 0 && <span>({product.reviewCount})</span>}
        </a>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{product.totalSales} sales</span>
      </div>

      {/* Title & Short Summary */}
      <h1 className="mt-2.5 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[28px] sm:leading-tight">
        {product.name}
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
        {product.shortDescription}
      </p>

      {/* Pricing Block */}
      <div className="mt-5 flex flex-wrap items-baseline gap-2.5 border-y border-border/70 py-4 tabular-nums">
        <span className="font-heading text-3xl font-semibold tracking-tight text-foreground">
          {formatPrice(effectivePrice)}
        </span>
        {hasDiscount && (
          <>
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(regularPrice)}
            </span>
            <span className="rounded-sm bg-success-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-success">
              Save {discountPercent}%
            </span>
          </>
        )}
      </div>

      {/* Role / Ownership-Aware Actions */}
      <div className="mt-5 space-y-2.5">
        {isOwnProduct ? (
          <div className="space-y-2.5 rounded-md border border-border bg-surface-subtle/60 p-3.5">
            <p className="text-xs font-medium text-foreground">
              You are the creator of this product.
            </p>
            <Link
              href="/dashboard/seller/products"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "h-9 w-full",
              })}
            >
              Manage in Seller Dashboard
            </Link>
          </div>
        ) : ownedOrderId ? (
          <div className="space-y-2.5">
            <a
              href={`/api/v1/buyer/orders/${ownedOrderId}/download/${product._id}`}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-10 w-full gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover",
              )}
            >
              <Download className="size-4" aria-hidden="true" />
              Download Asset
            </a>
            <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-success">
              <Check className="size-3.5" aria-hidden="true" />
              Purchased · Lifetime download access
            </p>
          </div>
        ) : (
          <>
            <motion.div
              whileTap={nonBuyerBlocked ? undefined : { scale: 0.99 }}
              transition={{
                duration: MOTION_DURATION.instant,
                ease: MOTION_EASE,
              }}
            >
              <Button
                type="button"
                size="lg"
                disabled={nonBuyerBlocked}
                onClick={onBuyNow}
                className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                Buy Now · {formatPrice(effectivePrice)}
              </Button>
            </motion.div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={nonBuyerBlocked}
                onClick={isInCart ? onOpenCart : onAddToCart}
                className="h-9 flex-1 gap-2 rounded-md border-border bg-surface-subtle/60 text-sm font-medium hover:bg-muted"
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                <span>{isInCart ? "In Cart — View" : "Add to Cart"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={nonBuyerBlocked || isTogglingWishlist}
                onClick={onToggleWishlist}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Save to wishlist"
                }
                aria-pressed={isWishlisted}
                className={cn(
                  "h-9 w-9 shrink-0 rounded-md",
                  isWishlisted && "border-primary/40 text-primary",
                )}
              >
                {isTogglingWishlist ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <motion.span
                    key={isWishlisted ? "wishlisted" : "unwishlisted"}
                    initial={{ scale: 0.85 }}
                    animate={{ scale: isWishlisted ? [1, 1.22, 1] : 1 }}
                    transition={{
                      duration: MOTION_DURATION.fast,
                      ease: MOTION_EASE,
                    }}
                    className="inline-flex"
                  >
                    <Heart
                      className={cn("size-4", isWishlisted && "fill-current")}
                      aria-hidden="true"
                    />
                  </motion.span>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => void handleCopyLink()}
                aria-label="Copy product link"
                className="h-9 w-9 shrink-0 rounded-md"
              >
                {copied ? (
                  <Check className="size-4 text-success" aria-hidden="true" />
                ) : (
                  <Share2 className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>

            {nonBuyerBlocked && (
              <p className="rounded-md border border-border bg-surface-subtle px-3 py-2 text-xs text-muted-foreground">
                Sign in with a Buyer account to purchase or save assets.
              </p>
            )}
          </>
        )}
      </div>

      {/* Delivery & License Assurances */}
      <ul className="mt-5 space-y-2 rounded-md border border-border/80 bg-surface-subtle/50 p-3.5 text-xs text-muted-foreground">
        <li className="flex items-center gap-2">
          <Download
            className="size-3.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            Instant download ({product.fileType.toUpperCase()} ·{" "}
            {formatFileSize(product.fileSize)})
          </span>
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck
            className="size-3.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>Admin-reviewed package & commercial license</span>
        </li>
      </ul>

      {/* Creator Mini-Card */}
      <div className="mt-5 border-t border-border/70 pt-4">
        <div className="flex items-start gap-3">
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
            {sellerRef?.image ? (
              <Image
                src={sellerRef.image}
                alt={seller.name}
                fill
                sizes="40px"
                className="object-cover"
              />
            ) : (
              <User
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex min-w-0 items-center gap-1.5">
                <span className="truncate font-heading text-sm font-semibold text-foreground">
                  {seller.name}
                </span>
                {seller.isVerified && (
                  <BadgeCheck
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                )}
              </div>

              {sellerRef?._id && (
                <Link
                  href={`/creators/${sellerRef._id}`}
                  className="shrink-0 text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Profile
                </Link>
              )}
            </div>

            {sellerBio && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {sellerBio}
              </p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
