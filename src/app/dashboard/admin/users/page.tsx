import { redirect } from "next/navigation";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { getServerSession } from "@/lib/02-auth/session";
import type { AdminUserRecord, ApiPaginationMeta } from "@/types";
import { AdminUsersClient } from "./AdminUsersClient";

export const metadata = {
  title: "User Management — Admin Console — PixelMart",
};

const FALLBACK_META: ApiPaginationMeta = {
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

export default async function AdminUsersPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin/users");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  const response = await serverApiFetch<AdminUserRecord[]>(
    "/admin/users?page=1&limit=10",
    { requireAuth: true },
  );

  return (
    <AdminUsersClient
      currentUserId={session.id}
      initialUsers={response.data}
      initialMeta={response.meta ?? FALLBACK_META}
    />
  );
}
