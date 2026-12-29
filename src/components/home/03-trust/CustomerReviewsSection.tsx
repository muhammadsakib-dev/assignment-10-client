"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Star,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/05-motion";
import type { FeaturedReviewItem } from "@/types";

const SKELETON_KEYS = [
  "review-sk-1",
  "review-sk-2",
  "review-sk-3",
  "review-sk-4",
] as const;

function formatReviewDate(dateInput: string): string {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function CustomerReviewsSection() {
  const {
    data: reviews,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["reviews", "featured"],
    queryFn: async () => {
      const response =
        await apiFetch<FeaturedReviewItem[]>("/reviews/featured");
      return response.data;
    },
  });

  const reviewItems = reviews?.slice(0, 4) ?? [];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {SKELETON_KEYS.map((key) => (
            <div
              key={key}
              className="space-y-4 rounded-lg border border-border bg-card p-5"
            >
              <Skeleton className="h-4 w-28" />
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
        </div>
      );
    }

    if (isError) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-12 text-center">
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
          <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
            Unable to load customer reviews
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Please make sure the PixelMart API server is running and try again.
          </p>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => void refetch()}
            className="mt-5 h-9 gap-2 rounded-md border-border bg-card px-4 text-sm font-medium"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      );
    }

    if (reviewItems.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <MessageSquare
            className="size-9 text-muted-foreground"
            aria-hidden="true"
          />
          <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
            No customer reviews published yet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Verified purchaser feedback will appear here as buyers review
            downloaded digital assets.
          </p>
          <Link
            href="/explore"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className:
                "mt-5 h-9 rounded-md border-border bg-card px-4 text-sm",
            })}
          >
            Explore Products
          </Link>
        </div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOTION_VIEWPORT}
        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
        className="grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {reviewItems.map((review) => {
          const buyerName = review.buyerId?.name || "Verified Buyer";
          const buyerImage = review.buyerId?.image;

          return (
            <article
              key={review._id}
              className="flex h-full flex-col justify-between rounded-lg border border-border bg-card p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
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
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {formatReviewDate(review.createdAt)}
                  </span>
                </div>

                <blockquote className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/90">
                  “{review.comment}”
                </blockquote>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-subtle">
                    {buyerImage ? (
                      <Image
                        src={buyerImage}
                        alt={buyerName}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    ) : (
                      <User
                        className="size-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-xs font-semibold text-foreground">
                      {buyerName}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[11px] text-success">
                      <CheckCircle2 className="size-3" aria-hidden="true" />
                      <span>Verified Buyer</span>
                    </p>
                  </div>
                </div>

                {review.productId && (
                  <Link
                    href={`/products/${review.productId._id}`}
                    className="group inline-flex max-w-[220px] items-center gap-1.5 rounded-md border border-border bg-surface-subtle/60 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <span className="truncate">{review.productId.name}</span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </motion.div>
    );
  };

  return (
    <section
      aria-label="Customer Reviews"
      className="border-b border-border bg-surface-subtle/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Verified Buyers"
          title="Customer Reviews"
          description="Genuine feedback submitted exclusively by verified digital asset purchasers."
          actionLabel="Explore rated assets"
          actionHref="/explore?minRating=4"
        />
        <div className="mt-8">{renderContent()}</div>
      </div>
    </section>
  );
}
