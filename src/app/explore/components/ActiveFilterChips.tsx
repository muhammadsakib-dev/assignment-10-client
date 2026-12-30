"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import type { ProductCategoryRef } from "@/types";
import type { ExploreFilters } from "./explore.filters";

interface ActiveFilterChipsProps {
  filters: ExploreFilters;
  categories: ProductCategoryRef[];
  onUpdateFilters: (patch: Partial<ExploreFilters>) => void;
  onResetAll: () => void;
}

export function ActiveFilterChips({
  filters,
  categories,
  onUpdateFilters,
  onResetAll,
}: ActiveFilterChipsProps) {
  const chips: Array<{ key: string; label: string; onClear: () => void }> = [];

  if (filters.q) {
    chips.push({
      key: "q",
      label: `Search: "${filters.q}"`,
      onClear: () => onUpdateFilters({ q: "" }),
    });
  }

  if (filters.category) {
    const matched = categories.find(
      (c) => c.slug === filters.category || c._id === filters.category,
    );
    chips.push({
      key: "category",
      label: `Category: ${matched?.name ?? filters.category}`,
      onClear: () => onUpdateFilters({ category: "" }),
    });
  }

  if (filters.minPrice || filters.maxPrice) {
    const priceLabel =
      filters.minPrice && filters.maxPrice
        ? `$${filters.minPrice}–$${filters.maxPrice}`
        : filters.minPrice
          ? `$${filters.minPrice}+`
          : `Up to $${filters.maxPrice}`;
    chips.push({
      key: "price",
      label: `Price: ${priceLabel}`,
      onClear: () => onUpdateFilters({ minPrice: "", maxPrice: "" }),
    });
  }

  if (filters.minRating) {
    chips.push({
      key: "rating",
      label: `Rating: ${filters.minRating}★+`,
      onClear: () => onUpdateFilters({ minRating: "" }),
    });
  }

  if (filters.fileType) {
    chips.push({
      key: "fileType",
      label: `Format: ${filters.fileType}`,
      onClear: () => onUpdateFilters({ fileType: "" }),
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <AnimatePresence mode="popLayout" initial={false}>
        {chips.map((chip) => (
          <motion.button
            key={chip.key}
            layout
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{
              duration: MOTION_DURATION.instant,
              ease: MOTION_EASE,
            }}
            type="button"
            onClick={chip.onClear}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <span>{chip.label}</span>
            <X className="size-3 text-muted-foreground" aria-hidden="true" />
          </motion.button>
        ))}
      </AnimatePresence>

      <button
        type="button"
        onClick={onResetAll}
        className="px-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}
