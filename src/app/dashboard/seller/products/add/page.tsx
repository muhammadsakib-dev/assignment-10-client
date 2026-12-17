import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/server-api";
import type { ProductCategoryRef } from "@/types";
import { AddProductClient } from "./AddProductClient";

export const metadata: Metadata = {
  title: "Add Product — Seller Dashboard — PixelMart",
  description: "Submit a new digital product for Admin approval on PixelMart.",
};

export default async function SellerAddProductPage() {
  const categoriesRes = await serverApiFetch<ProductCategoryRef[]>(
    "/categories",
  ).catch(() => ({ data: [] as ProductCategoryRef[] }));

  return <AddProductClient categories={categoriesRes.data} />;
}
