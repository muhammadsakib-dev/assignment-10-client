import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getServerSession } from "@/lib/session";
import { AdminDashboardShell } from "./AdminDashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin");
  }

  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  return <AdminDashboardShell user={session}>{children}</AdminDashboardShell>;
}
