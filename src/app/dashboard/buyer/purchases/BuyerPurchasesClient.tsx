"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ImageOff,
  ShoppingBag,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/dashboard";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { type ApiPaginationMeta, type BuyerOrder, formatPrice } from "@/types";

interface BuyerPurchasesClientProps {
  initialOrders: BuyerOrder[];
  initialMeta: ApiPaginationMeta;
}

function formatOrderDate(dateInput: string): string {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function BuyerPurchasesClient({
  initialOrders,
  initialMeta,
}: BuyerPurchasesClientProps) {
  const [page, setPage] = useState(1);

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
            Purchases & Downloads
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Access your verified digital purchases and download files anytime.
          </p>
        </div>

        <span className="rounded-md border border-border bg-card px-3 py-1.5 font-mono text-xs text-muted-foreground tabular-nums">
          {meta.totalCount} {meta.totalCount === 1 ? "order" : "orders"}
        </span>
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
            When you purchase a digital asset, your order receipt and encrypted
            download link appear here.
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
        <div className="space-y-4">
          {orders.map((order) => {
            const isPaid = order.paymentStatus === "paid";

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-lg border border-border bg-card"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-subtle/50 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatOrderDate(order.paidAt || order.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 tabular-nums">
                    <StatusBadge status={order.paymentStatus} />
                    <span className="font-heading text-sm font-semibold text-foreground">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Order Line Items */}
                <ul className="divide-y divide-border/70 px-5">
                  {order.items.map((item) => (
                    <li
                      key={`${order._id}-${item.productId}`}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3.5">
                        <Link
                          href={`/products/${item.productId}`}
                          className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded border border-border bg-muted"
                        >
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={item.productName}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                              <ImageOff
                                className="size-4 opacity-60"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.productId}`}
                            className="line-clamp-1 font-heading text-sm font-semibold text-foreground transition-colors hover:text-primary"
                          >
                            {item.productName}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                            <span className="font-medium text-foreground">
                              {formatPrice(item.effectivePrice)}
                            </span>
                            {item.effectivePrice < item.regularPrice && (
                              <span className="line-through">
                                {formatPrice(item.regularPrice)}
                              </span>
                            )}
                            {item.lastDownloadedAt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  Last downloaded{" "}
                                  {formatOrderDate(item.lastDownloadedAt)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {isPaid && (
                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                          <Link
                            href="/dashboard/buyer/reviews"
                            className={buttonVariants({
                              variant: "outline",
                              size: "sm",
                              className: "h-8 gap-1.5 text-xs",
                            })}
                          >
                            <Star className="size-3.5" aria-hidden="true" />
                            Review
                          </Link>
                          <a
                            href={`/api/v1/buyer/orders/${order._id}/download/${item.productId}`}
                            className={buttonVariants({
                              variant: "default",
                              size: "sm",
                              className:
                                "h-8 gap-1.5 bg-primary text-xs text-primary-foreground hover:bg-primary-hover",
                            })}
                          >
                            <Download className="size-3.5" aria-hidden="true" />
                            Download
                          </a>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>

                {/* Order Footer Summary */}
                {order.discountAmount > 0 && (
                  <div className="flex flex-wrap items-center justify-end gap-4 border-t border-border/70 bg-surface-subtle/30 px-5 py-2.5 text-xs text-muted-foreground tabular-nums">
                    <span>Subtotal: {formatPrice(order.subtotal)}</span>
                    <span className="text-success">
                      Saved: -{formatPrice(order.discountAmount)}
                    </span>
                    <span className="font-semibold text-foreground">
                      Paid: {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Backend Pagination Controls */}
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
