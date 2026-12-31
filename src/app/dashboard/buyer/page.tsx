import type { Metadata } from "next";
import { requireRoleSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { BuyerOverviewData } from "@/types";
import { BuyerOverviewClient } from "./BuyerOverviewClient";

export const metadata: Metadata = {
  title: "Buyer Dashboard — PixelMart",
  description:
    "View your purchases, downloads, reviews, and profile settings on PixelMart.",
};

export default async function BuyerOverviewPage() {
  const session = await requireRoleSession("buyer", "/dashboard/buyer");

  const overviewRes = await serverApiFetch<BuyerOverviewData>(
    "/buyer/overview",
    { requireAuth: true },
  );

  return (
    <BuyerOverviewClient
      userName={session.name}
      initialData={overviewRes.data}
    />
  );
}
