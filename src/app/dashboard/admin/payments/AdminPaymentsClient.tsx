"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  Search,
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
  type AdminPaymentRecord,
  type ApiPaginationMeta,
  formatPrice,
  type OrderPaymentStatus,
} from "@/types";
import {
  formatAdminDate,
  getOrderRefNumber,
  getUserRefInfo,
} from "../admin-utils";

interface AdminPaymentsClientProps {
  initialPayments: AdminPaymentRecord[];
  initialMeta: ApiPaginationMeta;
}

export function AdminPaymentsClient({
  initialPayments,
  initialMeta,
}: AdminPaymentsClientProps) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderPaymentStatus | "">("");
  const [inspectPayment, setInspectPayment] =
    useState<AdminPaymentRecord | null>(null);

  const isDefaultQuery = page === 1 && !appliedSearch && !statusFilter;

  const buildQueryUrl = () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (appliedSearch) params.set("search", appliedSearch);
    if (statusFilter) params.set("status", statusFilter);
    return `/admin/payments?${params.toString()}`;
  };

  const { data: result, isFetching } = useQuery({
    queryKey: ["admin", "payments", page, appliedSearch, statusFilter],
    queryFn: async () => {
      const res = await apiFetch<AdminPaymentRecord[]>(buildQueryUrl());
      return {
        items: res.data,
        meta: res.meta ?? initialMeta,
      };
    },
    initialData: isDefaultQuery
      ? { items: initialPayments, meta: initialMeta }
      : undefined,
  });

  const payments = result?.items ?? [];
  const meta = result?.meta ?? initialMeta;

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  function handleReset() {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <section className="rounded-lg border border-border bg-card p-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Financial Audit
        </p>
        <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
          Payment Management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Inspect gateway verification records for Stripe and SSLCommerz
          checkouts. Sensitive tokens and card details are never stored or
          exposed.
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
              placeholder="Search by transaction ID..."
              className="h-9 pl-9"
              aria-label="Search payments"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <NativeSelect
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as OrderPaymentStatus | "");
                setPage(1);
              }}
              className="w-40"
              aria-label="Filter by payment status"
            >
              <NativeSelectOption value="">All statuses</NativeSelectOption>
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

            {(appliedSearch || statusFilter) && (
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

      {/* Payments Table */}
      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <CreditCard
              className="size-8 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-base font-semibold text-foreground">
              No payment transactions found
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Adjust your transaction ID query or payment status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-subtle/50">
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order #</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Gateway</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Validated</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={cn(isFetching && "opacity-60")}>
                {payments.map((payment) => {
                  const buyer = getUserRefInfo(payment.buyerId);
                  return (
                    <TableRow key={payment._id}>
                      <TableCell className="max-w-44 truncate font-mono text-xs font-medium text-foreground">
                        {payment.transactionId}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {getOrderRefNumber(payment.orderId)}
                      </TableCell>
                      <TableCell>
                        <div className="min-w-36">
                          <p className="text-sm font-medium text-foreground">
                            {buyer.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {buyer.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-medium uppercase text-foreground">
                        {payment.gateway}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {formatPrice(payment.amount)}{" "}
                        <span className="text-[11px] font-normal text-muted-foreground">
                          {payment.currency}
                        </span>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={payment.status} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatAdminDate(
                          payment.validatedAt ?? payment.createdAt,
                          true,
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setInspectPayment(payment)}
                          className="h-8 gap-1 px-2.5 text-xs"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Summary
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
              ({meta.total} transactions)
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

      {/* Sanitized Gateway Summary Sheet */}
      <Sheet
        open={Boolean(inspectPayment)}
        onOpenChange={(open) => {
          if (!open) setInspectPayment(null);
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Gateway Verification Summary</SheetTitle>
            <SheetDescription className="break-all font-mono text-xs">
              {inspectPayment?.transactionId}
            </SheetDescription>
          </SheetHeader>

          {inspectPayment ? (
            <div className="mt-6 space-y-4 px-4 pb-6 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-subtle/50 p-3.5">
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={inspectPayment.status} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Gateway</p>
                  <p className="mt-1 font-medium uppercase text-foreground">
                    {inspectPayment.gateway}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="mt-1 font-medium text-foreground">
                    {formatPrice(inspectPayment.amount)}{" "}
                    {inspectPayment.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Order #</p>
                  <p className="mt-1 font-mono text-xs text-foreground">
                    {getOrderRefNumber(inspectPayment.orderId)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-border p-3.5 text-xs">
                <p className="font-medium uppercase tracking-wider text-muted-foreground">
                  Non-Sensitive Gateway Metadata
                </p>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">
                    Payment Intent / Session
                  </span>
                  <span className="truncate font-mono text-foreground">
                    {inspectPayment.gatewaySummary?.paymentIntentId || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Method Type</span>
                  <span className="capitalize text-foreground">
                    {inspectPayment.gatewaySummary?.paymentMethodType || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Gateway Status</span>
                  <span className="capitalize text-foreground">
                    {inspectPayment.gatewaySummary?.gatewayStatus || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Validated At</span>
                  <span className="text-foreground">
                    {formatAdminDate(inspectPayment.validatedAt, true)}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
