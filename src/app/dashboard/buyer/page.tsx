import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { getServerSession } from "@/lib/02-auth/session";
import type { BuyerOverviewData } from "@/types";
import { BuyerOverviewClient } from "./BuyerOverviewClient";

export const metadata: Metadata = {
  title: "Buyer Dashboard — PixelMart",
  description:
    "View your purchases, downloads, reviews, and profile settings on PixelMart.",
};

export default async function BuyerOverviewPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/buyer");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "buyer") {
    redirect("/unauthorized");
  }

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
