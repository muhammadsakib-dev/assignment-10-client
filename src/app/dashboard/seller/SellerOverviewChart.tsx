"use client";

import { TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { SellerMonthlyStat } from "@/types";

interface SellerOverviewChartProps {
  monthlyStats: SellerMonthlyStat[];
}

const CHART_CONFIG = {
  netEarnings: {
    label: "Net Earnings (90%)",
    color: "var(--chart-1)",
  },
  grossSales: {
    label: "Gross Sales",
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

export function SellerOverviewChart({
  monthlyStats,
}: SellerOverviewChartProps) {
  const chartData = monthlyStats.map((item) => ({
    ...item,
    label: formatMonthLabel(item.month),
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-72 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface-subtle/40 px-4 text-center">
        <TrendingUp
          className="size-7 text-muted-foreground/60"
          aria-hidden="true"
        />
        <p className="mt-3 font-heading text-sm font-semibold text-foreground">
          No monthly sales data yet
        </p>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Your monthly gross revenue and 90% net earnings chart will populate
          automatically after your first verified sale.
        </p>
      </div>
    );
  }

  return (
    <ChartContainer config={CHART_CONFIG} className="h-72 w-full">
      <BarChart
        data={chartData}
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
          width={48}
          tickFormatter={(value: number) => `$${value}`}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar
          dataKey="grossSales"
          fill="var(--color-grossSales)"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="netEarnings"
          fill="var(--color-netEarnings)"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  );
}
