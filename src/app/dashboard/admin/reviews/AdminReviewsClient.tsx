"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ChevronLeft,
  ChevronRight,
  MessageSquareOff,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import type { AdminReviewRecord, ApiPaginationMeta } from "@/types";
import {
  formatAdminDate,
  getProductRefInfo,
  getUserRefInfo,
} from "../admin-utils";

interface AdminReviewsClientProps {
  initialReviews: AdminReviewRecord[];
  initialMeta: ApiPaginationMeta;
}

export function AdminReviewsClient({
  initialReviews,
  initialMeta,
}: AdminReviewsClientProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [moderateTarget, setModerateTarget] =
    useState<AdminReviewRecord | null>(null);
  const [moderationReason, setModerationReason] = useState("");

  const { data: result, isFetching } = useQuery({
    queryKey: ["admin", "reviews", page],
    queryFn: async () => {
      const res = await apiFetch<AdminReviewRecord[]>(
        `/admin/reviews?page=${page}&limit=10`,
      );
      return {
        items: res.data,
        meta: res.meta ?? initialMeta,
      };
    },
    initialData:
      page === 1 ? { items: initialReviews, meta: initialMeta } : undefined,
  });

  const reviews = result?.items ?? [];
  const meta = result?.meta ?? initialMeta;

  const removeMutation = useMutation({
    mutationFn: async ({
      reviewId,
      reason,
    }: {
      reviewId: string;
      reason: string;
    }) => {
      const res = await apiFetch<AdminReviewRecord>(
        `/admin/reviews/${reviewId}`,
        {
          method: "DELETE",
          body: { moderationReason: reason },
        },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success(
        "Review moderated and hidden from public product listings.",
      );
      setModerateTarget(null);
      setModerationReason("");
      queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
      queryClient.invalidateQueries({ queryKey: ["reviews", "featured"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to moderate review.",
      );
    },
  });

  function handleModerateSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!moderateTarget) return;
    const trimmed = moderationReason.trim();
    if (trimmed.length < 5) {
      toast.error("Moderation reason must be at least 5 characters.");
      return;
    }
    removeMutation.mutate({
      reviewId: moderateTarget._id,
      reason: trimmed,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              Trust &amp; Safety
            </p>
            <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
              Review Management
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Moderate abusive, spam, or policy-violating customer reviews while
              automatically recalculating affected product ratings.
            </p>
          </div>
          <span className="rounded-md border border-border bg-surface-subtle px-3 py-1 font-mono text-xs text-muted-foreground tabular-nums">
            {meta.totalCount} {meta.totalCount === 1 ? "review" : "reviews"}
          </span>
        </div>
      </section>

      {/* Reviews Table */}
      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <MessageSquareOff
              className="size-8 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-base font-semibold text-foreground">
              No customer reviews yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Verified buyer feedback will appear here for moderation.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-subtle/50">
                  <TableHead>Product</TableHead>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Moderation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={cn(isFetching && "opacity-60")}>
                {reviews.map((review) => {
                  const product = getProductRefInfo(review.productId);
                  const buyer = getUserRefInfo(review.buyerId);
                  return (
                    <TableRow key={review._id}>
                      <TableCell className="max-w-44 whitespace-normal">
                        {product.id ? (
                          <Link
                            href={`/products/${product.id}`}
                            className="line-clamp-2 font-medium text-foreground hover:text-primary hover:underline"
                          >
                            {product.name}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">
                            {product.name}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="min-w-36">
                          <p className="text-sm font-medium text-foreground">
                            {buyer.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {buyer.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-foreground">
                          <Star
                            className="size-3.5 fill-warning text-warning"
                            aria-hidden="true"
                          />
                          {review.rating}/5
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs whitespace-normal">
                        <p className="line-clamp-2 break-words text-xs leading-relaxed text-foreground">
                          {review.comment}
                        </p>
                        {review.isRemoved && review.moderationReason ? (
                          <p className="mt-1 break-words text-[11px] text-destructive">
                            Removed: {review.moderationReason}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        {review.isRemoved ? (
                          <span className="inline-flex items-center rounded-full bg-destructive-subtle px-2 py-0.5 text-[11px] font-medium text-destructive">
                            Removed
                          </span>
                        ) : (
                          <StatusBadge status="active" />
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatAdminDate(review.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        {review.isRemoved ? (
                          <span className="text-xs text-muted-foreground">
                            Moderated
                          </span>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={removeMutation.isPending}
                            onClick={() => {
                              setModerationReason("");
                              setModerateTarget(review);
                            }}
                            className="h-8 gap-1 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive-subtle hover:text-destructive dark:border-destructive/40 dark:hover:bg-destructive-subtle"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            Remove
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Page{" "}
              <span className="font-medium text-foreground">
                {meta.currentPage}
              </span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {meta.totalPages}
              </span>{" "}
              ({meta.totalCount} reviews)
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages || isFetching}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Moderation Reason Dialog */}
      <Dialog
        open={Boolean(moderateTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setModerateTarget(null);
            setModerationReason("");
          }
        }}
      >
        <DialogContent>
          <form onSubmit={handleModerateSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Remove Customer Review</DialogTitle>
              <DialogDescription>
                Provide a moderation reason (minimum 5 characters). Removing a
                review hides it from the marketplace and updates the product
                average rating.
              </DialogDescription>
            </DialogHeader>

            <Textarea
              aria-label="Reason for removing review"
              value={moderationReason}
              onChange={(e) => setModerationReason(e.target.value)}
              placeholder="Reason for moderation (e.g., spam links, abusive language, off-topic content)..."
              rows={4}
              required
              minLength={5}
              maxLength={500}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setModerateTarget(null);
                  setModerationReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={removeMutation.isPending}
              >
                {removeMutation.isPending ? "Removing..." : "Confirm Removal"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
