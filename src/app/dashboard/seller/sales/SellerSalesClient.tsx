"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ImageOff, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DashboardRefreshButton } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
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
import {
  type ApiPaginationMeta,
  formatPrice,
  type SellerSaleRow,
} from "@/types";

interface SellerSalesClientProps {
  initialSales: SellerSaleRow[];
  initialMeta: ApiPaginationMeta;
}

export function SellerSalesClient({
  initialSales,
  initialMeta,
}: SellerSalesClientProps) {
  const [page, setPage] = useState(1);

  const { data: result, isFetching } = useQuery({
    queryKey: ["seller", "sales", page],
    queryFn: async () =>
      apiFetch<SellerSaleRow[]>(`/seller/sales?page=${page}&limit=10`),
    initialData:
      page === 1 ? { data: initialSales, meta: initialMeta } : undefined,
    staleTime: 30_000,
  });

  const sales = result?.data ?? [];
  const meta = result?.meta ?? initialMeta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Sales History
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified paid order line items for your published digital products.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 font-mono text-xs text-muted-foreground tabular-nums">
            {meta.totalCount} {meta.totalCount === 1 ? "sale" : "sales"}
          </span>
          <DashboardRefreshButton
            queryKeys={[["seller", "sales"]]}
            isFetching={isFetching}
          />
        </div>
      </div>

      {sales.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-16 text-center">
          <TrendingUp
            className="size-8 text-muted-foreground/60"
            aria-hidden="true"
          />
          <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
            No completed sales yet
          </h3>
          <p className="mt-1.5 max-w-sm text-xs text-muted-foreground sm:text-sm">
            Verified buyer purchases of your approved products will appear here
            with itemized commission and net earnings.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-surface-subtle/50">
                <TableHead>Order ID</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Purchase Date</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Gross Sale</TableHead>
                <TableHead className="text-right">Commission (10%)</TableHead>
                <TableHead className="text-right">Net Earnings (90%)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((row) => (
                <TableRow key={`${row.orderId}-${row.productId}`}>
                  <TableCell className="font-mono text-xs font-medium text-foreground">
                    {row.orderNumber}
                  </TableCell>
                  <TableCell className="min-w-[200px]">
                    <div className="flex items-center gap-3">
                      <div className="relative aspect-[16/10] w-12 shrink-0 overflow-hidden rounded border border-border bg-muted">
                        {row.thumbnail ? (
                          <Image
                            src={row.thumbnail}
                            alt={row.productName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <ImageOff className="size-3.5" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <Link
                        href={`/products/${row.productId}`}
                        className="truncate font-heading text-sm font-medium text-foreground hover:text-primary"
                      >
                        {row.productName}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDate(row.purchaseDate)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.quantity}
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

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground tabular-nums">
            Page {meta.currentPage} of {meta.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={meta.currentPage <= 1 || isFetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 gap-1 text-xs"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={meta.currentPage >= meta.totalPages || isFetching}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              className="h-8 gap-1 text-xs"
            >
              Next
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
