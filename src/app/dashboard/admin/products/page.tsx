import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { AdminProductRecord, ApiPaginationMeta } from "@/types";
import { AdminProductsClient } from "./AdminProductsClient";

export const metadata = {
  title: "Product Management — Admin Console — PixelMart",
};

const FALLBACK_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

export default async function AdminProductsPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin/products");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  const response = await serverApiFetch<AdminProductRecord[]>(
    "/admin/products?page=1&limit=10",
    { requireAuth: true },
  );

  return (
    <AdminProductsClient
      initialProducts={response.data}
      initialMeta={response.meta ?? FALLBACK_META}
    />
  );
}
