import { requireRoleSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { AdminOverviewData } from "@/types";
import { AdminOverviewClient } from "./AdminOverviewClient";

export const metadata = {
  title: "Overview — Admin Console — PixelMart",
};

export default async function AdminOverviewPage() {
  const session = await requireRoleSession("admin", "/dashboard/admin");

  const response = await serverApiFetch<AdminOverviewData>("/admin/overview", {
    requireAuth: true,
  });

  return (
    <AdminOverviewClient userName={session.name} initialData={response.data} />
  );
}
