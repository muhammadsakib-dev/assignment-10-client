import { redirect } from "next/navigation";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { getServerSession } from "@/lib/02-auth/session";
import type { AdminPaymentRecord, ApiPaginationMeta } from "@/types";
import { AdminPaymentsClient } from "./AdminPaymentsClient";

export const metadata = {
  title: "Payment Management — Admin Console — PixelMart",
};

const FALLBACK_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

export default async function AdminPaymentsPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin/payments");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  const response = await serverApiFetch<AdminPaymentRecord[]>(
    "/admin/payments?page=1&limit=10",
    { requireAuth: true },
  );

  return (
    <AdminPaymentsClient
      initialPayments={response.data}
      initialMeta={response.meta ?? FALLBACK_META}
    />
  );
}
