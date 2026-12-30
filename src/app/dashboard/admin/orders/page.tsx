import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { AdminOrderRecord, ApiPaginationMeta } from "@/types";
import { AdminOrdersClient } from "./AdminOrdersClient";

export const metadata = {
  title: "Order Management — Admin Console — PixelMart",
};

const FALLBACK_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

export default async function AdminOrdersPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin/orders");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  const response = await serverApiFetch<AdminOrderRecord[]>(
    "/admin/orders?page=1&limit=10",
    { requireAuth: true },
  );

  return (
    <AdminOrdersClient
      initialOrders={response.data}
      initialMeta={response.meta ?? FALLBACK_META}
    />
  );
}
