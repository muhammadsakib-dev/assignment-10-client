import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { requireRoleSession } from "@/lib/02-auth/session";
import type { SellerEarningsData } from "@/types";
import { SellerEarningsClient } from "./SellerEarningsClient";

export const metadata: Metadata = {
  title: "Earnings — Seller Dashboard — PixelMart",
  description:
    "View gross sales, 10% platform commission, and 90% net earnings.",
};

export default async function SellerEarningsPage() {
  await requireRoleSession("seller", "/dashboard/seller/earnings");

  const res = await serverApiFetch<SellerEarningsData>("/seller/earnings", {
    requireAuth: true,
  });

  return <SellerEarningsClient initialData={res.data} />;
}
