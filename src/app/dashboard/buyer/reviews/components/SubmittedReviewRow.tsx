"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import {
  CheckCircle2,
  ImageOff,
  Loader2,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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
import type { BuyerSubmittedReview } from "@/types";
import { ReviewStarsSelector } from "./ReviewStarsSelector";

interface SubmittedReviewRowProps {
  review: BuyerSubmittedReview;
  isSaving: boolean;
  isDeleting: boolean;
  onUpdate: (reviewId: string, values: ReviewFormValues) => Promise<boolean>;
  onDelete: (reviewId: string) => Promise<void>;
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

export function SubmittedReviewRow({
  review,
  isSaving,
  isDeleting,
  onUpdate,
  onDelete,
}: SubmittedReviewRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const productObj =
    typeof review.productId === "object" && review.productId !== null
      ? review.productId
      : null;
  const productId = productObj?._id ?? String(review.productId);
  const productName = productObj?.name ?? "Purchased Digital Asset";

  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: { rating: review.rating, comment: review.comment },
  });

  const editRating = watch("rating");

  const startEdit = () => {
    reset({ rating: review.rating, comment: review.comment });
    setIsEditing(true);
  };

  const handleSaveEdit = async (values: ReviewFormValues) => {
    const ok = await onUpdate(review._id, values);
    if (ok) {
      setIsEditing(false);
    }
  };

  return (
    <article className="rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/products/${productId}`}
            className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded border border-border bg-muted"
          >
            {productObj?.thumbnail ? (
              <Image
                src={productObj.thumbnail}
                alt={productName}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                <ImageOff className="size-4 opacity-60" aria-hidden="true" />
              </div>
            )}
          </Link>

          <div className="min-w-0">
            <Link
              href={`/products/${productId}`}
              className="line-clamp-1 font-heading text-sm font-semibold text-foreground hover:text-primary"
            >
              {productName}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-sm bg-success-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-success">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Verified
              </span>
              <span>{formatDate(review.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing && (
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
          )}

          {!isEditing && (
            <div className="ml-1 flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Edit review"
                onClick={startEdit}
                className="text-muted-foreground hover:text-foreground"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Delete review"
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
          onSubmit={handleSubmit(handleSaveEdit)}
          noValidate
          className="mt-4 space-y-3 border-t border-border/70 pt-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">
              Update rating
            </span>
            <ReviewStarsSelector
              value={editRating}
              disabled={isSaving}
              onChange={(val) =>
                setValue("rating", val, { shouldValidate: true })
              }
            />
          </div>

          <div className="space-y-1">
            <Textarea
              rows={3}
              disabled={isSaving}
              aria-label={`Edit review comment for ${productName}`}
              aria-invalid={Boolean(errors.comment)}
              {...register("comment")}
            />
            {errors.comment && (
              <p className="text-xs text-destructive">
                {errors.comment.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              {isSaving && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              Save Changes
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
              This permanently removes your review from {productName}.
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
