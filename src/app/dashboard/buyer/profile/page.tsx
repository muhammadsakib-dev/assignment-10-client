import type { Metadata } from "next";
import { ProfileSettingsPanel } from "@/components/dashboard";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { requireRoleSession } from "@/lib/02-auth/session";
import type { UserProfile } from "@/types";

export const metadata: Metadata = {
  title: "Profile & Settings — Buyer Dashboard — PixelMart",
  description:
    "View and update your PixelMart account profile, photo, and creator application status.",
};

export default async function BuyerProfilePage() {
  await requireRoleSession("buyer", "/dashboard/buyer/profile");

  const res = await serverApiFetch<UserProfile>("/users/me", {
    requireAuth: true,
  });

  return <ProfileSettingsPanel initialProfile={res.data} />;
}
