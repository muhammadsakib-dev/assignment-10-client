"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { MarketplaceSearch } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import type { MarketplaceProduct, ProductCategoryRef } from "@/types";
import { HeroAssetPreview } from "./HeroAssetPreview";

const TRUST_HIGHLIGHTS = [
  { icon: Download, label: "Instant private downloads" },
  { icon: ShieldCheck, label: "Admin-reviewed assets" },
  { icon: CheckCircle2, label: "Verified independent creators" },
] as const;

interface HeroSectionProps {
  initialCategories?: ProductCategoryRef[];
  initialProducts?: MarketplaceProduct[];
}

export function HeroSection({
  initialCategories,
  initialProducts,
}: HeroSectionProps) {
  const { data: liveCategories, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => {
      const response = await apiFetch<ProductCategoryRef[]>("/categories");
      return response.data;
    },
    initialData: initialCategories,
    staleTime: 60_000,
  });

  const popularCategories = liveCategories?.slice(0, 5) ?? [];

  return (
    <section
      aria-label="PixelMart Hero"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-20">
        {/* Left Column: Headline, Search, Quick Categories & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
          className="relative z-20 lg:col-span-7"
        >
          <Badge
            variant="outline"
            className="mb-4 h-6 rounded-full border-border bg-card px-3 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            Curated Digital Asset Marketplace
          </Badge>

          <h1 className="max-w-2xl font-heading text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-5xl">
            Build faster with digital resources made by independent creators.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Discover production-ready website templates, Figma UI kits, source
            code packages, graphics, e-books, and decks—ready for secure,
            instant download.
          </p>

          {/* Reusable Hero Search -> redirects to /explore?q=... */}
          <div className="mt-7 max-w-xl">
            <MarketplaceSearch />
          </div>

          {/* Popular Category Shortcuts */}
          {isCategoriesLoading ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Popular:
              </span>
              <Skeleton className="h-6 w-20 rounded-md" />
              <Skeleton className="h-6 w-28 rounded-md" />
              <Skeleton className="h-6 w-16 rounded-md" />
            </div>
          ) : (
            popularCategories.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Popular:
                </span>
                {popularCategories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/explore?category=${encodeURIComponent(category.slug)}`}
                    className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            )
          )}

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/explore"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-10 gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-2xs hover:bg-primary-hover",
              )}
            >
              Explore Products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/become-a-seller"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 rounded-md border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-muted",
              )}
            >
              Become a Seller
            </Link>
          </div>

          {/* Minimal Trust Strip */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-border pt-6">
            {TRUST_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Icon className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Column: Visual Preview of Digital Asset Types */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: MOTION_DURATION.reveal,
            delay: 0.08,
            ease: MOTION_EASE,
          }}
          className="lg:col-span-5"
        >
          <HeroAssetPreview initialProducts={initialProducts} />
        </motion.div>
      </div>
    </section>
  );
}
