import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { requireRoleSession } from "@/lib/02-auth/session";
import type { ApiPaginationMeta, BuyerOrder } from "@/types";
import { BuyerPurchasesClient } from "./BuyerPurchasesClient";

export const metadata: Metadata = {
  title: "My Purchases — Buyer Dashboard — PixelMart",
  description: "View your order history and download purchased digital files.",
};

const DEFAULT_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

export default async function BuyerPurchasesPage() {
  await requireRoleSession("buyer", "/dashboard/buyer/purchases");

  const res = await serverApiFetch<BuyerOrder[]>(
    "/buyer/orders?page=1&limit=10",
    { requireAuth: true },
  );

  return (
    <BuyerPurchasesClient
      initialOrders={res.data}
      initialMeta={res.meta ?? DEFAULT_META}
    />
  );
}
