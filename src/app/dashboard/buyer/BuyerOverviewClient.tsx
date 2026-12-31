"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  DollarSign,
  Download,
  ImageOff,
  ShoppingBag,
  Star,
  UserCog,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  DashboardRefreshButton,
  DashboardStatCard,
  StatusBadge,
} from "@/components/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/03-api/api";
import { formatDate } from "@/lib/07-formatters";
import { type BuyerOverviewData, formatPrice } from "@/types";

interface BuyerOverviewClientProps {
  userName: string;
  initialData: BuyerOverviewData;
}

export function BuyerOverviewClient({
  userName,
  initialData,
}: BuyerOverviewClientProps) {
  const { data, isFetching } = useQuery({
    queryKey: ["buyer", "overview"],
    queryFn: async () => {
      const res = await apiFetch<BuyerOverviewData>("/buyer/overview");
      return res.data;
    },
    initialData,
    staleTime: 30_000,
  });

  const firstName = userName.trim().split(/\s+/)[0] || "there";
  const { stats, recentPurchases, recentDownloads } = data;

  return (
    <div className="space-y-6">
      {/* Editorial Greeting Banner */}
      <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
            Buyer Workspace
          </p>
          <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Track your digital orders, access lifetime file downloads, and
            manage your profile.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <DashboardRefreshButton
            queryKeys={[["buyer", "overview"]]}
            isFetching={isFetching}
          />
          <Link
            href="/explore"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className:
                "h-9 gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Explore Products
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard/buyer/profile"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className:
                "h-9 gap-1.5 rounded-md bg-card px-3 text-xs font-medium",
            })}
          >
            <UserCog className="size-3.5" aria-hidden="true" />
            Edit Profile
          </Link>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section
        aria-label="Purchase statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardStatCard
          label="Total Purchases"
          value={stats.totalPurchases}
          helper="Verified orders"
          icon={ShoppingBag}
        />
        <DashboardStatCard
          label="Total Spent"
          value={formatPrice(stats.totalSpent)}
          helper="Lifetime investment"
          icon={DollarSign}
        />
        <DashboardStatCard
          label="Downloadable Assets"
          value={stats.downloadableProducts}
          helper="Ready in library"
          icon={Download}
        />
        <DashboardStatCard
          label="Reviews Submitted"
          value={stats.totalReviews}
          helper="Verified feedback"
          icon={Star}
        />
      </section>

      {/* Recent Purchases + Recent Downloads */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Purchases */}
        <section
          aria-labelledby="recent-purchases-heading"
          className="rounded-lg border border-border bg-card p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div>
              <h3
                id="recent-purchases-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Recent Purchases
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Your latest digital asset orders
              </p>
            </div>
            <Link
              href="/dashboard/buyer/purchases"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>

          {recentPurchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingBag
                className="size-7 text-muted-foreground/50"
                aria-hidden="true"
              />
              <p className="mt-3 font-heading text-sm font-semibold text-foreground">
                No purchases yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Browse curated templates, UI kits, and developer tools to build
                your library.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {recentPurchases.map((order) => {
                const firstTitle =
                  order.items[0]?.productName ?? "Digital Order";
                const extraCount = Math.max(0, order.items.length - 1);

                return (
                  <li
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-4 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-sm font-medium text-foreground">
                        {firstTitle}
                        {extraCount > 0 ? ` +${extraCount} more` : ""}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {order.orderNumber} ·{" "}
                        {formatDate(order.createdAt, { fallback: "" })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.paymentStatus} />
                      <span className="font-heading text-sm font-semibold text-foreground tabular-nums">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recent Downloads */}
        <section
          aria-labelledby="recent-downloads-heading"
          className="rounded-lg border border-border bg-card p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div>
              <h3
                id="recent-downloads-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Recent Downloads
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Quick re-download access
              </p>
            </div>
            <Link
              href="/dashboard/buyer/purchases"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Library
            </Link>
          </div>

          {recentDownloads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Download
                className="size-7 text-muted-foreground/50"
                aria-hidden="true"
              />
              <p className="mt-3 font-heading text-sm font-semibold text-foreground">
                No downloads recorded yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Files you download from My Purchases will appear here for quick
                access.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {recentDownloads.map((item) => (
                <li
                  key={`${item.orderId}-${item.productId}`}
                  className="flex items-center gap-3 py-3.5 first:pt-4 last:pb-0"
                >
                  <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded border border-border bg-muted">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.productName}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <ImageOff className="size-3.5" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="line-clamp-1 font-heading text-sm font-medium text-foreground hover:text-primary"
                    >
                      {item.productName}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Downloaded{" "}
                      {formatDate(item.lastDownloadedAt, { fallback: "" })}
                    </p>
                  </div>

                  <a
                    href={`/api/v1/buyer/orders/${item.orderId}/download/${item.productId}`}
                    aria-label={`Download ${item.productName}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "icon-sm",
                      className: "shrink-0",
                    })}
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
