import type { ReactNode } from "react";
import { requireRoleSession } from "@/lib/02-auth/session";
import { BuyerDashboardShell } from "./components";

export const dynamic = "force-dynamic";

export default async function BuyerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRoleSession("buyer", "/dashboard/buyer");

  return <BuyerDashboardShell user={session}>{children}</BuyerDashboardShell>;
}
