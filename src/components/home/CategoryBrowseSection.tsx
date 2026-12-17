"use client";

import { useQuery } from "@tanstack/react-query";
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
import { apiFetch } from "@/lib/api";
import type { ProductCategoryRef } from "@/types";

interface CategoryTile {
  slug: string;
  name: string;
}

const PREFERRED_SLUGS = [
  "ui-kits",
  "website-templates",
  "ebooks",
  "illustrations",
  "icons",
  "software-tools",
] as const;

const FALLBACK_CATEGORIES: readonly CategoryTile[] = [
  { slug: "ui-kits", name: "UI Kits" },
  { slug: "website-templates", name: "Website Templates" },
  { slug: "ebooks", name: "eBooks" },
  { slug: "illustrations", name: "Illustrations" },
  { slug: "icons", name: "Icons" },
  { slug: "software-tools", name: "Software Tools" },
];

const SLUG_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  "ui-kits": LayoutGrid,
  "website-templates": Globe,
  ebooks: BookOpen,
  illustrations: Palette,
  icons: Shapes,
  "software-tools": Terminal,
};

export function CategoryBrowseSection() {
  const { data: liveCategories } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => {
      const response = await apiFetch<ProductCategoryRef[]>("/categories");
      return response.data;
    },
    staleTime: 60_000,
  });

  const categories: readonly CategoryTile[] = (() => {
    if (!liveCategories || liveCategories.length === 0) {
      return FALLBACK_CATEGORIES;
    }

    const bySlug = new Map(liveCategories.map((cat) => [cat.slug, cat]));
    const prioritized: CategoryTile[] = [];

    for (const slug of PREFERRED_SLUGS) {
      const found = bySlug.get(slug);
      if (found) {
        prioritized.push({ slug: found.slug, name: found.name });
      }
    }

    for (const cat of liveCategories) {
      if (prioritized.length >= 6) break;
      if (!prioritized.some((item) => item.slug === cat.slug)) {
        prioritized.push({ slug: cat.slug, name: cat.name });
      }
    }

    return prioritized.slice(0, 6);
  })();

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

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const Icon = SLUG_ICONS[cat.slug] ?? Layers;
            return (
              <Link
                key={cat.slug}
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
