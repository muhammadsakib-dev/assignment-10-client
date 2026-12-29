import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { requireRoleSession } from "@/lib/02-auth/session";
import type {
  ApiPaginationMeta,
  ProductCategoryRef,
  SellerProductRecord,
} from "@/types";
import { SellerProductsClient } from "./SellerProductsClient";

export const metadata: Metadata = {
  title: "My Products — Seller Dashboard — PixelMart",
  description:
    "View, edit, archive, and track approval status of your digital products.",
};

const DEFAULT_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

export default async function SellerProductsPage() {
  await requireRoleSession("seller", "/dashboard/seller/products");

  const [productsRes, categoriesRes] = await Promise.all([
    serverApiFetch<SellerProductRecord[]>("/seller/products?page=1&limit=10", {
      requireAuth: true,
    }),
    serverApiFetch<ProductCategoryRef[]>("/categories").catch(() => ({
      data: [] as ProductCategoryRef[],
    })),
  ]);

  return (
    <SellerProductsClient
      initialProducts={productsRes.data}
      initialMeta={productsRes.meta ?? DEFAULT_META}
      categories={categoriesRes.data}
    />
  );
}
