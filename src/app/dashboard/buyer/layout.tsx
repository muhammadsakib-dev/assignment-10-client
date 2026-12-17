import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getServerSession } from "@/lib/session";
import { BuyerDashboardShell } from "./BuyerDashboardShell";

export default async function BuyerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/login?callbackUrl=/dashboard/buyer");
  }

  if (session.accountStatus === "blocked" || session.role !== "buyer") {
    redirect("/unauthorized");
  }

  return <BuyerDashboardShell user={session}>{children}</BuyerDashboardShell>;
}
