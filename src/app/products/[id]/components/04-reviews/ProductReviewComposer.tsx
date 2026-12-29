"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type ReviewFormValues, reviewFormSchema } from "@/lib/06-validations";
import { StarRatingPicker } from "./ReviewItemCard";

interface ProductReviewComposerProps {
  productId: string;
  currentUserId?: string;
  userRole?: string;
  isOwnProduct: boolean;
  hasAlreadyReviewed: boolean;
  isEligibleToReview: boolean;
  isSubmitting: boolean;
  onSubmitReview: (values: ReviewFormValues) => Promise<boolean>;
}

export function ProductReviewComposer({
  productId,
  currentUserId,
  userRole,
  isOwnProduct,
  hasAlreadyReviewed,
  isEligibleToReview,
  isSubmitting,
  onSubmitReview,
}: ProductReviewComposerProps) {
  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const ratingValue = watch("rating");

  const handleSave = async (values: ReviewFormValues) => {
    const ok = await onSubmitReview(values);
    if (ok) {
      reset({ rating: 5, comment: "" });
    }
  };

  return (
    <div className="rounded-lg border border-border bg-surface-subtle/60 p-5">
      {!currentUserId ? (
        <div className="space-y-2.5">
          <p className="font-heading text-sm font-semibold text-foreground">
            Purchased this asset?
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Sign in with your Buyer account to leave a verified review or manage
            an existing review.
          </p>
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}#reviews`)}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "h-9 w-full bg-card",
            })}
          >
            Log in to Review
          </Link>
        </div>
      ) : isOwnProduct ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Creators cannot submit reviews on their own published products.
        </p>
      ) : userRole !== "buyer" ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Only verified Buyer accounts can submit product reviews.
        </p>
      ) : hasAlreadyReviewed ? (
        <div className="space-y-1.5">
          <p className="font-heading text-sm font-semibold text-foreground">
            You reviewed this product
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Use the edit or delete controls on your review card to update your
            feedback.
          </p>
        </div>
      ) : isEligibleToReview ? (
        <form
          onSubmit={handleSubmit(handleSave)}
          noValidate
          className="space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              Write a Review
            </p>
            <StarRatingPicker
              value={ratingValue}
              disabled={isSubmitting}
              onChange={(val) =>
                setValue("rating", val, { shouldValidate: true })
              }
            />
          </div>
          {errors.rating && (
            <p className="text-xs text-destructive">{errors.rating.message}</p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="new-review-comment" className="text-xs">
              Your experience
            </Label>
            <Textarea
              id="new-review-comment"
              rows={4}
              disabled={isSubmitting}
              placeholder="Share how cleanly this asset worked in your workflow..."
              aria-invalid={Boolean(errors.comment)}
              className="bg-card"
              {...register("comment")}
            />
            {errors.comment && (
              <p className="text-xs text-destructive">
                {errors.comment.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-9 w-full gap-1.5 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            {isSubmitting && (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            )}
            Submit Verified Review
          </Button>
        </form>
      ) : (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Purchase this digital asset to leave a verified customer review.
        </p>
      )}
    </div>
  );
}
