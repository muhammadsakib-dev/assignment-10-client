import { redirect } from "next/navigation";
import { serverApiFetch } from "@/lib/server-api";
import { getServerSession } from "@/lib/session";
import type { AdminReviewRecord, ApiPaginationMeta } from "@/types";
import { AdminReviewsClient } from "./AdminReviewsClient";

export const metadata = {
  title: "Review Management — Admin Console — PixelMart",
};

const FALLBACK_META: ApiPaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

export default async function AdminReviewsPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin/reviews");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  const response = await serverApiFetch<AdminReviewRecord[]>(
    "/admin/reviews?page=1&limit=10",
    { requireAuth: true },
  );

  return (
    <AdminReviewsClient
      initialReviews={response.data}
      initialMeta={response.meta ?? FALLBACK_META}
    />
  );
}
