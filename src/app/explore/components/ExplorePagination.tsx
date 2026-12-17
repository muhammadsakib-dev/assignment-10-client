"use client";

import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ApiPaginationMeta } from "@/types";

interface ExplorePaginationProps {
  meta: ApiPaginationMeta;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}

function getVisiblePages(
  currentPage: number,
  totalPages: number,
): Array<number | "ellipsis-left" | "ellipsis-right"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis-left" | "ellipsis-right"> = [1];

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push("ellipsis-left");
  }
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
}

export function ExplorePagination({
  meta,
  isFetching,
  onPageChange,
}: ExplorePaginationProps) {
  const { totalCount, currentPage, totalPages, pageSize } = meta;

  if (totalCount === 0) {
    return null;
  }

  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(totalCount, currentPage * pageSize);
  const visiblePages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
      <p className="text-xs text-muted-foreground tabular-nums">
        Showing {startIndex}–{endIndex} of {totalCount} digital products
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Catalog pagination"
          className="flex flex-wrap items-center gap-1.5"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 1 || isFetching}
            onClick={() => onPageChange(currentPage - 1)}
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            Previous
          </Button>

          {visiblePages.map((entry) => {
            if (entry === "ellipsis-left" || entry === "ellipsis-right") {
              return (
                <span
                  key={entry}
                  className="px-1.5 text-xs text-muted-foreground"
                >
                  …
                </span>
              );
            }

            const isCurrent = entry === currentPage;
            return (
              <Button
                key={entry}
                type="button"
                variant={isCurrent ? "default" : "outline"}
                size="sm"
                disabled={isFetching}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => onPageChange(entry)}
                className={cn(
                  "h-8 w-8 p-0 font-mono text-xs tabular-nums",
                  isCurrent &&
                    "bg-primary text-primary-foreground hover:bg-primary-hover",
                )}
              >
                {entry}
              </Button>
            );
          })}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages || isFetching}
            onClick={() => onPageChange(currentPage + 1)}
            className="h-8 gap-1 px-2.5 text-xs"
          >
            Next
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  );
}
