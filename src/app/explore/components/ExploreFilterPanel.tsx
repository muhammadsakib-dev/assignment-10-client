"use client";

import { cn } from "cn";
import { RotateCcw, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductCategoryRef } from "@/types";
import { countActiveFilters, type ExploreFilters } from "./explore.filters";

interface ExploreFilterPanelProps {
  categories: ProductCategoryRef[];
  filters: ExploreFilters;
  onUpdateFilters: (patch: Partial<ExploreFilters>) => void;
  onResetAll: () => void;
}

const PRICE_PRESETS = [
  { label: "Any", minPrice: "", maxPrice: "" },
  { label: "Under $30", minPrice: "", maxPrice: "30" },
  { label: "$30–$50", minPrice: "30", maxPrice: "50" },
  { label: "$50+", minPrice: "50", maxPrice: "" },
] as const;

const RATING_OPTIONS = [
  { label: "Any rating", value: "" },
  { label: "4.5 & up", value: "4.5" },
  { label: "4.0 & up", value: "4" },
  { label: "3.0 & up", value: "3" },
] as const;

const FORMAT_OPTIONS = ["ZIP", "PDF", "FIG", "SVG", "PNG", "PSD"] as const;

export function ExploreFilterPanel({
  categories,
  filters,
  onUpdateFilters,
  onResetAll,
}: ExploreFilterPanelProps) {
  const [minDraft, setMinDraft] = useState(filters.minPrice);
  const [maxDraft, setMaxDraft] = useState(filters.maxPrice);
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    setMinDraft(filters.minPrice);
    setMaxDraft(filters.maxPrice);
    setPriceError(null);
  }, [filters.minPrice, filters.maxPrice]);

  const activeCount = countActiveFilters(filters);

  const handleApplyPrice = () => {
    const cleanMin = minDraft.trim();
    const cleanMax = maxDraft.trim();
    const minNum = cleanMin ? Number(cleanMin) : undefined;
    const maxNum = cleanMax ? Number(cleanMax) : undefined;

    if (
      (minNum !== undefined &&
        (!Number.isFinite(minNum) || minNum < 0 || minNum > 100_000)) ||
      (maxNum !== undefined &&
        (!Number.isFinite(maxNum) || maxNum < 0 || maxNum > 100_000))
    ) {
      setPriceError("Enter valid amounts between $0 and $100,000.");
      return;
    }

    if (minNum !== undefined && maxNum !== undefined && minNum > maxNum) {
      setPriceError("Min price cannot exceed max price.");
      return;
    }

    setPriceError(null);
    onUpdateFilters({ minPrice: cleanMin, maxPrice: cleanMax });
  };

  return (
    <div className="space-y-6">
      {/* Categories */}
      <section aria-label="Filter by category" className="space-y-2.5">
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Category
        </h2>
        <div className="space-y-1">
          <button
            type="button"
            aria-pressed={!filters.category}
            onClick={() => onUpdateFilters({ category: "" })}
            className={cn(
              "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors",
              !filters.category
                ? "bg-primary/10 font-medium text-primary"
                : "text-foreground/85 hover:bg-muted",
            )}
          >
            <span>All Categories</span>
          </button>

          {categories.map((cat) => {
            const selected =
              filters.category === cat.slug || filters.category === cat._id;
            return (
              <button
                key={cat._id}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onUpdateFilters({ category: selected ? "" : cat.slug })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors",
                  selected
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-foreground/85 hover:bg-muted",
                )}
              >
                <span className="truncate">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Price Range */}
      <section
        aria-label="Filter by price range"
        className="space-y-3 border-t border-border/70 pt-5"
      >
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Price Range (USD)
        </h2>

        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const isSelected =
              filters.minPrice === preset.minPrice &&
              filters.maxPrice === preset.maxPrice;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onUpdateFilters({
                    minPrice: preset.minPrice,
                    maxPrice: preset.maxPrice,
                  })
                }
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs transition-colors",
                  isSelected
                    ? "border-primary bg-primary/10 font-medium text-primary"
                    : "border-border bg-card text-foreground/80 hover:bg-muted",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            max={100000}
            inputMode="decimal"
            placeholder="Min $"
            aria-label="Minimum price"
            value={minDraft}
            onChange={(e) => setMinDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyPrice();
              }
            }}
            className="h-8 bg-card text-xs tabular-nums"
          />
          <Input
            type="number"
            min={0}
            max={100000}
            inputMode="decimal"
            placeholder="Max $"
            aria-label="Maximum price"
            value={maxDraft}
            onChange={(e) => setMaxDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyPrice();
              }
            }}
            className="h-8 bg-card text-xs tabular-nums"
          />
        </div>

        {priceError && <p className="text-xs text-destructive">{priceError}</p>}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleApplyPrice}
          className="h-8 w-full text-xs"
        >
          Apply Price
        </Button>
      </section>

      {/* Minimum Rating */}
      <section
        aria-label="Filter by minimum rating"
        className="space-y-2.5 border-t border-border/70 pt-5"
      >
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Minimum Rating
        </h2>
        <div className="space-y-1">
          {RATING_OPTIONS.map((option) => {
            const selected = filters.minRating === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => onUpdateFilters({ minRating: option.value })}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors",
                  selected
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-foreground/85 hover:bg-muted",
                )}
              >
                {option.value ? (
                  <Star
                    className="size-3.5 fill-warning text-warning"
                    aria-hidden="true"
                  />
                ) : (
                  <Star
                    className="size-3.5 text-muted-foreground/50"
                    aria-hidden="true"
                  />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* File Format */}
      <section
        aria-label="Filter by file format"
        className="space-y-2.5 border-t border-border/70 pt-5"
      >
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          File Format
        </h2>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={!filters.fileType}
            onClick={() => onUpdateFilters({ fileType: "" })}
            className={cn(
              "rounded-md border px-2.5 py-1 font-mono text-[11px] uppercase transition-colors",
              !filters.fileType
                ? "border-primary bg-primary/10 font-semibold text-primary"
                : "border-border bg-card text-foreground/80 hover:bg-muted",
            )}
          >
            All
          </button>
          {FORMAT_OPTIONS.map((fmt) => {
            const selected = filters.fileType === fmt;
            return (
              <button
                key={fmt}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onUpdateFilters({ fileType: selected ? "" : fmt })
                }
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono text-[11px] uppercase transition-colors",
                  selected
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-card text-foreground/80 hover:bg-muted",
                )}
              >
                {fmt}
              </button>
            );
          })}
        </div>
      </section>

      {activeCount > 0 && (
        <div className="border-t border-border/70 pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetAll}
            className="h-9 w-full gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset All Filters ({activeCount})
          </Button>
        </div>
      )}
    </div>
  );
}
