"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import { ImageOff, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type ReviewFormValues, reviewFormSchema } from "@/lib/06-validations";
import type { EligibleReviewProduct } from "@/types";
import { ReviewStarsSelector } from "./ReviewStarsSelector";

interface EligibleProductRowProps {
  item: EligibleReviewProduct;
  isSubmitting: boolean;
  onSubmitReview: (
    productId: string,
    values: ReviewFormValues,
  ) => Promise<boolean>;
}

export function EligibleProductRow({
  item,
  isSubmitting,
  onSubmitReview,
}: EligibleProductRowProps) {
  const [expanded, setExpanded] = useState(false);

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

  const rating = watch("rating");

  const handleSave = async (values: ReviewFormValues) => {
    const ok = await onSubmitReview(item.productId, values);
    if (ok) {
      reset({ rating: 5, comment: "" });
      setExpanded(false);
    }
  };

  return (
    <article className="rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded border border-border bg-muted">
            {item.thumbnail ? (
              <Image
                src={item.thumbnail}
                alt={item.productName}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                <ImageOff className="size-4 opacity-60" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <Link
              href={`/products/${item.productId}`}
              className="line-clamp-1 font-heading text-sm font-semibold text-foreground hover:text-primary"
            >
              {item.productName}
            </Link>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Verified purchase ready for review
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant={expanded ? "outline" : "default"}
          size="sm"
          onClick={() => setExpanded((prev) => !prev)}
          className={cn(
            "h-8 text-xs",
            !expanded &&
              "bg-primary text-primary-foreground hover:bg-primary-hover",
          )}
        >
          {expanded ? "Cancel" : "Write Review"}
        </Button>
      </div>

      {expanded && (
        <form
          onSubmit={handleSubmit(handleSave)}
          noValidate
          className="mt-4 space-y-3 border-t border-border/70 pt-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">
              Your rating
            </span>
            <ReviewStarsSelector
              value={rating}
              disabled={isSubmitting}
              onChange={(val) =>
                setValue("rating", val, { shouldValidate: true })
              }
            />
          </div>

          <div className="space-y-1">
            <Textarea
              rows={3}
              disabled={isSubmitting}
              aria-label={`Review comment for ${item.productName}`}
              placeholder="Share your honest experience with this asset..."
              aria-invalid={Boolean(errors.comment)}
              {...register("comment")}
            />
            {errors.comment && (
              <p className="text-xs text-destructive">
                {errors.comment.message}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="h-8 gap-1.5 bg-primary text-xs text-primary-foreground hover:bg-primary-hover"
            >
              {isSubmitting && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              Submit Review
            </Button>
          </div>
        </form>
      )}
    </article>
  );
}
