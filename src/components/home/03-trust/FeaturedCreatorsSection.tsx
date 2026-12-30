"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  RefreshCw,
  Star,
  User,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/05-motion";
import type { FeaturedCreator } from "@/types";

const SKELETON_KEYS = ["creator-sk-1", "creator-sk-2", "creator-sk-3"] as const;

interface FeaturedCreatorsSectionProps {
  initialCreators?: FeaturedCreator[];
}

export function FeaturedCreatorsSection({
  initialCreators,
}: FeaturedCreatorsSectionProps) {
  const {
    data: creators,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["creators", "featured"],
    queryFn: async () => {
      const response = await apiFetch<FeaturedCreator[]>("/creators/featured");
      return response.data;
    },
    initialData: initialCreators,
    staleTime: 60_000,
  });

  const creatorItems = creators?.slice(0, 6) ?? [];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SKELETON_KEYS.map((key) => (
            <div
              key={key}
              className="space-y-4 rounded-lg border border-border bg-card p-5"
            >
              <div className="flex items-center gap-3.5">
                <Skeleton className="size-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-20" />
                </div>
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
            Unable to load featured creators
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

    if (creatorItems.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <Users className="size-9 text-muted-foreground" aria-hidden="true" />
          <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
            Creator directory is growing
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Apply to open a Seller storefront and showcase your digital craft to
            global buyers.
          </p>
          <Link
            href="/become-a-seller"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className:
                "mt-5 h-9 rounded-md border-border bg-card px-4 text-sm",
            })}
          >
            Become a Seller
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
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {creatorItems.map((creator) => {
          const displayName = creator.storeName || creator.name;
          const ratingLabel =
            typeof creator.averageRating === "number" &&
            creator.averageRating > 0
              ? creator.averageRating.toFixed(1)
              : "New";

          return (
            <motion.article
              key={creator._id}
              whileHover={{ y: -2 }}
              transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              className="group flex h-full flex-col justify-between rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3.5">
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-subtle">
                  {creator.image ? (
                    <Image
                      src={creator.image}
                      alt={displayName}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <User
                      className="size-5 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="inline-flex max-w-full items-center gap-1.5">
                    <h3 className="truncate font-heading text-sm font-semibold text-foreground">
                      {displayName}
                    </h3>
                    {creator.isVerified && (
                      <BadgeCheck
                        className="size-4 shrink-0 text-primary"
                        aria-label="Verified creator"
                      />
                    )}
                  </div>
                  {creator.storeName && creator.storeName !== creator.name && (
                    <p className="truncate text-xs text-muted-foreground">
                      by {creator.name}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-border/70 pt-3.5">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                  <span>
                    <strong className="font-semibold text-foreground">
                      {creator.publishedProducts}
                    </strong>{" "}
                    {creator.publishedProducts === 1 ? "product" : "products"}
                  </span>
                  <span>
                    <strong className="font-semibold text-foreground">
                      {creator.totalSales}
                    </strong>{" "}
                    sales
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star
                      className="size-3.5 fill-warning text-warning"
                      aria-hidden="true"
                    />
                    <strong className="font-semibold text-foreground">
                      {ratingLabel}
                    </strong>
                  </span>
                </div>

                <Link
                  href={`/creators/${creator._id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors group-hover:underline"
                >
                  <span>View storefront</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
    );
  };

  return (
    <section
      aria-label="Featured Creators"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Independent Studios"
          title="Featured Creators"
          description="Verified designers, authors, and engineers publishing original digital resources."
          actionLabel="Become a creator"
          actionHref="/become-a-seller"
        />
        <div className="mt-8 sm:mt-10">{renderContent()}</div>
      </div>
    </section>
  );
}
