import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getServerSession } from "@/lib/session";
import { SellerDashboardShell } from "./SellerDashboardShell";

export const dynamic = "force-dynamic";

export default async function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/login?callbackUrl=/dashboard/seller");
  }

  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  if (session.role !== "seller") {
    redirect("/unauthorized");
  }

  return <SellerDashboardShell user={session}>{children}</SellerDashboardShell>;
}
