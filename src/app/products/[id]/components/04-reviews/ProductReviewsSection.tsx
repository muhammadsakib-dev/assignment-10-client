"use client";

import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import { MessageSquare, Star } from "lucide-react";
import { toast } from "sonner";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import type { ReviewFormValues } from "@/lib/06-validations";
import type { ProductReview } from "@/types";
import { ProductReviewComposer } from "./ProductReviewComposer";
import { ReviewItemCard } from "./ReviewItemCard";

interface ProductReviewsSectionProps {
  productId: string;
  averageRating: number;
  reviewCount: number;
  reviews: ProductReview[];
  currentUserId?: string;
  userRole?: string;
  isOwnProduct: boolean;
  isEligibleToReview: boolean;
  onReviewsChanged: () => void;
}

export function ProductReviewsSection({
  productId,
  averageRating,
  reviewCount,
  reviews,
  currentUserId,
  userRole,
  isOwnProduct,
  isEligibleToReview,
  onReviewsChanged,
}: ProductReviewsSectionProps) {
  const createMutation = useMutation({
    mutationFn: (values: ReviewFormValues) =>
      apiFetch("/reviews", {
        method: "POST",
        body: { productId, rating: values.rating, comment: values.comment },
      }),
    onSuccess: () => {
      toast.success("Thank you! Your verified review has been published.");
      onReviewsChanged();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not submit your review.",
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      reviewId,
      values,
    }: {
      reviewId: string;
      values: ReviewFormValues;
    }) =>
      apiFetch(`/reviews/${reviewId}`, {
        method: "PATCH",
        body: values,
      }),
    onSuccess: () => {
      toast.success("Review updated successfully");
      onReviewsChanged();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update your review.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) =>
      apiFetch(`/reviews/${reviewId}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Review deleted");
      onReviewsChanged();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not delete your review.",
      );
    },
  });

  const hasAlreadyReviewed = Boolean(
    currentUserId &&
      reviews.some((rev) => {
        const revBuyerId =
          typeof rev.buyerId === "object" && rev.buyerId !== null
            ? rev.buyerId._id
            : rev.buyerId;
        return revBuyerId === currentUserId;
      }),
  );

  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
    const percent =
      reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { stars, count, percent };
  });

  const handleSubmitReview = async (
    values: ReviewFormValues,
  ): Promise<boolean> => {
    try {
      await createMutation.mutateAsync(values);
      return true;
    } catch {
      return false;
    }
  };

  const handleUpdateReview = async (
    reviewId: string,
    values: ReviewFormValues,
  ): Promise<boolean> => {
    try {
      await updateMutation.mutateAsync({ reviewId, values });
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteReview = async (reviewId: string): Promise<void> => {
    try {
      await deleteMutation.mutateAsync(reviewId);
    } catch {
      // error toast handled by mutation onError
    }
  };

  return (
    <section
      id="reviews"
      aria-labelledby="product-reviews-heading"
      className="border-t border-border pt-10 sm:pt-12"
    >
      <div className="mb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Verified Feedback
        </p>
        <h2
          id="product-reviews-heading"
          className="mt-1.5 font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl"
        >
          Customer reviews
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Summary + Review Form */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                  {reviewCount > 0 ? averageRating.toFixed(1) : "New"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                  Based on {reviewCount}{" "}
                  {reviewCount === 1 ? "verified review" : "verified reviews"}
                </p>
              </div>
              <div className="inline-flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "size-4",
                      reviewCount > 0 && star <= Math.round(averageRating)
                        ? "fill-warning text-warning"
                        : "text-muted-foreground/30",
                    )}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-border/70 pt-4">
              {ratingBreakdown.map((row) => (
                <div
                  key={row.stars}
                  className="flex items-center gap-2.5 text-xs tabular-nums"
                >
                  <span className="w-7 font-mono text-muted-foreground">
                    {row.stars}★
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-warning transition-all duration-300"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-muted-foreground">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <ProductReviewComposer
            productId={productId}
            currentUserId={currentUserId}
            userRole={userRole}
            isOwnProduct={isOwnProduct}
            hasAlreadyReviewed={hasAlreadyReviewed}
            isEligibleToReview={isEligibleToReview}
            isSubmitting={createMutation.isPending}
            onSubmitReview={handleSubmitReview}
          />
        </div>

        {/* Right Review Feed */}
        <div className="lg:col-span-8">
          {reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-14 text-center">
              <MessageSquare
                className="size-7 text-muted-foreground/60"
                aria-hidden="true"
              />
              <p className="mt-3 font-heading text-base font-semibold text-foreground">
                No reviews yet
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                Verified buyers can share feedback here once they purchase and
                explore this digital product.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => {
                const revBuyerId =
                  typeof review.buyerId === "object" && review.buyerId !== null
                    ? review.buyerId._id
                    : review.buyerId;
                const isOwnReview = Boolean(
                  currentUserId && revBuyerId === currentUserId,
                );

                return (
                  <ReviewItemCard
                    key={review._id}
                    review={review}
                    isOwnReview={isOwnReview}
                    isSavingEdit={updateMutation.isPending}
                    isDeleting={deleteMutation.isPending}
                    onUpdate={handleUpdateReview}
                    onDelete={handleDeleteReview}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
