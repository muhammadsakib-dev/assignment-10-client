"use client";

import { useQuery } from "@tanstack/react-query";
import { DollarSign, Percent, Wallet } from "lucide-react";
import {
  DashboardRefreshButton,
  DashboardStatCard,
} from "@/components/dashboard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/03-api/api";
import { formatDate } from "@/lib/07-formatters";
import { formatPrice, type SellerEarningsData } from "@/types";

interface SellerEarningsClientProps {
  initialData: SellerEarningsData;
}

export function SellerEarningsClient({
  initialData,
}: SellerEarningsClientProps) {
  const { data, isFetching } = useQuery({
    queryKey: ["seller", "earnings"],
    queryFn: async () => {
      const res = await apiFetch<SellerEarningsData>("/seller/earnings");
      return res.data;
    },
    initialData,
    staleTime: 30_000,
  });

  const { summary, history } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Earnings & Revenue Split
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            PixelMart applies a flat {summary.commissionRatePercent}% platform
            commission—you earn {100 - summary.commissionRatePercent}% on every
            verified sale.
          </p>
        </div>
        <DashboardRefreshButton
          queryKeys={[["seller", "earnings"]]}
          isFetching={isFetching}
        />
      </div>

      <section
        aria-label="Earnings summary"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <DashboardStatCard
          label="Total Gross Sales"
          value={formatPrice(summary.totalGrossSales)}
          helper={`${summary.totalUnitsSold} verified units sold`}
          icon={DollarSign}
        />
        <DashboardStatCard
          label="Platform Commission (10%)"
          value={formatPrice(summary.platformCommission)}
          helper="Marketplace fee"
          icon={Percent}
        />
        <DashboardStatCard
          label="Estimated Net Earnings (90%)"
          value={formatPrice(summary.estimatedNetEarnings)}
          helper="Calculated from paid orders"
          icon={Wallet}
        />
      </section>

      <section className="space-y-3">
        <h3 className="font-heading text-base font-semibold text-foreground">
          Verified Earnings Ledger
        </h3>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-14 text-center">
            <Wallet
              className="size-8 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-sm font-semibold text-foreground">
              No verified earnings recorded yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Earnings entries appear automatically once buyers complete
              verified checkout for your products.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-subtle/50">
                  <TableHead>Order ID</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Paid Date</TableHead>
                  <TableHead className="text-right">Gross</TableHead>
                  <TableHead className="text-right">Commission</TableHead>
                  <TableHead className="text-right">Net (90%)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((row) => (
                  <TableRow key={`${row.orderId}-${row.productName}`}>
                    <TableCell className="font-mono text-xs font-medium text-foreground">
                      {row.orderNumber}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {row.transactionId || "—"}
                    </TableCell>
                    <TableCell className="font-heading text-sm font-medium text-foreground">
                      {row.productName}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(row.paidAt)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatPrice(row.grossSale)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums">
                      -{formatPrice(row.commission)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-success tabular-nums">
                      {formatPrice(row.netEarnings)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
