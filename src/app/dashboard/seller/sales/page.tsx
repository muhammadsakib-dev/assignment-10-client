import type { Metadata } from "next";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { requireRoleSession } from "@/lib/02-auth/session";
import type { ApiPaginationMeta, SellerSaleRow } from "@/types";
import { SellerSalesClient } from "./SellerSalesClient";

export const metadata: Metadata = {
  title: "Sales — Seller Dashboard — PixelMart",
  description: "Review verified order sales for your digital assets.",
};

const DEFAULT_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

export default async function SellerSalesPage() {
  await requireRoleSession("seller", "/dashboard/seller/sales");

  const res = await serverApiFetch<SellerSaleRow[]>(
    "/seller/sales?page=1&limit=10",
    { requireAuth: true },
  );

  return (
    <SellerSalesClient
      initialSales={res.data}
      initialMeta={res.meta ?? DEFAULT_META}
    />
  );
}
