import type { ReactNode } from "react";
import { requireRoleSession } from "@/lib/02-auth/session";
import { AdminDashboardShell } from "./components";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRoleSession("admin", "/dashboard/admin");

  return <AdminDashboardShell user={session}>{children}</AdminDashboardShell>;
}
