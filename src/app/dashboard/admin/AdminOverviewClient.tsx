"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import {
  DashboardRefreshButton,
  DashboardStatCard,
} from "@/components/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/03-api/api";
import { type AdminOverviewData, formatPrice } from "@/types";
import { AdminOverviewCharts } from "./components";

interface AdminOverviewClientProps {
  userName: string;
  initialData: AdminOverviewData;
}

export function AdminOverviewClient({
  userName,
  initialData,
}: AdminOverviewClientProps) {
  const { data, isFetching } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const res = await apiFetch<AdminOverviewData>("/admin/overview");
      return res.data;
    },
    initialData,
    staleTime: 30_000,
  });

  const firstName = userName.trim().split(/\s+/)[0] || "Administrator";
  const { stats, charts } = data;
  const platformCommission = stats.verifiedGrossRevenue * 0.1;

  return (
    <div className="space-y-6">
      {/* Editorial Greeting Banner */}
      <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
            Platform Administration
          </p>
          <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Monitor marketplace users, review seller applications, moderate
            catalog submissions, and audit verified transactions.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <DashboardRefreshButton
            queryKeys={[["admin", "overview"]]}
            isFetching={isFetching}
          />
          <Link
            href="/dashboard/admin/sellers"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className:
                "h-9 gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary-hover",
            })}
          >
            <Store className="size-3.5" aria-hidden="true" />
            Review Applications
          </Link>
          <Link
            href="/dashboard/admin/products"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className:
                "h-9 gap-1.5 rounded-md bg-card px-3 text-xs font-medium",
            })}
          >
            Product Queue
            {stats.pendingApprovals > 0 ? (
              <span className="ml-0.5 rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                {stats.pendingApprovals}
              </span>
            ) : null}
          </Link>
        </div>
      </section>

      {/* Platform KPIs */}
      <section
        aria-label="Platform metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardStatCard
          label="Registered Users"
          value={stats.totalUsers}
          helper={`${stats.totalBuyers} buyers · ${stats.totalSellers} sellers · ${stats.totalAdmins} admins`}
          icon={Users}
        />
        <DashboardStatCard
          label="Catalog Products"
          value={stats.totalProducts}
          helper={
            stats.pendingApprovals > 0
              ? `${stats.pendingApprovals} pending moderation`
              : "All catalog submissions reviewed"
          }
          icon={Package}
        />
        <DashboardStatCard
          label="Marketplace Orders"
          value={stats.paidOrders}
          helper={`${stats.totalOrders} total checkout attempts`}
          icon={ShoppingBag}
        />
        <DashboardStatCard
          label="Verified Revenue"
          value={formatPrice(stats.verifiedGrossRevenue)}
          helper={`${formatPrice(platformCommission)} platform fee (10%)`}
          icon={DollarSign}
        />
      </section>

      {/* Moderation Queue Quick Links */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/dashboard/admin/products"
          className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-surface-subtle text-primary">
              <Clock className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Pending Product Approvals
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.pendingApprovals} waiting for review
              </p>
            </div>
          </div>
          <ArrowRight
            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        </Link>

        <Link
          href="/dashboard/admin/sellers"
          className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-surface-subtle text-primary">
              <Store className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Seller Applications &amp; Badges
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.totalSellers} active sellers
              </p>
            </div>
          </div>
          <ArrowRight
            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        </Link>

        <Link
          href="/dashboard/admin/users"
          className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-surface-subtle text-primary">
              <Users className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                User &amp; Role Governance
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.totalUsers} registered accounts
              </p>
            </div>
          </div>
          <ArrowRight
            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        </Link>

        <Link
          href="/dashboard/admin/payments"
          className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-surface-subtle text-primary">
              <DollarSign className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Gateway Payment Audit
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.paidOrders} verified paid orders
              </p>
            </div>
          </div>
          <ArrowRight
            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        </Link>
      </section>

      {/* Charts */}
      <AdminOverviewCharts
        monthlySalesRevenue={charts.monthlySalesRevenue}
        userRegistrations={charts.userRegistrations}
        categoryDistribution={charts.categoryDistribution}
      />
    </div>
  );
}
