import type { Metadata } from "next";
import { ProfileSettingsPanel } from "@/components/dashboard";
import { serverApiFetch } from "@/lib/server-api";
import { requireRoleSession } from "@/lib/session";
import type { SellerProductRecord, UserProfile } from "@/types";
import { SellerApprovedListings } from "./SellerApprovedListings";
import { SellerVerificationCard } from "./SellerVerificationCard";

export const metadata: Metadata = {
  title: "Profile & Verification — Seller Dashboard — PixelMart",
  description:
    "Manage your creator profile, contact info, public storefront link, approved products, and Seller verification badge.",
};

export default async function SellerProfilePage() {
  await requireRoleSession("seller", "/dashboard/seller/profile");

  const [profileRes, approvedRes] = await Promise.all([
    serverApiFetch<UserProfile>("/users/me", {
      requireAuth: true,
    }),
    serverApiFetch<SellerProductRecord[]>(
      "/seller/products?status=approved&page=1&limit=6",
      { requireAuth: true },
    ).catch(() => ({
      data: [] as SellerProductRecord[],
      meta: undefined,
    })),
  ]);

  const profile = profileRes.data;
  const approvedProducts = approvedRes.data;
  const totalApprovedCount =
    approvedRes.meta?.totalCount ?? approvedProducts.length;

  return (
    <div className="space-y-6">
      <ProfileSettingsPanel initialProfile={profile} />
      <SellerVerificationCard initialProfile={profile} />
      <SellerApprovedListings
        profile={profile}
        approvedProducts={approvedProducts}
        totalApprovedCount={totalApprovedCount}
      />
    </div>
  );
}
