import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { SellerOverviewData } from "@/types";
import { SellerOverviewClient } from "./SellerOverviewClient";

export const metadata: Metadata = {
  title: "Seller Dashboard — PixelMart",
  description:
    "Track your digital product inventory, monthly sales, earnings, and reviews.",
};

export default async function SellerOverviewPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/seller");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "seller") {
    redirect("/unauthorized");
  }

  const overviewRes = await serverApiFetch<SellerOverviewData>(
    "/seller/overview",
    { requireAuth: true },
  );

  return (
    <SellerOverviewClient
      userId={session.id}
      userName={session.name}
      initialData={overviewRes.data}
    />
  );
}
