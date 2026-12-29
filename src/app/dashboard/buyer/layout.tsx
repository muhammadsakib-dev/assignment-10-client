import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getServerSession } from "@/lib/02-auth/session";
import { BuyerDashboardShell } from "./components";

export const dynamic = "force-dynamic";

export default async function BuyerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/login?callbackUrl=/dashboard/buyer");
  }

  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  if (session.role !== "buyer") {
    redirect("/unauthorized");
  }

  return <BuyerDashboardShell user={session}>{children}</BuyerDashboardShell>;
}
