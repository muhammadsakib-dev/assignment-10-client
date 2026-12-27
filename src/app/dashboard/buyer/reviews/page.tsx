import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/server-api";
import { requireRoleSession } from "@/lib/session";
import type { BuyerReviewsData } from "@/types";
import { BuyerReviewsClient } from "./BuyerReviewsClient";

export const metadata: Metadata = {
  title: "My Reviews — Buyer Dashboard — PixelMart",
  description:
    "Manage your verified digital asset reviews and review new purchases.",
};

export default async function BuyerReviewsPage() {
  await requireRoleSession("buyer", "/dashboard/buyer/reviews");

  const res = await serverApiFetch<BuyerReviewsData>("/buyer/reviews", {
    requireAuth: true,
  });

  return <BuyerReviewsClient initialData={res.data} />;
}
