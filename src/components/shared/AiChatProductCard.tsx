"use client";

import { ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  type AiRecommendationEntry,
  formatPrice,
  getProductCategoryName,
  getProductPricing,
} from "@/types";

interface AiChatProductCardProps {
  entry: AiRecommendationEntry;
  onNavigate?: () => void;
}

export function AiChatProductCard({
  entry,
  onNavigate,
}: AiChatProductCardProps) {
  const { product, reason } = entry;
  const categoryName = getProductCategoryName(product);
  const { effectivePrice, regularPrice, hasDiscount } =
    getProductPricing(product);

  return (
    <Link
      href={`/products/${product._id}`}
      onClick={onNavigate}
      className="group block rounded-lg border border-border bg-card p-2.5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-start gap-2.5">
        <div className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded border border-border bg-muted">
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt={product.name}
              fill
              sizes="64px"
              className="object-cover transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-3.5" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="line-clamp-1 font-heading text-xs font-semibold text-foreground group-hover:text-primary">
              {product.name}
            </p>
            <div className="shrink-0 text-right">
              <span className="font-mono text-xs font-semibold text-foreground">
                {formatPrice(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="ml-1 font-mono text-[10px] text-muted-foreground line-through">
                  {formatPrice(regularPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {categoryName} · {product.fileType}
          </p>
        </div>
      </div>

      <p className="mt-2 rounded-md bg-surface-subtle/70 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
        <strong className="font-medium text-foreground">Why it matches:</strong>{" "}
        {reason}
      </p>
    </Link>
  );
}
