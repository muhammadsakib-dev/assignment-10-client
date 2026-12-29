"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import {
  CheckCircle2,
  ImageOff,
  Loader2,
  MessageSquare,
  Star,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { apiFetch } from "@/lib/03-api/api";
import type { SellerProductRecord, SellerReviewItem } from "@/types";

interface SellerReviewsClientProps {
  initialReviews: SellerReviewItem[];
  products: SellerProductRecord[];
}

function formatDate(dateInput: string): string {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function SellerReviewsClient({
  initialReviews,
  products,
}: SellerReviewsClientProps) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedRating, setSelectedRating] = useState("");

  const params = new URLSearchParams();
  if (selectedProductId) params.set("productId", selectedProductId);
  if (selectedRating) params.set("rating", selectedRating);
  const queryStr = params.toString();
  const path = queryStr ? `/seller/reviews?${queryStr}` : "/seller/reviews";

  const { data: reviews, isFetching } = useQuery({
    queryKey: ["seller", "reviews", selectedProductId, selectedRating],
    queryFn: async () => {
      const res = await apiFetch<SellerReviewItem[]>(path);
      return res.data;
    },
    initialData:
      selectedProductId === "" && selectedRating === ""
        ? initialReviews
        : undefined,
    staleTime: 30_000,
  });

  const reviewList = reviews ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Read verified buyer feedback across your published digital products.
          </p>
        </div>

        {/* Product & Rating Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <NativeSelect
            size="sm"
            aria-label="Filter reviews by product"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="max-w-full bg-card [&_select]:max-w-full"
          >
            <NativeSelectOption value="">All Products</NativeSelectOption>
            {products.map((prod) => (
              <NativeSelectOption key={prod._id} value={prod._id}>
                {prod.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <NativeSelect
            size="sm"
            aria-label="Filter reviews by rating"
            value={selectedRating}
            onChange={(e) => setSelectedRating(e.target.value)}
            className="bg-card"
          >
            <NativeSelectOption value="">All Ratings</NativeSelectOption>
            <NativeSelectOption value="5">5 Stars</NativeSelectOption>
            <NativeSelectOption value="4">4 Stars</NativeSelectOption>
            <NativeSelectOption value="3">3 Stars</NativeSelectOption>
            <NativeSelectOption value="2">2 Stars</NativeSelectOption>
            <NativeSelectOption value="1">1 Star</NativeSelectOption>
          </NativeSelect>

          {isFetching && (
            <Loader2
              className="size-4 animate-spin text-primary"
              aria-label="Filtering reviews"
            />
          )}
        </div>
      </div>

      {reviewList.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-16 text-center">
          <MessageSquare
            className="size-8 text-muted-foreground/60"
            aria-hidden="true"
          />
          <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
            No matching customer reviews
          </h3>
          <p className="mt-1.5 max-w-sm text-xs text-muted-foreground sm:text-sm">
            Verified purchaser reviews for your digital assets appear here
            read-only.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviewList.map((review) => {
            const productObj =
              typeof review.productId === "object" && review.productId !== null
                ? review.productId
                : null;
            const buyerName = review.buyerId?.name || "Verified Buyer";

            return (
              <article
                key={review._id}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-subtle">
                      {review.buyerId?.image ? (
                        <Image
                          src={review.buyerId.image}
                          alt={buyerName}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      ) : (
                        <User
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-sm font-semibold text-foreground">
                          {buyerName}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-sm bg-success-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-success">
                          <CheckCircle2 className="size-3" aria-hidden="true" />
                          Verified Buyer
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div
                    role="img"
                    aria-label={`Rated ${review.rating} out of 5 stars`}
                    className="inline-flex items-center gap-0.5"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "size-3.5",
                          star <= review.rating
                            ? "fill-warning text-warning"
                            : "text-muted-foreground/30",
                        )}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {review.comment}
                </p>

                {productObj && (
                  <Link
                    href={`/products/${productObj._id}`}
                    className="mt-4 inline-flex max-w-full items-center gap-2.5 rounded-md border border-border bg-surface-subtle/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <div className="relative aspect-[16/10] w-8 shrink-0 overflow-hidden rounded border border-border bg-muted">
                      {productObj.thumbnail ? (
                        <Image
                          src={productObj.thumbnail}
                          alt={productObj.name}
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ImageOff className="size-3" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <span className="truncate">{productObj.name}</span>
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
