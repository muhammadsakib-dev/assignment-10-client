"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Loader2,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  MarketplaceSearch,
  ProductCard,
  ProductCardSkeleton,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { apiFetch } from "@/lib/03-api/api";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";
import type {
  ApiPaginationMeta,
  MarketplaceProduct,
  ProductCategoryRef,
} from "@/types";
import {
  ActiveFilterChips,
  buildApiQueryString,
  buildExploreUrl,
  countActiveFilters,
  DEFAULT_EXPLORE_FILTERS,
  EXPLORE_PAGE_SIZE,
  ExploreFilterPanel,
  type ExploreFilters,
  ExplorePagination,
  type ExploreSortOption,
  parseExploreFilters,
} from "./components";

interface ExploreClientProps {
  initialProducts: MarketplaceProduct[];
  initialMeta: ApiPaginationMeta;
  categories: ProductCategoryRef[];
  initialFilters: ExploreFilters;
}

const FALLBACK_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: EXPLORE_PAGE_SIZE,
};

export function ExploreClient({
  initialProducts,
  initialMeta,
  categories,
  initialFilters,
}: ExploreClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filters = parseExploreFilters(searchParams);
  const initialApiQuery = buildApiQueryString(initialFilters);
  const apiQuery = buildApiQueryString(filters);

  const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } =
    useQuery({
      queryKey: ["explore", "products", apiQuery],
      queryFn: async () =>
        apiFetch<MarketplaceProduct[]>(`/products?${apiQuery}`),
      initialData:
        apiQuery === initialApiQuery
          ? { data: initialProducts, meta: initialMeta }
          : undefined,
      placeholderData: keepPreviousData,
      staleTime: 30_000,
    });

  const products = data?.data ?? [];
  const meta = data?.meta ?? FALLBACK_META;
  const activeFilterCount = countActiveFilters(filters);

  const updateFilters = (patch: Partial<ExploreFilters>) => {
    const next: ExploreFilters = {
      ...filters,
      ...patch,
      page: patch.page ?? 1,
    };
    router.push(buildExploreUrl(next), { scroll: false });
    setMobileFilterOpen(false);
  };

  const resetAllFilters = () => {
    router.push(buildExploreUrl(DEFAULT_EXPLORE_FILTERS), { scroll: false });
    setMobileFilterOpen(false);
  };

  const handlePageChange = (nextPage: number) => {
    const next: ExploreFilters = { ...filters, page: nextPage };
    router.push(buildExploreUrl(next), { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main>
      {/* Editorial Catalog Header Band */}
      <section className="relative z-20 border-b border-border bg-surface-subtle/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
                PixelMart Catalog
              </p>
              <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
                Explore Digital Products
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Browse curated website templates, UI kits, ebooks,
                illustrations, icon packs, and software tools built by
                independent creators.
              </p>
            </div>

            <div className="w-full lg:max-w-md">
              <MarketplaceSearch
                key={filters.q}
                defaultValue={filters.q}
                onSearch={(keyword) => updateFilters({ q: keyword })}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main 12-Column Filter + Catalog Workspace */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside
            aria-label="Catalog filters"
            className="hidden rounded-lg border border-border bg-card p-5 lg:sticky lg:top-24 lg:col-span-3 lg:block"
          >
            <ExploreFilterPanel
              categories={categories}
              filters={filters}
              onUpdateFilters={updateFilters}
              onResetAll={resetAllFilters}
            />
          </aside>

          {/* Mobile / Tablet Slide-Over Filter Drawer */}
          <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
            <SheetContent
              side="left"
              className="flex w-80 flex-col gap-0 overflow-y-auto p-5"
            >
              <SheetHeader className="border-b border-border px-0 pt-0 pb-4 pr-8">
                <SheetTitle className="font-heading text-base font-semibold">
                  Filter Products
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Refine results by category, price range, rating, or format.
                </SheetDescription>
              </SheetHeader>
              <div className="pt-5">
                <ExploreFilterPanel
                  categories={categories}
                  filters={filters}
                  onUpdateFilters={updateFilters}
                  onResetAll={resetAllFilters}
                />
              </div>
            </SheetContent>
          </Sheet>

          {/* Right Catalog Grid Area */}
          <div className="space-y-6 lg:col-span-9">
            {/* Toolbar: Mobile Filter Trigger + Count + Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileFilterOpen(true)}
                  className="h-8 gap-1.5 text-xs lg:hidden"
                >
                  <SlidersHorizontal
                    className="size-3.5 text-primary"
                    aria-hidden="true"
                  />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="inline-flex size-4 items-center justify-center rounded-full bg-primary font-mono text-[10px] font-semibold text-primary-foreground">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>

                <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                  <span>
                    <strong className="font-semibold text-foreground">
                      {meta.totalCount}
                    </strong>{" "}
                    {meta.totalCount === 1 ? "product" : "products"} found
                  </span>
                  {isFetching && (
                    <Loader2
                      className="size-3.5 animate-spin text-primary"
                      aria-label="Updating results"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="explore-sort-select"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Sort:
                </label>
                <NativeSelect
                  id="explore-sort-select"
                  size="sm"
                  aria-label="Sort digital products"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({
                      sort: e.target.value as ExploreSortOption,
                    })
                  }
                  className="bg-card"
                >
                  <NativeSelectOption value="newest">Newest</NativeSelectOption>
                  <NativeSelectOption value="best_selling">
                    Best Selling
                  </NativeSelectOption>
                  <NativeSelectOption value="price_asc">
                    Price: Low to High
                  </NativeSelectOption>
                  <NativeSelectOption value="price_desc">
                    Price: High to Low
                  </NativeSelectOption>
                </NativeSelect>
              </div>
            </div>

            {/* Active Filter Chips */}
            <ActiveFilterChips
              filters={filters}
              categories={categories}
              onUpdateFilters={updateFilters}
              onResetAll={resetAllFilters}
            />

            {isError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive-subtle px-4 py-3 text-xs text-foreground"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className="size-4 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <span>
                    Unable to load products right now. Please try again.
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void refetch()}
                  className="h-8 gap-1.5 bg-card text-xs"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            )}

            {/* Product Grid (6 items per page) */}
            {isLoading && products.length === 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: EXPLORE_PAGE_SIZE }).map((_, idx) => (
                  <ProductCardSkeleton
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed placeholder skeleton slots
                    key={idx}
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-16 text-center">
                <SearchX
                  className="size-8 text-muted-foreground/60"
                  aria-hidden="true"
                />
                <h2 className="mt-4 font-heading text-base font-semibold text-foreground">
                  No matching digital products
                </h2>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Try adjusting your search keywords, widening the price range,
                  or clearing one of your active filters.
                </p>
                {activeFilterCount > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetAllFilters}
                    className="mt-5 h-9 bg-card"
                  >
                    Reset all filters
                  </Button>
                )}
              </div>
            ) : (
              <motion.div
                key={apiQuery}
                initial={{ opacity: 0.7 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: MOTION_DURATION.fast,
                  ease: MOTION_EASE,
                }}
                className={cn(
                  "grid grid-cols-1 gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3",
                  isPlaceholderData && isFetching && "opacity-60",
                )}
              >
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </motion.div>
            )}

            {/* Backend Numbered Pagination */}
            <ExplorePagination
              meta={meta}
              isFetching={isFetching}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
