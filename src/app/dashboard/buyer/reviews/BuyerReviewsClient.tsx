"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  CheckCircle2,
  ImageOff,
  Loader2,
  MessageSquare,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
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
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import { type ReviewFormValues, reviewFormSchema } from "@/lib/validations";
import type {
  BuyerReviewsData,
  BuyerSubmittedReview,
  EligibleReviewProduct,
} from "@/types";

interface BuyerReviewsClientProps {
  initialData: BuyerReviewsData;
}

function ReviewStarsSelector({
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
      {[1, 2, 3, 4, 5].map((star) => (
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
              star <= value
                ? "fill-warning text-warning"
                : "text-muted-foreground/40 hover:text-warning/70",
            )}
            aria-hidden="true"
          />
        </button>
      ))}
    </fieldset>
  );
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

function EligibleProductRow({
  item,
  isSubmitting,
  onSubmitReview,
}: {
  item: EligibleReviewProduct;
  isSubmitting: boolean;
  onSubmitReview: (
    productId: string,
    values: ReviewFormValues,
  ) => Promise<boolean>;
}) {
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

function SubmittedReviewRow({
  review,
  isSaving,
  isDeleting,
  onUpdate,
  onDelete,
}: {
  review: BuyerSubmittedReview;
  isSaving: boolean;
  isDeleting: boolean;
  onUpdate: (reviewId: string, values: ReviewFormValues) => Promise<boolean>;
  onDelete: (reviewId: string) => Promise<void>;
}) {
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

export function BuyerReviewsClient({ initialData }: BuyerReviewsClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["buyer", "reviews"],
    queryFn: async () => {
      const res = await apiFetch<BuyerReviewsData>("/buyer/reviews");
      return res.data;
    },
    initialData,
    staleTime: 30_000,
  });

  const invalidateReviews = () => {
    void queryClient.invalidateQueries({ queryKey: ["buyer", "reviews"] });
    void queryClient.invalidateQueries({ queryKey: ["buyer", "overview"] });
    router.refresh();
  };

  const createMutation = useMutation({
    mutationFn: ({
      productId,
      values,
    }: {
      productId: string;
      values: ReviewFormValues;
    }) =>
      apiFetch("/reviews", {
        method: "POST",
        body: { productId, rating: values.rating, comment: values.comment },
      }),
    onSuccess: () => {
      toast.success("Review published successfully");
      invalidateReviews();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to publish review.",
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
      invalidateReviews();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update review.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) =>
      apiFetch(`/reviews/${reviewId}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Review deleted");
      invalidateReviews();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to delete review.",
      );
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
          My Verified Reviews
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review digital assets you own or update feedback you previously
          submitted.
        </p>
      </div>

      {/* Eligible to Review */}
      {data.eligibleProducts.length > 0 && (
        <section
          aria-labelledby="eligible-reviews-heading"
          className="space-y-3"
        >
          <h3
            id="eligible-reviews-heading"
            className="font-mono text-xs font-semibold uppercase tracking-wider text-primary"
          >
            Awaiting Your Review ({data.eligibleProducts.length})
          </h3>
          <div className="space-y-3">
            {data.eligibleProducts.map((item) => (
              <EligibleProductRow
                key={item.productId}
                item={item}
                isSubmitting={createMutation.isPending}
                onSubmitReview={async (productId, values) => {
                  try {
                    await createMutation.mutateAsync({ productId, values });
                    return true;
                  } catch {
                    return false;
                  }
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Published Reviews */}
      <section
        aria-labelledby="submitted-reviews-heading"
        className="space-y-3"
      >
        <h3
          id="submitted-reviews-heading"
          className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Published Reviews ({data.reviews.length})
        </h3>

        {data.reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-14 text-center">
            <MessageSquare
              className="size-7 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-base font-semibold text-foreground">
              No reviews submitted yet
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              After purchasing a digital product, you can leave a verified
              rating and review to help fellow buyers.
            </p>
            <Link
              href="/explore"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "mt-4 h-9",
              })}
            >
              Explore Marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {data.reviews.map((review) => (
              <SubmittedReviewRow
                key={review._id}
                review={review}
                isSaving={updateMutation.isPending}
                isDeleting={deleteMutation.isPending}
                onUpdate={async (reviewId, values) => {
                  try {
                    await updateMutation.mutateAsync({ reviewId, values });
                    return true;
                  } catch {
                    return false;
                  }
                }}
                onDelete={async (reviewId) => {
                  try {
                    await deleteMutation.mutateAsync(reviewId);
                  } catch {
                    // handled in onError toast
                  }
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
