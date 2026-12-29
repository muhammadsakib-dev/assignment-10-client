"use client";

import {
  CheckCircle2,
  Download,
  ImageOff,
  Receipt,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { type BuyerOrder, formatCurrency, formatPrice } from "@/types";

interface BuyerOrderDetailsSheetProps {
  order: BuyerOrder | null;
  onClose: () => void;
}

function formatDateTime(dateInput?: string): string {
  if (!dateInput) return "—";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

export function BuyerOrderDetailsSheet({
  order,
  onClose,
}: BuyerOrderDetailsSheetProps) {
  const isPaid = order?.paymentStatus === "paid";
  const gatewayLabel =
    order?.paymentGateway === "sslcommerz" ? "SSLCommerz (BDT)" : "Stripe (USD)";
  const paidInBdt =
    order?.gatewayCurrency === "BDT" && typeof order.gatewayAmount === "number";

  return (
    <Sheet
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader className="pr-12">
          <SheetTitle className="flex items-center gap-2 font-heading">
            <Receipt className="size-4 text-primary" aria-hidden="true" />
            Order {order?.orderNumber}
          </SheetTitle>
          <SheetDescription>
            Order receipt, payment transaction metadata, and private downloads.
          </SheetDescription>
        </SheetHeader>

        {order ? (
          <div className="mt-6 space-y-5 px-4 pb-6 text-sm">
            {/* Transaction & Status Summary */}
            <div className="grid grid-cols-2 gap-3.5 rounded-lg border border-border bg-surface-subtle/50 p-4">
              <div>
                <p className="text-xs text-muted-foreground">Payment Status</p>
                <div className="mt-1">
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Order Status</p>
                <div className="mt-1">
                  <StatusBadge status={order.orderStatus} />
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Payment Gateway</p>
                <p className="mt-1 text-xs font-medium text-foreground">
                  {gatewayLabel}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {order.paidAt ? "Paid At" : "Created At"}
                </p>
                <p className="mt-1 text-xs text-foreground">
                  {formatDateTime(order.paidAt || order.createdAt)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground">Transaction ID</p>
                <p className="mt-1 break-all font-mono text-xs font-medium text-foreground">
                  {order.transactionId || "Pending verification"}
                </p>
              </div>
            </div>

            {/* Purchased Items & Downloads */}
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Purchased Products ({order.items.length})
              </p>

              <ul className="space-y-2.5">
                {order.items.map((item) => (
                  <li
                    key={`${order._id}-${item.productId}`}
                    className="rounded-lg border border-border bg-card p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <Link
                        href={`/products/${item.productId}`}
                        className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded border border-border bg-muted"
                      >
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
                            alt={item.productName}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <ImageOff className="size-3.5" aria-hidden="true" />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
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
                          <span>· Qty {item.quantity}</span>
                        </div>
                        {item.lastDownloadedAt && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-success">
                            <CheckCircle2
                              className="size-3"
                              aria-hidden="true"
                            />
                            Downloaded {formatDateTime(item.lastDownloadedAt)}
                          </p>
                        )}
                      </div>
                    </div>

                    {isPaid && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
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
                          Download Asset
                        </a>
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
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pricing Breakdown */}
            <div className="space-y-2 rounded-lg border border-border bg-surface-subtle/50 p-4 text-xs tabular-nums">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Creator Discount</span>
                <span className={order.discountAmount > 0 ? "text-success" : ""}>
                  {order.discountAmount > 0
                    ? `-${formatPrice(order.discountAmount)}`
                    : "$0.00"}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between font-heading text-sm font-semibold text-foreground">
                <span>Total Amount</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
              {paidInBdt && (
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Gateway Charge (BDT)</span>
                  <span className="font-mono font-medium text-primary">
                    {formatCurrency(order.gatewayAmount as number, "BDT")} BDT
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
