import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { UserProfile } from "@/types";
import { BecomeSellerClient } from "./BecomeSellerClient";

export const metadata: Metadata = {
  title: "Become a Seller — PixelMart",
  description:
    "Apply to launch your digital creator storefront and earn 90% revenue share on PixelMart.",
};

export default async function BecomeSellerPage() {
  const session = await getServerSession();
  if (!session) {
    return <BecomeSellerClient initialProfile={null} />;
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  const profileRes = await serverApiFetch<UserProfile>("/users/me", {
    requireAuth: true,
  });

  return <BecomeSellerClient initialProfile={profileRes.data} />;
}
