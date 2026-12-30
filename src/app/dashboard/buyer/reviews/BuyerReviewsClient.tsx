"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DashboardRefreshButton } from "@/components/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import type { ReviewFormValues } from "@/lib/06-validations";
import type { BuyerReviewsData } from "@/types";
import { EligibleProductRow, SubmittedReviewRow } from "./components";

interface BuyerReviewsClientProps {
  initialData: BuyerReviewsData;
}

export function BuyerReviewsClient({ initialData }: BuyerReviewsClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isFetching } = useQuery({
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
    void queryClient.invalidateQueries({ queryKey: ["product"] });
    void queryClient.invalidateQueries({ queryKey: ["reviews", "featured"] });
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            My Verified Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review digital assets you own or update feedback you previously
            submitted.
          </p>
        </div>
        <DashboardRefreshButton
          queryKeys={[["buyer", "reviews"]]}
          isFetching={isFetching}
        />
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
