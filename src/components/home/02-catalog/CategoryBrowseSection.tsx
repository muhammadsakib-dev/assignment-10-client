"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Globe,
  Layers,
  LayoutGrid,
  Palette,
  Shapes,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";
import { MotionStagger, MotionStaggerItem } from "@/components/motion";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import type { ProductCategoryRef } from "@/types";

const SLUG_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  "ui-kits": LayoutGrid,
  "website-templates": Globe,
  ebooks: BookOpen,
  illustrations: Palette,
  icons: Shapes,
  "software-tools": Terminal,
};

const SKELETON_KEYS = [
  "cat-sk-1",
  "cat-sk-2",
  "cat-sk-3",
  "cat-sk-4",
  "cat-sk-5",
  "cat-sk-6",
] as const;

interface CategoryBrowseSectionProps {
  initialCategories?: ProductCategoryRef[];
}

export function CategoryBrowseSection({
  initialCategories,
}: CategoryBrowseSectionProps) {
  const { data: liveCategories, isLoading } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => {
      const response = await apiFetch<ProductCategoryRef[]>("/categories");
      return response.data;
    },
    initialData: initialCategories,
    staleTime: 60_000,
  });

  const categories = liveCategories?.slice(0, 6) ?? [];

  return (
    <section
      aria-label="Browse by category"
      className="border-b border-border bg-surface-subtle/50"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
              Categories
            </span>
            <span className="text-border" aria-hidden="true">
              /
            </span>
            <h2 className="font-heading text-sm font-semibold text-foreground sm:text-base">
              Browse by category
            </h2>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <span>View all</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {SKELETON_KEYS.map((key) => (
              <div
                key={key}
                className="flex items-center gap-3 rounded-lg border border-border bg-card/85 px-3.5 py-3"
              >
                <Skeleton className="size-8 shrink-0 rounded-md" />
                <Skeleton className="h-3.5 flex-1" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-xs text-muted-foreground">
            <span>No active categories loaded from database yet.</span>
            <Link
              href="/explore"
              className="font-medium text-primary hover:underline"
            >
              Open Explore
            </Link>
          </div>
        ) : (
          <MotionStagger className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => {
              const Icon = SLUG_ICONS[cat.slug] ?? Layers;
              return (
                <MotionStaggerItem key={cat._id}>
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{
                      duration: MOTION_DURATION.fast,
                      ease: MOTION_EASE,
                    }}
                  >
                    <Link
                      href={`/explore?category=${encodeURIComponent(cat.slug)}`}
                      className="group flex items-center gap-3 rounded-lg border border-border bg-card/85 px-3.5 py-3 transition-colors hover:border-primary/40 hover:bg-card"
                    >
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle text-primary transition-colors group-hover:border-primary/30">
                        <Icon className="size-4" aria-hidden="true" />
                      </div>
                      <span className="min-w-0 flex-1 truncate font-heading text-xs font-semibold text-foreground sm:text-[13px]">
                        {cat.name}
                      </span>
                    </Link>
                  </motion.div>
                </MotionStaggerItem>
              );
            })}
          </MotionStagger>
        )}
      </div>
    </section>
  );
}
