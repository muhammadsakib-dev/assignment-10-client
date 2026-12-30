import type { Metadata } from "next";
import { requireRoleSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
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
