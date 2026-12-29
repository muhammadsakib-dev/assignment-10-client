"use client";

import { BarChart3, Layers, Users } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type {
  AdminCategoryDistributionPoint,
  AdminMonthlySalesPoint,
  AdminUserRegistrationPoint,
} from "@/types";

interface AdminOverviewChartsProps {
  monthlySalesRevenue: AdminMonthlySalesPoint[];
  userRegistrations: AdminUserRegistrationPoint[];
  categoryDistribution: AdminCategoryDistributionPoint[];
}

const SALES_CHART_CONFIG = {
  revenue: {
    label: "Verified Revenue",
    color: "var(--chart-1)",
  },
  orders: {
    label: "Paid Orders",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const USERS_CHART_CONFIG = {
  registrations: {
    label: "New Users",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const CATEGORY_CHART_CONFIG = {
  productCount: {
    label: "Products",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function formatMonthLabel(rawMonth: string): string {
  const parts = rawMonth.split("-");
  if (parts.length !== 2) return rawMonth;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return rawMonth;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "2-digit",
  }).format(new Date(year, month - 1, 1));
}

export function AdminOverviewCharts({
  monthlySalesRevenue,
  userRegistrations,
  categoryDistribution,
}: AdminOverviewChartsProps) {
  const salesData = monthlySalesRevenue.map((item) => ({
    ...item,
    label: formatMonthLabel(item.month),
  }));

  const registrationsData = userRegistrations.map((item) => ({
    ...item,
    label: formatMonthLabel(item.month),
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Monthly Revenue & Paid Orders */}
      <section className="rounded-lg border border-border bg-card p-5 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-heading text-base font-semibold text-foreground">
              Monthly Sales &amp; Verified Revenue
            </h3>
            <p className="text-xs text-muted-foreground">
              Gross verified checkout volume across paid platform orders.
            </p>
          </div>
        </div>

        {salesData.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface-subtle/40 px-4 text-center">
            <BarChart3
              className="size-7 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-2.5 font-heading text-sm font-semibold text-foreground">
              No verified order history yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Revenue trends appear here once buyers complete checkout.
            </p>
          </div>
        ) : (
          <ChartContainer config={SALES_CHART_CONFIG} className="h-64 w-full">
            <BarChart
              data={salesData}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                yAxisId="revenue"
                tickLine={false}
                axisLine={false}
                width={50}
                tickFormatter={(value: number) => `$${value}`}
              />
              <YAxis
                yAxisId="orders"
                orientation="right"
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                width={32}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                yAxisId="revenue"
                dataKey="revenue"
                fill="var(--color-revenue)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                yAxisId="orders"
                dataKey="orders"
                fill="var(--color-orders)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </section>

      {/* Monthly User Registrations */}
      <section className="rounded-lg border border-border bg-card p-5 lg:col-span-5">
        <div className="mb-4">
          <h3 className="font-heading text-base font-semibold text-foreground">
            User Registrations
          </h3>
          <p className="text-xs text-muted-foreground">
            New account sign-ups by month across Better Auth.
          </p>
        </div>

        {registrationsData.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface-subtle/40 px-4 text-center">
            <Users
              className="size-7 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-2.5 font-heading text-sm font-semibold text-foreground">
              No registration records yet
            </p>
          </div>
        ) : (
          <ChartContainer config={USERS_CHART_CONFIG} className="h-64 w-full">
            <AreaChart
              data={registrationsData}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                width={32}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="registrations"
                stroke="var(--color-registrations)"
                fill="var(--color-registrations)"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </section>

      {/* Category Distribution */}
      <section className="rounded-lg border border-border bg-card p-5 lg:col-span-12">
        <div className="mb-4">
          <h3 className="font-heading text-base font-semibold text-foreground">
            Catalog Distribution by Category
          </h3>
          <p className="text-xs text-muted-foreground">
            Product count grouped by marketplace category.
          </p>
        </div>

        {categoryDistribution.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface-subtle/40 px-4 text-center">
            <Layers
              className="size-7 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-2.5 font-heading text-sm font-semibold text-foreground">
              No categorized products found
            </p>
          </div>
        ) : (
          <ChartContainer
            config={CATEGORY_CHART_CONFIG}
            className="h-60 w-full"
          >
            <BarChart
              data={categoryDistribution}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="categoryName"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                width={36}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="productCount"
                fill="var(--color-productCount)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </section>
    </div>
  );
}
