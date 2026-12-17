import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProfileSettingsPanel } from "@/components/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { serverApiFetch } from "@/lib/server-api";
import type { UserProfile } from "@/types";
import { SellerVerificationCard } from "./SellerVerificationCard";

export const metadata: Metadata = {
  title: "Profile & Verification — Seller Dashboard — PixelMart",
  description:
    "Manage your creator profile, contact info, public storefront link, and Seller verification badge.",
};

export default async function SellerProfilePage() {
  const res = await serverApiFetch<UserProfile>("/users/me", {
    requireAuth: true,
  });
  const profile = res.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle/50 px-5 py-4">
        <div>
          <p className="font-heading text-sm font-semibold text-foreground">
            Public Creator Storefront
          </p>
          <p className="text-xs text-muted-foreground">
            Preview how buyers see your store name, verified badge, bio, and
            approved assets.
          </p>
        </div>
        <Link
          href={`/creators/${profile._id}`}
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "h-9 gap-1.5 bg-card text-xs",
          })}
        >
          View Public Storefront
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ProfileSettingsPanel initialProfile={profile} />
      <SellerVerificationCard initialProfile={profile} />
    </div>
  );
}
