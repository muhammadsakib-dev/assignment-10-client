"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import {
  CheckCircle2,
  Loader2,
  Pencil,
  Star,
  Trash2,
  User,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type ReviewFormValues, reviewFormSchema } from "@/lib/06-validations";
import type { ProductReview } from "@/types";

export function StarRatingPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="inline-flex items-center gap-1 border-0 p-0">
      <legend className="sr-only">Rating out of 5 stars</legend>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            aria-pressed={star === value}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            disabled={disabled}
            onClick={() => onChange(star)}
            className="rounded-sm p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
          >
            <Star
              className={cn(
                "size-4 transition-colors",
                active
                  ? "fill-warning text-warning"
                  : "text-muted-foreground/40 hover:text-warning/70",
              )}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </fieldset>
  );
}

function formatReviewDate(dateInput: string): string {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

interface ReviewItemCardProps {
  review: ProductReview;
  isOwnReview: boolean;
  isSavingEdit: boolean;
  isDeleting: boolean;
  onUpdate: (reviewId: string, values: ReviewFormValues) => Promise<boolean>;
  onDelete: (reviewId: string) => Promise<void>;
}

export function ReviewItemCard({
  review,
  isOwnReview,
  isSavingEdit,
  isDeleting,
  onUpdate,
  onDelete,
}: ReviewItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const buyerObj =
    typeof review.buyerId === "object" && review.buyerId !== null
      ? review.buyerId
      : null;
  const buyerName = buyerObj?.name || "Verified Buyer";

  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: review.rating,
      comment: review.comment,
    },
  });

  const editRating = watch("rating");

  const startEditing = () => {
    reset({ rating: review.rating, comment: review.comment });
    setIsEditing(true);
  };

  const submitEdit = async (values: ReviewFormValues) => {
    const ok = await onUpdate(review._id, values);
    if (ok) {
      setIsEditing(false);
    }
  };

  return (
    <article
      id={isOwnReview ? "own-review-card" : undefined}
      className="rounded-lg border border-border bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-subtle">
            {buyerObj?.image ? (
              <Image
                src={buyerObj.image}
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
              <span className="inline-flex items-center gap-1 rounded-sm bg-success-subtle px-2 py-0.5 font-mono text-[10px] font-medium text-success">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Verified Purchase
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {formatReviewDate(review.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing && (
            <div
              role="img"
              className="inline-flex items-center gap-0.5"
              aria-label={`Rated ${review.rating} out of 5 stars`}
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
          )}

          {isOwnReview && !isEditing && (
            <div className="ml-2 flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Edit your review"
                onClick={startEditing}
                className="text-muted-foreground hover:text-foreground"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Delete your review"
                onClick={() => setDeleteOpen(true)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSubmit(submitEdit)}
          className="mt-4 space-y-3 border-t border-border/70 pt-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">
              Update rating
            </span>
            <StarRatingPicker
              value={editRating}
              disabled={isSavingEdit}
              onChange={(val) =>
                setValue("rating", val, { shouldValidate: true })
              }
            />
          </div>

          <div className="space-y-1">
            <Textarea
              rows={3}
              disabled={isSavingEdit}
              aria-label="Edit review comment"
              aria-invalid={Boolean(errors.comment)}
              {...register("comment")}
            />
            {errors.comment && (
              <p className="text-xs text-destructive">
                {errors.comment.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSavingEdit}
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSavingEdit}
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              {isSavingEdit && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              Save Review
            </Button>
          </div>
        </form>
      ) : (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {review.comment}
        </p>
      )}

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your review?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes your rating and review for this digital
              product.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={() => {
                void onDelete(review._id).then(() => setDeleteOpen(false));
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete Review"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
