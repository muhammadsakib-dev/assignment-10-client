"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks";
import { apiFetch } from "@/lib/03-api/api";
import { dropdownVariants } from "@/lib/05-motion";
import type { MarketplaceProduct } from "@/types";
import { MarketplaceSearchDropdown } from "./MarketplaceSearchDropdown";

export interface MarketplaceSearchProps {
  defaultValue?: string;
  placeholder?: string;
  variant?: "default" | "compact";
  dropdownAlign?: "left" | "right";
  className?: string;
  onSearch?: (keyword: string) => void;
  onNavigate?: () => void;
}

function rankTitleMatches(
  items: MarketplaceProduct[],
  query: string,
): MarketplaceProduct[] {
  const lowerQuery = query.trim().toLowerCase();
  if (!lowerQuery) return items.slice(0, 5);

  const scored = items.map((item, originalIndex) => {
    const lowerName = item.name.toLowerCase();
    const tier = lowerName.startsWith(lowerQuery)
      ? 0
      : lowerName.includes(lowerQuery)
        ? 1
        : 2;
    return { item, tier, originalIndex };
  });

  scored.sort((a, b) => a.tier - b.tier || a.originalIndex - b.originalIndex);
  return scored.slice(0, 5).map((entry) => entry.item);
}

export function MarketplaceSearch({
  defaultValue = "",
  placeholder = "Search products...",
  variant = "default",
  dropdownAlign = "left",
  className,
  onSearch,
  onNavigate,
}: MarketplaceSearchProps) {
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [keyword, setKeyword] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmedKeyword = keyword.trim();
  const debouncedQuery = useDebouncedValue(trimmedKeyword, 180);
  const showDropdown = isOpen && trimmedKeyword.length >= 1;

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", "search-suggestions", debouncedQuery],
    queryFn: async () =>
      apiFetch<MarketplaceProduct[]>(
        `/products/suggestions?q=${encodeURIComponent(debouncedQuery)}&limit=5`,
      ),
    enabled: isOpen && debouncedQuery.length >= 1,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const suggestions = useMemo(() => {
    const rawItems = data?.data ?? [];
    return rankTitleMatches(rawItems, debouncedQuery);
  }, [data?.data, debouncedQuery]);

  const totalCount = data?.meta?.totalCount ?? suggestions.length;
  const maxOptionIndex = suggestions.length > 0 ? suggestions.length : -1;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const triggerFullSearch = (rawQuery: string) => {
    const cleaned = rawQuery.trim();
    setIsOpen(false);
    setActiveIndex(-1);
    onNavigate?.();

    if (onSearch) {
      onSearch(cleaned);
      return;
    }

    if (cleaned) {
      router.push(`/explore?q=${encodeURIComponent(cleaned)}`);
    } else {
      router.push("/explore");
    }
  };

  const handleSelectProduct = (product: MarketplaceProduct) => {
    setIsOpen(false);
    setActiveIndex(-1);
    onNavigate?.();
    router.push(`/products/${product._id}`);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    triggerFullSearch(keyword);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      if (trimmedKeyword.length === 0) return;
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      }
      if (maxOptionIndex >= 0) {
        setActiveIndex((prev) => (prev < maxOptionIndex ? prev + 1 : 0));
      }
      return;
    }

    if (event.key === "ArrowUp") {
      if (!showDropdown || maxOptionIndex < 0) return;
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? -1 : prev - 1));
      return;
    }

    if (event.key === "Enter" && showDropdown && activeIndex >= 0) {
      if (activeIndex < suggestions.length) {
        event.preventDefault();
        handleSelectProduct(suggestions[activeIndex]);
        return;
      }
      if (activeIndex === suggestions.length) {
        event.preventDefault();
        triggerFullSearch(keyword);
      }
    }
  };

  const activeDescendantId =
    showDropdown && activeIndex >= 0 && activeIndex <= maxOptionIndex
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  const isCompact = variant === "compact";

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <search aria-label="Search digital products" className="block w-full">
        <form
          onSubmit={handleSubmit}
          className={cn(
            "flex w-full items-center bg-card shadow-2xs transition-all",
            isCompact
              ? "h-9 gap-1.5 rounded-md border border-input px-2.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20"
              : "gap-2 rounded-lg border border-input p-1.5 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/20",
          )}
        >
          <div
            className={cn(
              "flex min-w-0 flex-1 items-center",
              isCompact ? "gap-2" : "gap-2.5 pl-2.5",
            )}
          >
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="text"
              name="q"
              value={keyword}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showDropdown}
              aria-controls={listboxId}
              aria-activedescendant={activeDescendantId}
              aria-label="Search digital products"
              placeholder={placeholder}
              onFocus={() => {
                if (trimmedKeyword.length >= 1) {
                  setIsOpen(true);
                }
              }}
              onChange={(event) => {
                const nextValue = event.target.value;
                setKeyword(nextValue);
                setActiveIndex(-1);
                setIsOpen(nextValue.trim().length >= 1);
              }}
              onKeyDown={handleKeyDown}
              className={cn(
                "w-full min-w-0 bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
                isCompact ? "h-full text-xs sm:text-sm" : "h-9 text-sm",
              )}
            />

            {isFetching && trimmedKeyword.length > 0 && (
              <Loader2
                className="size-3.5 shrink-0 animate-spin text-muted-foreground"
                aria-hidden="true"
              />
            )}

            {keyword.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setKeyword("");
                  setIsOpen(false);
                  setActiveIndex(-1);
                  if (onSearch) {
                    onSearch("");
                  }
                }}
                aria-label="Clear search"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {!isCompact && (
            <Button
              type="submit"
              size="lg"
              className="h-9 shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:px-5"
            >
              Search
            </Button>
          )}
        </form>
      </search>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            key="search-dropdown"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-50"
          >
            <MarketplaceSearchDropdown
              listboxId={listboxId}
              query={trimmedKeyword}
              products={suggestions}
              totalCount={totalCount}
              isLoading={
                isLoading || (isFetching && debouncedQuery !== trimmedKeyword)
              }
              activeIndex={activeIndex}
              dropdownAlign={dropdownAlign}
              className={
                isCompact && dropdownAlign === "right"
                  ? "min-w-[280px] sm:min-w-[320px]"
                  : undefined
              }
              onHoverIndex={setActiveIndex}
              onSelectProduct={handleSelectProduct}
              onViewAll={() => triggerFullSearch(keyword)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
