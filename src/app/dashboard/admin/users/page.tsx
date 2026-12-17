import { redirect } from "next/navigation";
import { serverApiFetch } from "@/lib/server-api";
import { getServerSession } from "@/lib/session";
import type { AdminUserRecord, ApiPaginationMeta } from "@/types";
import { AdminUsersClient } from "./AdminUsersClient";

export const metadata = {
  title: "User Management — Admin Console — PixelMart",
};

const FALLBACK_META: ApiPaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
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
