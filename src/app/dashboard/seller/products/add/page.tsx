import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { requireRoleSession } from "@/lib/02-auth/session";
import type { ProductCategoryRef } from "@/types";
import { AddProductClient } from "./AddProductClient";

export const metadata: Metadata = {
  title: "Add Product — Seller Dashboard — PixelMart",
  description: "Submit a new digital product for Admin approval on PixelMart.",
};

export default async function SellerAddProductPage() {
  await requireRoleSession("seller", "/dashboard/seller/products/add");

  const categoriesRes = await serverApiFetch<ProductCategoryRef[]>(
    "/categories",
  ).catch(() => ({ data: [] as ProductCategoryRef[] }));

  return <AddProductClient categories={categoriesRes.data} />;
}
