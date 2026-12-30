"use client";

import { ArrowRight, Download, ImageOff, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { calculateOrderTotals } from "@/stores";
import {
  formatFileSize,
  formatPrice,
  getProductSellerInfo,
  type MarketplaceProduct,
} from "@/types";

interface ProductOrderSheetProps {
  product: MarketplaceProduct;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductOrderSheet({
  product,
  open,
  onOpenChange,
}: ProductOrderSheetProps) {
  const router = useRouter();

  const seller = getProductSellerInfo(product);
  const totals = calculateOrderTotals([product]);

  const handleContinueToPayment = () => {
    onOpenChange(false);
    router.push(`/payment?productId=${product._id}`);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-5 py-4 pr-12">
          <SheetTitle className="font-heading text-base font-semibold tracking-tight">
            Order Summary
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Review your order summary, then complete payment securely with
            Stripe on the next page.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Selected Digital Product */}
          <div className="flex items-start gap-3.5 rounded-lg border border-border bg-card p-3.5">
            <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded border border-border bg-muted">
              {product.thumbnail ? (
                <Image
                  src={product.thumbnail}
                  alt={product.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <ImageOff className="size-4" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-heading text-sm font-semibold leading-snug text-foreground">
                {product.name}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                By {seller.name}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase text-muted-foreground">
                {product.fileType} · {formatFileSize(product.fileSize)}
              </p>
            </div>
          </div>

          {/* Itemized Breakdown */}
          <div className="space-y-3 rounded-lg border border-border bg-surface-subtle/50 p-4 text-sm tabular-nums">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatPrice(totals.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Creator Discount</span>
              <span className={totals.discountAmount > 0 ? "text-success" : ""}>
                {totals.discountAmount > 0
                  ? `-${formatPrice(totals.discountAmount)}`
                  : "$0.00"}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between font-heading text-base font-semibold text-foreground">
              <span>Final Amount</span>
              <span>{formatPrice(totals.totalAmount)}</span>
            </div>
          </div>

          {/* Assurances */}
          <div className="space-y-2.5 rounded-lg border border-border bg-card p-4 text-xs text-muted-foreground">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                You will complete payment securely with Stripe (USD) on the next
                dedicated payment page. Amount is always verified server-side.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Download
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                Your downloadable asset unlocks immediately in Buyer Purchases
                after payment.
              </span>
            </div>
          </div>
        </div>

        <SheetFooter className="border-t border-border bg-surface-subtle/50 px-5 py-4">
          <Button
            type="button"
            size="lg"
            onClick={handleContinueToPayment}
            className="h-10 w-full gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Continue to Payment
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9 w-full rounded-md"
          >
            Cancel
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
