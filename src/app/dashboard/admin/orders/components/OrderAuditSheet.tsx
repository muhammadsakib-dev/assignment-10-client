"use client";

import { StatusBadge } from "@/components/dashboard";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { type AdminOrderRecord, formatCurrency, formatPrice } from "@/types";
import { formatAdminDate } from "../../components/admin-utils";

interface OrderAuditSheetProps {
  order: AdminOrderRecord | null;
  onClose: () => void;
}

export function OrderAuditSheet({ order, onClose }: OrderAuditSheetProps) {
  return (
    <Sheet
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader className="pr-12">
          <SheetTitle>Order {order?.orderNumber}</SheetTitle>
          <SheetDescription>{order?.buyerEmail}</SheetDescription>
        </SheetHeader>

        {order ? (
          <div className="mt-6 space-y-5 px-4 pb-6 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-subtle/50 p-3.5">
              <div>
                <p className="text-xs text-muted-foreground">Order Status</p>
                <div className="mt-1">
                  <StatusBadge status={order.orderStatus} />
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Payment Status</p>
                <div className="mt-1">
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Payment Gateway</p>
                <p className="mt-1 text-xs font-medium uppercase text-foreground">
                  {order.paymentGateway || "stripe"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paid At</p>
                <p className="mt-1 text-xs text-foreground">
                  {formatAdminDate(order.paidAt, true)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground">Transaction ID</p>
                <p className="mt-1 break-all font-mono text-xs text-foreground">
                  {order.transactionId || "—"}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Line Items &amp; Commission Split
              </p>
              <div className="space-y-2.5">
                {order.items.map((item) => {
                  const itemKey =
                    typeof item.productId === "string"
                      ? item.productId
                      : item.productId._id;
                  return (
                    <div
                      key={itemKey}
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
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>Qty: {item.quantity}</span>
                        <span>Fee (10%): {formatPrice(item.commission)}</span>
                        <span>
                          Seller (90%): {formatPrice(item.netEarnings)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 rounded-lg border border-border bg-surface-subtle/50 p-3.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Discount</span>
                <span>-{formatPrice(order.discountAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-1.5 text-sm font-semibold text-foreground">
                <span>Total Charged</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
              {order.gatewayCurrency === "BDT" &&
                typeof order.gatewayAmount === "number" && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Gateway Charge (BDT)</span>
                    <span className="font-mono font-medium text-primary">
                      {formatCurrency(order.gatewayAmount, "BDT")} BDT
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
