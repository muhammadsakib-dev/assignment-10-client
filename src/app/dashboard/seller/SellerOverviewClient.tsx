"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  DollarSign,
  ImageOff,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  DashboardRefreshButton,
  DashboardStatCard,
} from "@/components/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/03-api/api";
import { formatPrice, type SellerOverviewData } from "@/types";
import { SellerOverviewChart } from "./components";

interface SellerOverviewClientProps {
  userId: string;
  userName: string;
  initialData: SellerOverviewData;
}

export function SellerOverviewClient({
  userId,
  userName,
  initialData,
}: SellerOverviewClientProps) {
  const { data, isFetching } = useQuery({
    queryKey: ["seller", "overview"],
    queryFn: async () => {
      const res = await apiFetch<SellerOverviewData>("/seller/overview");
      return res.data;
    },
    initialData,
    staleTime: 30_000,
  });

  const firstName = userName.trim().split(/\s+/)[0] || "Creator";
  const { stats, monthlyStats, bestSellingProducts } = data;

  return (
    <div className="space-y-6">
      {/* Editorial Greeting Banner */}
      <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
            Seller Studio
          </p>
          <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Monitor product approvals, monthly sales performance, and your 90%
            creator earnings.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <DashboardRefreshButton
            queryKeys={[["seller", "overview"]]}
            isFetching={isFetching}
          />
          <Link
            href="/dashboard/seller/products/add"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className:
                "h-9 gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary-hover",
            })}
          >
            <PlusCircle className="size-3.5" aria-hidden="true" />
            Add Product
          </Link>
          <Link
            href={`/creators/${userId}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className:
                "h-9 gap-1.5 rounded-md bg-card px-3 text-xs font-medium",
            })}
          >
            Public Storefront
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4 Primary KPIs */}
      <section
        aria-label="Seller metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardStatCard
          label="Total Products"
          value={stats.totalProducts}
          helper={`${stats.approvedProducts} approved · ${stats.pendingProducts} pending · ${stats.rejectedProducts} rejected`}
          icon={Package}
        />
        <DashboardStatCard
          label="Total Sales"
          value={stats.totalSales}
          helper={`Gross: ${formatPrice(stats.grossRevenue)}`}
          icon={ShoppingBag}
        />
        <DashboardStatCard
          label="Estimated Earnings"
          value={formatPrice(stats.estimatedEarnings)}
          helper="90% creator net share"
          icon={DollarSign}
        />
        <DashboardStatCard
          label="Average Rating"
          value={
            stats.averageProductRating > 0
              ? stats.averageProductRating.toFixed(1)
              : "New"
          }
          helper="Across rated products"
          icon={Star}
        />
      </section>

      {/* Product Moderation Breakdown Bar */}
      <section
        aria-label="Product status breakdown"
        className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-surface-subtle/50 p-4 text-center sm:text-left"
      >
        <div className="sm:flex sm:items-center sm:justify-between sm:px-2">
          <span className="text-xs font-medium text-muted-foreground">
            Approved Live
          </span>
          <span className="block font-heading text-lg font-semibold text-success tabular-nums">
            {stats.approvedProducts}
          </span>
        </div>
        <div className="border-x border-border px-2 sm:flex sm:items-center sm:justify-between sm:px-4">
          <span className="text-xs font-medium text-muted-foreground">
            Pending Review
          </span>
          <span className="block font-heading text-lg font-semibold text-warning tabular-nums">
            {stats.pendingProducts}
          </span>
        </div>
        <div className="sm:flex sm:items-center sm:justify-between sm:px-2">
          <span className="text-xs font-medium text-muted-foreground">
            Needs Revision
          </span>
          <span className="block font-heading text-lg font-semibold text-destructive tabular-nums">
            {stats.rejectedProducts}
          </span>
        </div>
      </section>

      {/* Monthly Chart & Best-Selling Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="seller-monthly-chart-heading"
          className="rounded-lg border border-border bg-card p-5 sm:p-6 lg:col-span-7"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
            <div>
              <h3
                id="seller-monthly-chart-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Monthly Sales & Earnings
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Gross sales vs. 90% net creator earnings across paid orders
              </p>
            </div>
            <Link
              href="/dashboard/seller/earnings"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Earnings report
            </Link>
          </div>

          <SellerOverviewChart monthlyStats={monthlyStats} />
        </section>

        <section
          aria-labelledby="best-selling-heading"
          className="rounded-lg border border-border bg-card p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div>
              <h3
                id="best-selling-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Best-Selling Assets
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Top approved listings by units sold
              </p>
            </div>
            <Link
              href="/dashboard/seller/products"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Manage all
            </Link>
          </div>

          {bestSellingProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package
                className="size-7 text-muted-foreground/50"
                aria-hidden="true"
              />
              <p className="mt-3 font-heading text-sm font-semibold text-foreground">
                No approved products yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Submit your first digital product for Admin review to start
                selling.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {bestSellingProducts.map((item) => {
                const effectivePrice =
                  typeof item.discountPrice === "number" &&
                  item.discountPrice > 0 &&
                  item.discountPrice < item.regularPrice
                    ? item.discountPrice
                    : item.regularPrice;

                return (
                  <li
                    key={item._id}
                    className="flex items-center gap-3 py-3.5 first:pt-4 last:pb-0"
                  >
                    <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded border border-border bg-muted">
                      {item.thumbnail ? (
                        <Image
                          src={item.thumbnail}
                          alt={item.name}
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
                        href={`/products/${item._id}`}
                        className="line-clamp-1 font-heading text-sm font-medium text-foreground hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                        {item.totalSales} sales ·{" "}
                        {item.averageRating > 0
                          ? `★ ${item.averageRating.toFixed(1)}`
                          : "Unrated"}
                      </p>
                    </div>

                    <span className="font-heading text-sm font-semibold text-foreground tabular-nums">
                      {formatPrice(effectivePrice)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
