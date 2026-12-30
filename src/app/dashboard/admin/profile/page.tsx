import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileSettingsPanel } from "@/components/dashboard";
import { getServerSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { UserProfile } from "@/types";

export const metadata: Metadata = {
  title: "Admin Profile — Admin Console — PixelMart",
  description:
    "View and update your PixelMart administrator profile and photo.",
};

export default async function AdminProfilePage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin/profile");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }

  const res = await serverApiFetch<UserProfile>("/users/me", {
    requireAuth: true,
  });

  return <ProfileSettingsPanel initialProfile={res.data} />;
}
