"use client";

import { StatusBadge } from "@/components/dashboard";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { type AdminPaymentRecord, formatCurrency } from "@/types";
import {
  formatAdminDate,
  getOrderRefNumber,
} from "../../components/admin-utils";

interface PaymentAuditSheetProps {
  payment: AdminPaymentRecord | null;
  onClose: () => void;
}

export function PaymentAuditSheet({
  payment,
  onClose,
}: PaymentAuditSheetProps) {
  return (
    <Sheet
      open={Boolean(payment)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader className="pr-12">
          <SheetTitle>Gateway Verification Summary</SheetTitle>
          <SheetDescription className="break-all font-mono text-xs">
            {payment?.transactionId}
          </SheetDescription>
        </SheetHeader>

        {payment ? (
          <div className="mt-6 space-y-4 px-4 pb-6 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-subtle/50 p-3.5">
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="mt-1">
                  <StatusBadge status={payment.status} />
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Gateway</p>
                <p className="mt-1 font-medium uppercase text-foreground">
                  {payment.gateway}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className="mt-1 font-medium text-foreground">
                  {formatCurrency(payment.amount, payment.currency)}{" "}
                  {payment.currency}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Order #</p>
                <p className="mt-1 font-mono text-xs text-foreground">
                  {getOrderRefNumber(payment.orderId)}
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-border p-3.5 text-xs">
              <p className="font-medium uppercase tracking-wider text-muted-foreground">
                Non-Sensitive Gateway Metadata
              </p>
              <div className="flex justify-between gap-2">
                <span className="shrink-0 text-muted-foreground">
                  Payment Intent / Session
                </span>
                <span className="min-w-0 truncate font-mono text-foreground">
                  {payment.gatewaySummary?.paymentIntentId || "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="shrink-0 text-muted-foreground">
                  Method Type
                </span>
                <span className="min-w-0 truncate capitalize text-foreground">
                  {payment.gatewaySummary?.paymentMethodType || "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="shrink-0 text-muted-foreground">
                  Gateway Status
                </span>
                <span className="min-w-0 truncate capitalize text-foreground">
                  {payment.gatewaySummary?.gatewayStatus || "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="shrink-0 text-muted-foreground">
                  Validated At
                </span>
                <span className="min-w-0 truncate text-foreground">
                  {formatAdminDate(payment.validatedAt, true)}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
