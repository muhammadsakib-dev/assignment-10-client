"use client";

import { cn } from "cn";
import { ArrowRight, ImageOff } from "lucide-react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  type MarketplaceProduct,
} from "@/types";

interface MarketplaceSearchDropdownProps {
  listboxId: string;
  query: string;
  products: MarketplaceProduct[];
  totalCount: number;
  isLoading: boolean;
  activeIndex: number;
  dropdownAlign?: "left" | "right";
  className?: string;
  onHoverIndex: (index: number) => void;
  onSelectProduct: (product: MarketplaceProduct) => void;
  onViewAll: () => void;
}

const SKELETON_KEYS = ["search-sk-1", "search-sk-2", "search-sk-3"] as const;

function renderHighlightedTitle(title: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return title;

  const lowerTitle = title.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const matchStart = lowerTitle.indexOf(lowerQuery);
  if (matchStart === -1) return title;

  const matchEnd = matchStart + trimmed.length;
  return (
    <>
      {title.slice(0, matchStart)}
      <mark className="bg-transparent font-semibold text-primary">
        {title.slice(matchStart, matchEnd)}
      </mark>
      {title.slice(matchEnd)}
    </>
  );
}

export function MarketplaceSearchDropdown({
  listboxId,
  query,
  products,
  totalCount,
  isLoading,
  activeIndex,
  dropdownAlign = "left",
  className,
  onHoverIndex,
  onSelectProduct,
  onViewAll,
}: MarketplaceSearchDropdownProps) {
  const showSkeleton = isLoading && products.length === 0;
  const showEmpty = !isLoading && products.length === 0;
  const footerIndex = products.length;
  const isFooterActive = activeIndex === footerIndex;

  return (
    <div
      id={listboxId}
      role="listbox"
      aria-label="Product search suggestions"
      className={cn(
        "absolute top-full z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg",
        dropdownAlign === "right" ? "right-0" : "right-0 left-0",
        className,
      )}
    >
      {showSkeleton && (
        <div className="space-y-1.5 p-2">
          {SKELETON_KEYS.map((key) => (
            <div key={key} className="flex items-center gap-2.5 px-2 py-1.5">
              <Skeleton className="h-7 w-11 shrink-0 rounded" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-3/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
              <Skeleton className="h-3.5 w-10 shrink-0" />
            </div>
          ))}
        </div>
      )}

      {showEmpty && (
        <div className="px-4 py-4 text-center">
          <p className="text-xs text-muted-foreground">
            No products found for{" "}
            <span className="font-medium text-foreground">
              &ldquo;{query}&rdquo;
            </span>
          </p>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onViewAll}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Explore all products
            <ArrowRight className="size-3" aria-hidden="true" />
          </button>
        </div>
      )}

      {!showSkeleton && products.length > 0 && (
        <>
          <div className="divide-y divide-border/50 p-1">
            {products.map((product, index) => {
              const isActive = activeIndex === index;
              const categoryName = getProductCategoryName(product);
              const { effectivePrice } = getProductPricing(product);

              return (
                <button
                  key={product._id}
                  id={`${listboxId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => onHoverIndex(index)}
                  onClick={() => onSelectProduct(product)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                    isActive ? "bg-accent/70" : "hover:bg-accent/50",
                  )}
                >
                  <div className="relative aspect-[16/10] w-11 shrink-0 overflow-hidden rounded border border-border bg-muted">
                    {product.thumbnail ? (
                      <Image
                        src={product.thumbnail}
                        alt={product.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <ImageOff className="size-3.5" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {renderHighlightedTitle(product.name, query)}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {categoryName}
                    </p>
                  </div>

                  <span className="shrink-0 font-mono text-xs font-medium text-foreground">
                    {formatPrice(effectivePrice)}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            id={`${listboxId}-option-${footerIndex}`}
            type="button"
            role="option"
            aria-selected={isFooterActive}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => onHoverIndex(footerIndex)}
            onClick={onViewAll}
            className={cn(
              "flex w-full items-center justify-between gap-2 border-t border-border bg-surface-subtle/60 px-3 py-2 text-left text-xs font-medium text-primary transition-colors",
              isFooterActive ? "bg-accent/70" : "hover:bg-accent/50",
            )}
          >
            <span className="truncate">
              View all {totalCount} results for &ldquo;{query}&rdquo;
            </span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
