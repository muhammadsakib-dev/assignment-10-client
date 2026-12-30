"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  ImageOff,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DashboardRefreshButton, StatusBadge } from "@/components/dashboard";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { type ApiPaginationMeta, type BuyerOrder, formatPrice } from "@/types";
import { BuyerOrderDetailsSheet } from "./components";

interface BuyerPurchasesClientProps {
  initialOrders: BuyerOrder[];
  initialMeta: ApiPaginationMeta;
}

export function BuyerPurchasesClient({
  initialOrders,
  initialMeta,
}: BuyerPurchasesClientProps) {
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<BuyerOrder | null>(null);

  const { data: result, isFetching } = useQuery({
    queryKey: ["buyer", "orders", page],
    queryFn: async () =>
      apiFetch<BuyerOrder[]>(`/buyer/orders?page=${page}&limit=10`),
    initialData:
      page === 1 ? { data: initialOrders, meta: initialMeta } : undefined,
    staleTime: 30_000,
  });

  const orders = result?.data ?? [];
  const meta = result?.meta ?? initialMeta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Purchases &amp; Downloads
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your order history, inspect transaction details, and download
            verified digital assets anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 font-mono text-xs text-muted-foreground tabular-nums">
            {meta.totalCount} {meta.totalCount === 1 ? "order" : "orders"}
          </span>
          <DashboardRefreshButton
            queryKeys={[["buyer", "orders"]]}
            isFetching={isFetching}
          />
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-16 text-center">
          <ShoppingBag
            className="size-8 text-muted-foreground/60"
            aria-hidden="true"
          />
          <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
            No orders found
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            When you purchase a digital asset, your order receipt, transaction
            details, and encrypted download link appear here.
          </p>
          <Link
            href="/explore"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className:
                "mt-5 h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Browse Digital Assets
          </Link>
        </div>
      ) : (
        <section className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-subtle/50">
                  <TableHead>Order ID</TableHead>
                  <TableHead>Purchase Date</TableHead>
                  <TableHead>Purchased Products</TableHead>
                  <TableHead className="text-right">Total Amount</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={cn(isFetching && "opacity-60")}>
                {orders.map((order) => {
                  const isPaid = order.paymentStatus === "paid";
                  const primaryItem = order.items[0];
                  const extraCount = Math.max(0, order.items.length - 1);

                  return (
                    <TableRow key={order._id}>
                      <TableCell className="font-mono text-xs font-semibold text-foreground">
                        <div>{order.orderNumber}</div>
                        <div className="mt-0.5 text-[10px] font-normal uppercase text-muted-foreground">
                          Stripe
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDate(order.paidAt || order.createdAt)}
                      </TableCell>

                      <TableCell className="min-w-56">
                        {primaryItem ? (
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/products/${primaryItem.productId}`}
                              className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded border border-border bg-muted"
                            >
                              {primaryItem.thumbnail ? (
                                <Image
                                  src={primaryItem.thumbnail}
                                  alt={primaryItem.productName}
                                  fill
                                  sizes="56px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                  <ImageOff
                                    className="size-3.5 opacity-60"
                                    aria-hidden="true"
                                  />
                                </div>
                              )}
                            </Link>
                            <div className="min-w-0">
                              <Link
                                href={`/products/${primaryItem.productId}`}
                                className="line-clamp-1 font-heading text-sm font-medium text-foreground transition-colors hover:text-primary"
                              >
                                {primaryItem.productName}
                              </Link>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {extraCount > 0
                                  ? `+${extraCount} more ${extraCount === 1 ? "product" : "products"}`
                                  : "1 asset"}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-right font-heading text-sm font-semibold text-foreground tabular-nums">
                        {formatPrice(order.totalAmount)}
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={order.paymentStatus} />
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={order.orderStatus} />
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            Details
                          </Button>

                          {isPaid &&
                            order.items.length === 1 &&
                            primaryItem && (
                              <a
                                href={`/api/v1/buyer/orders/${order._id}/download/${primaryItem.productId}`}
                                className={buttonVariants({
                                  variant: "default",
                                  size: "sm",
                                  className:
                                    "h-8 gap-1 bg-primary px-2.5 text-xs text-primary-foreground hover:bg-primary-hover",
                                })}
                              >
                                <Download
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Download
                              </a>
                            )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3">
              <p className="text-xs text-muted-foreground tabular-nums">
                Page{" "}
                <span className="font-medium text-foreground">
                  {meta.currentPage}
                </span>{" "}
                of{" "}
                <span className="font-medium text-foreground">
                  {meta.totalPages}
                </span>{" "}
                ({meta.totalCount} orders)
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
                  onClick={() =>
                    setPage((p) => Math.min(meta.totalPages, p + 1))
                  }
                  className="h-8 gap-1 text-xs"
                >
                  Next
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      <BuyerOrderDetailsSheet
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
