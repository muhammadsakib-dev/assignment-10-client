import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/server-api";
import type { SellerEarningsData } from "@/types";
import { SellerEarningsClient } from "./SellerEarningsClient";

export const metadata: Metadata = {
  title: "Earnings — Seller Dashboard — PixelMart",
  description:
    "View gross sales, 10% platform commission, and 90% net earnings.",
};

export default async function SellerEarningsPage() {
  const res = await serverApiFetch<SellerEarningsData>("/seller/earnings", {
    requireAuth: true,
  });

  return <SellerEarningsClient initialData={res.data} />;
}
