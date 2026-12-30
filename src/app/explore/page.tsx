import type { Metadata } from "next";
import { Suspense } from "react";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type {
  ApiPaginationMeta,
  MarketplaceProduct,
  ProductCategoryRef,
} from "@/types";
import {
  buildApiQueryString,
  EXPLORE_PAGE_SIZE,
  parseExploreFilters,
} from "./components";
import { ExploreClient } from "./ExploreClient";

export const metadata: Metadata = {
  title: "Explore Products — PixelMart",
  description:
    "Search, filter, and browse curated website templates, UI kits, ebooks, illustrations, icons, and software tools on PixelMart.",
};

interface ExplorePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const DEFAULT_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: EXPLORE_PAGE_SIZE,
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const resolvedParams = await searchParams;
  const initialFilters = parseExploreFilters(resolvedParams);
  const apiQuery = buildApiQueryString(initialFilters);

  const [categoriesResult, productsResult] = await Promise.all([
    serverApiFetch<ProductCategoryRef[]>("/categories", {
      revalidate: 30,
    }).catch(() => ({
      data: [] as ProductCategoryRef[],
    })),
    serverApiFetch<MarketplaceProduct[]>(`/products?${apiQuery}`),
  ]);

  return (
    <Suspense fallback={null}>
      <ExploreClient
        initialProducts={productsResult.data}
        initialMeta={productsResult.meta ?? DEFAULT_META}
        categories={categoriesResult.data}
        initialFilters={initialFilters}
      />
    </Suspense>
  );
}
