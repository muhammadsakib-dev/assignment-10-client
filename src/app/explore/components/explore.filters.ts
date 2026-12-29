export const EXPLORE_PAGE_SIZE = 6;

export type ExploreSortOption =
  | "newest"
  | "best_selling"
  | "price_asc"
  | "price_desc";

export interface ExploreFilters {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  minRating: string;
  fileType: string;
  sort: ExploreSortOption;
  page: number;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  q: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  minRating: "",
  fileType: "",
  sort: "newest",
  page: 1,
};

const VALID_SORT_OPTIONS = new Set<ExploreSortOption>([
  "newest",
  "best_selling",
  "price_asc",
  "price_desc",
]);

type RawSearchRecord = Record<string, string | string[] | undefined>;

function readParam(
  raw: RawSearchRecord | URLSearchParams,
  key: string,
): string {
  if (raw instanceof URLSearchParams) {
    return (raw.get(key) ?? "").trim();
  }
  const value = raw[key];
  if (Array.isArray(value)) {
    return (value[0] ?? "").trim();
  }
  return typeof value === "string" ? value.trim() : "";
}

const MAX_FILTER_PRICE = 100_000;

function parseNonNegativeNumberString(
  raw: string,
  maxValue = MAX_FILTER_PRICE,
): string {
  if (!raw) return "";
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > maxValue) return "";
  return String(parsed);
}

export function parseExploreFilters(
  raw: RawSearchRecord | URLSearchParams,
): ExploreFilters {
  const q = readParam(raw, "q").slice(0, 120);
  const category = readParam(raw, "category").slice(0, 80);
  const minPrice = parseNonNegativeNumberString(readParam(raw, "minPrice"));
  let maxPrice = parseNonNegativeNumberString(readParam(raw, "maxPrice"));
  const minRatingRaw = parseNonNegativeNumberString(
    readParam(raw, "minRating"),
  );
  const minRating =
    minRatingRaw && Number(minRatingRaw) <= 5 ? minRatingRaw : "";
  const fileType = readParam(raw, "fileType").toUpperCase().slice(0, 20);

  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    maxPrice = "";
  }

  const sortRaw = readParam(raw, "sort") as ExploreSortOption;
  const sort: ExploreSortOption = VALID_SORT_OPTIONS.has(sortRaw)
    ? sortRaw
    : "newest";

  const pageParsed = Number.parseInt(readParam(raw, "page"), 10);
  const page = Number.isFinite(pageParsed) && pageParsed >= 1 ? pageParsed : 1;

  return {
    q,
    category,
    minPrice,
    maxPrice,
    minRating,
    fileType,
    sort,
    page,
  };
}

export function buildApiQueryString(filters: ExploreFilters): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", String(EXPLORE_PAGE_SIZE));
  params.set("sort", filters.sort);

  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
  if (filters.minRating) params.set("minRating", filters.minRating);
  if (filters.fileType) params.set("fileType", filters.fileType);

  return params.toString();
}

export function buildExploreUrl(filters: ExploreFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
  if (filters.minRating) params.set("minRating", filters.minRating);
  if (filters.fileType) params.set("fileType", filters.fileType);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));

  const query = params.toString();
  return query ? `/explore?${query}` : "/explore";
}

export function countActiveFilters(filters: ExploreFilters): number {
  let count = 0;
  if (filters.q) count += 1;
  if (filters.category) count += 1;
  if (filters.minPrice || filters.maxPrice) count += 1;
  if (filters.minRating) count += 1;
  if (filters.fileType) count += 1;
  return count;
}
