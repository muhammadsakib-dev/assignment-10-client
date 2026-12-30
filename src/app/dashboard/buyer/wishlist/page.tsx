import type { Metadata } from "next";
import { requireRoleSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { MarketplaceProduct } from "@/types";
import { BuyerWishlistClient } from "./BuyerWishlistClient";

export const metadata: Metadata = {
  title: "Saved Wishlist — Buyer Dashboard — PixelMart",
  description: "View and manage your saved digital products on PixelMart.",
};

export default async function BuyerWishlistPage() {
  await requireRoleSession("buyer", "/dashboard/buyer/wishlist");

  const res = await serverApiFetch<MarketplaceProduct[]>("/buyer/wishlist", {
    requireAuth: true,
  });

  return <BuyerWishlistClient initialItems={res.data} />;
}
