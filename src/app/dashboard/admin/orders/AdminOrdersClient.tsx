"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  ShoppingBag,
} from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import {
  type AdminOrderRecord,
  type ApiPaginationMeta,
  formatPrice,
  type OrderLifecycleStatus,
  type OrderPaymentStatus,
} from "@/types";
import { formatAdminDate, getUserRefInfo } from "../admin-utils";

interface AdminOrdersClientProps {
  initialOrders: AdminOrderRecord[];
  initialMeta: ApiPaginationMeta;
}

export function AdminOrdersClient({
  initialOrders,
  initialMeta,
}: AdminOrdersClientProps) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState<OrderLifecycleStatus | "">("");
  const [paymentStatus, setPaymentStatus] = useState<OrderPaymentStatus | "">(
    "",
  );
  const [inspectOrder, setInspectOrder] = useState<AdminOrderRecord | null>(
    null,
  );

  const isDefaultQuery =
    page === 1 && !appliedSearch && !orderStatus && !paymentStatus;

  const buildQueryUrl = () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (appliedSearch) params.set("search", appliedSearch);
    if (orderStatus) params.set("orderStatus", orderStatus);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    return `/admin/orders?${params.toString()}`;
  };

  const { data: result, isFetching } = useQuery({
    queryKey: [
      "admin",
      "orders",
      page,
      appliedSearch,
      orderStatus,
      paymentStatus,
    ],
    queryFn: async () => {
      const res = await apiFetch<AdminOrderRecord[]>(buildQueryUrl());
      return {
        items: res.data,
        meta: res.meta ?? initialMeta,
      };
    },
    initialData: isDefaultQuery
      ? { items: initialOrders, meta: initialMeta }
      : undefined,
  });

  const orders = result?.items ?? [];
  const meta = result?.meta ?? initialMeta;

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  function handleReset() {
    setSearchInput("");
    setAppliedSearch("");
    setOrderStatus("");
    setPaymentStatus("");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <section className="rounded-lg border border-border bg-card p-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Checkout Ledger
        </p>
        <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
          Order Management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor marketplace orders, split commissions (10% platform / 90%
          creator), and gateway-verified fulfillment status. Unverified payments
          cannot be manually marked paid.
        </p>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by order number or buyer email..."
              className="h-9 pl-9"
              aria-label="Search orders"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <NativeSelect
              value={orderStatus}
              onChange={(e) => {
                setOrderStatus(e.target.value as OrderLifecycleStatus | "");
                setPage(1);
              }}
              className="w-36"
              aria-label="Filter by order status"
            >
              <NativeSelectOption value="">All order states</NativeSelectOption>
              <NativeSelectOption value="completed">
                Completed
              </NativeSelectOption>
              <NativeSelectOption value="pending">Pending</NativeSelectOption>
              <NativeSelectOption value="cancelled">
                Cancelled
              </NativeSelectOption>
            </NativeSelect>

            <NativeSelect
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value as OrderPaymentStatus | "");
                setPage(1);
              }}
              className="w-36"
              aria-label="Filter by payment status"
            >
              <NativeSelectOption value="">All payments</NativeSelectOption>
              <NativeSelectOption value="paid">Paid</NativeSelectOption>
              <NativeSelectOption value="pending">Pending</NativeSelectOption>
              <NativeSelectOption value="failed">Failed</NativeSelectOption>
              <NativeSelectOption value="cancelled">
                Cancelled
              </NativeSelectOption>
            </NativeSelect>

            <Button type="submit" size="sm" className="h-9 px-4">
              Search
            </Button>

            {(appliedSearch || orderStatus || paymentStatus) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-9"
              >
                Reset
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <ShoppingBag
              className="size-8 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-base font-semibold text-foreground">
              No matching orders found
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Adjust your order search or payment status filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-subtle/50">
                  <TableHead>Order #</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Audit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={cn(isFetching && "opacity-60")}>
                {orders.map((order) => {
                  const buyer = getUserRefInfo(order.buyerId);
                  return (
                    <TableRow key={order._id}>
                      <TableCell className="font-mono text-xs font-medium text-foreground">
                        {order.orderNumber}
                      </TableCell>
                      <TableCell>
                        <div className="min-w-40">
                          <p className="text-sm font-medium text-foreground">
                            {buyer.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.buyerEmail}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "asset" : "assets"}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {formatPrice(order.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.orderStatus} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.paymentStatus} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatAdminDate(order.createdAt, true)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setInspectOrder(order)}
                          className="h-8 gap-1 px-2.5 text-xs"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Inspect
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Page{" "}
              <span className="font-medium text-foreground">{meta.page}</span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {meta.totalPages}
              </span>{" "}
              ({meta.total} orders)
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages || isFetching}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Read-Only Order Audit Sheet */}
      <Sheet
        open={Boolean(inspectOrder)}
        onOpenChange={(open) => {
          if (!open) setInspectOrder(null);
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Order {inspectOrder?.orderNumber}</SheetTitle>
            <SheetDescription>{inspectOrder?.buyerEmail}</SheetDescription>
          </SheetHeader>

          {inspectOrder ? (
            <div className="mt-6 space-y-5 px-4 pb-6 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-subtle/50 p-3.5">
                <div>
                  <p className="text-xs text-muted-foreground">Order Status</p>
                  <div className="mt-1">
                    <StatusBadge status={inspectOrder.orderStatus} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Payment Status
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={inspectOrder.paymentStatus} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Transaction ID
                  </p>
                  <p className="mt-1 truncate font-mono text-xs text-foreground">
                    {inspectOrder.transactionId || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Paid At</p>
                  <p className="mt-1 text-xs text-foreground">
                    {formatAdminDate(inspectOrder.paidAt, true)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Line Items &amp; Commission Split
                </p>
                <div className="space-y-2.5">
                  {inspectOrder.items.map((item, idx) => (
                    <div
                      key={`${item.productName}-${idx}`}
                      className="rounded-lg border border-border p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium text-foreground">
                          {item.productName}
                        </p>
                        <span className="font-medium text-foreground">
                          {formatPrice(item.grossSale)}
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                        <span>Qty: {item.quantity}</span>
                        <span>Fee (10%): {formatPrice(item.commission)}</span>
                        <span>
                          Seller (90%): {formatPrice(item.netEarnings)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 rounded-lg border border-border bg-surface-subtle/50 p-3.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(inspectOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Discount</span>
                  <span>-{formatPrice(inspectOrder.discountAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-1.5 text-sm font-semibold text-foreground">
                  <span>Total Charged</span>
                  <span>{formatPrice(inspectOrder.totalAmount)}</span>
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
