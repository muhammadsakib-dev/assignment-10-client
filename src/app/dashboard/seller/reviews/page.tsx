import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { requireRoleSession } from "@/lib/02-auth/session";
import type { SellerProductRecord, SellerReviewItem } from "@/types";
import { SellerReviewsClient } from "./SellerReviewsClient";

export const metadata: Metadata = {
  title: "Customer Reviews — Seller Dashboard — PixelMart",
  description:
    "Inspect customer ratings and feedback for your published digital assets.",
};

export default async function SellerReviewsPage() {
  await requireRoleSession("seller", "/dashboard/seller/reviews");

  const [reviewsRes, productsRes] = await Promise.all([
    serverApiFetch<SellerReviewItem[]>("/seller/reviews", {
      requireAuth: true,
    }),
    serverApiFetch<SellerProductRecord[]>("/seller/products?page=1&limit=50", {
      requireAuth: true,
    }).catch(() => ({ data: [] as SellerProductRecord[] })),
  ]);

  return (
    <SellerReviewsClient
      initialReviews={reviewsRes.data}
      products={productsRes.data}
    />
  );
}
