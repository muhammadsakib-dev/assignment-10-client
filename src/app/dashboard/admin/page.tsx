import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { AdminOverviewData } from "@/types";
import { AdminOverviewClient } from "./AdminOverviewClient";

export const metadata = {
  title: "Overview — Admin Console — PixelMart",
};

export default async function AdminOverviewPage() {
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

  const response = await serverApiFetch<AdminOverviewData>("/admin/overview", {
    requireAuth: true,
  });

  return (
    <AdminOverviewClient userName={session.name} initialData={response.data} />
  );
}
