"use client";

import { Calendar, Mail, Phone, Store, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { UserProfile } from "@/types";
import { StatusBadge } from "./StatusBadge";

function isRenderableHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

interface ProfileAccountSummaryProps {
  profile: UserProfile;
  previewAvatar: string;
  previewName: string;
}

function formatMemberDate(dateInput?: string): string {
  if (!dateInput) return "Recently joined";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "Recently joined";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function ProfileAccountSummary({
  profile,
  previewAvatar,
  previewName,
}: ProfileAccountSummaryProps) {
  const [failedAvatarSrc, setFailedAvatarSrc] = useState<string | null>(null);
  const sellerAppStatus = profile.sellerApplication?.status ?? "none";
  const trimmedAvatar = previewAvatar.trim();
  const canRenderAvatar =
    trimmedAvatar.length > 0 &&
    isRenderableHttpUrl(trimmedAvatar) &&
    failedAvatarSrc !== trimmedAvatar;

  return (
    <div className="space-y-5 lg:col-span-4">
      <section
        aria-label="Profile overview"
        className="rounded-lg border border-border bg-card p-6"
      >
        <div className="flex flex-col items-center text-center">
          <div className="relative flex size-20 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-subtle">
            {canRenderAvatar ? (
              <Image
                src={trimmedAvatar}
                alt={previewName}
                fill
                unoptimized
                sizes="80px"
                onError={() => setFailedAvatarSrc(trimmedAvatar)}
                className="object-cover"
              />
            ) : (
              <User
                className="size-8 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </div>

          <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
            {previewName}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {profile.email}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-sm border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground">
              {profile.role}
            </span>
            <StatusBadge status={profile.accountStatus} />
          </div>
        </div>

        <dl className="mt-6 space-y-3 border-t border-border/70 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Mail className="size-3.5" aria-hidden="true" />
              <span>Email</span>
            </dt>
            <dd className="truncate font-medium text-foreground">
              {profile.email}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Phone className="size-3.5" aria-hidden="true" />
              <span>Phone</span>
            </dt>
            <dd className="font-medium text-foreground">
              {profile.phone?.trim() || "Not provided"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="size-3.5" aria-hidden="true" />
              <span>Member since</span>
            </dt>
            <dd className="font-medium text-foreground">
              {formatMemberDate(profile.createdAt)}
            </dd>
          </div>
        </dl>

        {profile.bio && (
          <div className="mt-4 border-t border-border/70 pt-4">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Bio
            </p>
            <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
              {profile.bio}
            </p>
          </div>
        )}
      </section>

      {/* Seller Application Status for Buyers */}
      {profile.role === "buyer" && (
        <section
          aria-label="Creator application status"
          className="rounded-lg border border-border bg-surface-subtle/60 p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <Store className="size-4 text-primary" aria-hidden="true" />
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Become a Creator
              </h3>
            </div>
            {sellerAppStatus !== "none" && (
              <StatusBadge status={sellerAppStatus} />
            )}
          </div>

          {sellerAppStatus === "none" && (
            <>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Ready to sell UI kits, Next.js templates, or ebooks? Apply for a
                Seller storefront and keep 90% per sale.
              </p>
              <Link
                href="/become-a-seller"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "mt-3 h-9 w-full bg-card",
                })}
              >
                Apply to Become a Seller
              </Link>
            </>
          )}

          {sellerAppStatus === "pending" && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Your application for{" "}
              <strong className="font-medium text-foreground">
                {profile.sellerApplication?.storeName || "your store"}
              </strong>{" "}
              is currently under Admin review.
            </p>
          )}

          {sellerAppStatus === "rejected" && (
            <div className="mt-2 space-y-2.5">
              <p className="text-xs leading-relaxed text-destructive">
                {profile.sellerApplication?.rejectionReason ||
                  "Your previous seller application was not approved."}
              </p>
              <Link
                href="/become-a-seller"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "h-9 w-full bg-card",
                })}
              >
                Update & Reapply
              </Link>
            </div>
          )}

          {sellerAppStatus === "approved" && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Storefront{" "}
              <strong className="font-medium text-foreground">
                {profile.sellerApplication?.storeName}
              </strong>{" "}
              is approved.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
