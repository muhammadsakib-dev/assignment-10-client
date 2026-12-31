import type { ReactNode } from "react";
import { requireRoleSession } from "@/lib/02-auth/session";
import { SellerDashboardShell } from "./components";

export const dynamic = "force-dynamic";

export default async function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRoleSession("seller", "/dashboard/seller");

  return <SellerDashboardShell user={session}>{children}</SellerDashboardShell>;
}
