import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/server-api";
import { getServerSession } from "@/lib/session";
import type { SellerOverviewData } from "@/types";
import { SellerOverviewClient } from "./SellerOverviewClient";

export const metadata: Metadata = {
  title: "Seller Dashboard — PixelMart",
  description:
    "Track your digital product inventory, monthly sales, earnings, and reviews.",
};

export default async function SellerOverviewPage() {
  const [session, overviewRes] = await Promise.all([
    getServerSession(),
    serverApiFetch<SellerOverviewData>("/seller/overview", {
      requireAuth: true,
    }),
  ]);

  return (
    <SellerOverviewClient
      userId={session?.id ?? ""}
      userName={session?.name ?? "Creator"}
      initialData={overviewRes.data}
    />
  );
}
