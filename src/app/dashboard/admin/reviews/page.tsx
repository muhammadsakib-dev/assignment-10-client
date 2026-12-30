import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { AdminReviewRecord, ApiPaginationMeta } from "@/types";
import { AdminReviewsClient } from "./AdminReviewsClient";

export const metadata = {
  title: "Review Management — Admin Console — PixelMart",
};

const FALLBACK_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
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
