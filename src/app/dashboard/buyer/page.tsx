import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/server-api";
import { getServerSession } from "@/lib/session";
import type { BuyerOverviewData } from "@/types";
import { BuyerOverviewClient } from "./BuyerOverviewClient";

export const metadata: Metadata = {
  title: "Buyer Dashboard — PixelMart",
  description:
    "View your purchases, downloads, reviews, and profile settings on PixelMart.",
};

export default async function BuyerOverviewPage() {
  const [session, overviewRes] = await Promise.all([
    getServerSession(),
    serverApiFetch<BuyerOverviewData>("/buyer/overview", {
      requireAuth: true,
    }),
  ]);

  return (
    <BuyerOverviewClient
      userName={session?.name ?? "Buyer"}
      initialData={overviewRes.data}
    />
  );
}
