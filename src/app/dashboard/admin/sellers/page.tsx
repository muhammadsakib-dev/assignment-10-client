import { redirect } from "next/navigation";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { getServerSession } from "@/lib/02-auth/session";
import type {
  AdminSellerApplicationRecord,
  AdminSellerVerificationRecord,
} from "@/types";
import { AdminSellersClient } from "./AdminSellersClient";

export const metadata = {
  title: "Sellers & Applications — Admin Console — PixelMart",
};

export default async function AdminSellersPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin/sellers");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  const [applicationsRes, verificationsRes] = await Promise.all([
    serverApiFetch<AdminSellerApplicationRecord[]>(
      "/admin/seller-applications?status=pending",
      { requireAuth: true },
    ),
    serverApiFetch<AdminSellerVerificationRecord[]>(
      "/admin/seller-verifications?status=pending",
      { requireAuth: true },
    ),
  ]);

  return (
    <AdminSellersClient
      initialApplications={applicationsRes.data}
      initialVerifications={verificationsRes.data}
    />
  );
}
