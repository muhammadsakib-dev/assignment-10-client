"use client";

import { cn } from "cn";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";

interface MarketplaceSearchProps {
  defaultValue?: string;
  placeholder?: string;
  className?: string;
  onSearch?: (keyword: string) => void;
}

export function MarketplaceSearch({
  defaultValue = "",
  placeholder = "Search templates, UI kits, Figma, Next.js, e-books...",
  className,
  onSearch,
}: MarketplaceSearchProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(defaultValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = keyword.trim();

    if (onSearch) {
      onSearch(trimmed);
      return;
    }

    if (trimmed) {
      router.push(`/explore?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/explore");
    }
  };

  return (
    <search
      aria-label="Search digital products"
      className={cn("block w-full", className)}
    >
      <form
        onSubmit={handleSubmit}
        className="flex w-full items-center gap-2 rounded-lg border border-input bg-card p-1.5 shadow-2xs transition-all focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/20"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-2.5">
          <Search
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder={placeholder}
            aria-label="Search digital products"
            className="h-9 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {keyword.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setKeyword("");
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

        <Button
          type="submit"
          size="lg"
          className="h-9 shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:px-5"
        >
          Search
        </Button>
      </form>
    </search>
  );
}
