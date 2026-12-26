"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  ImageOff,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";
import { calculateOrderTotals, useCartStore } from "@/stores";
import { formatPrice } from "@/types";

export function CartDrawer() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const [mounted, setMounted] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const items = useCartStore((state) => state.items);
  const isDrawerOpen = useCartStore((state) => state.isDrawerOpen);
  const setDrawerOpen = useCartStore((state) => state.setDrawerOpen);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visibleCount = mounted ? items.length : 0;
  const totals = calculateOrderTotals(mounted ? items : []);

  const userRecord = session?.user as Record<string, unknown> | undefined;
  const userRole =
    typeof userRecord?.role === "string" ? userRecord.role : undefined;

  const handleCheckout = async () => {
    if (items.length === 0) return;

    if (!session?.user) {
      setDrawerOpen(false);
      toast.info("Please sign in as a Buyer to complete checkout.");
      router.push(
        `/login?callbackUrl=${encodeURIComponent(pathname || "/explore")}`,
      );
      return;
    }

    if (userRole !== "buyer") {
      toast.error("Only Buyer accounts can purchase digital products.");
      return;
    }

    setIsCheckingOut(true);
    try {
      const response = await apiFetch<{ checkoutUrl: string | null }>(
        "/orders/checkout",
        {
          method: "POST",
          body: { items: items.map((item) => ({ productId: item.productId })) },
        },
      );

      if (response.data.checkoutUrl) {
        window.location.assign(response.data.checkoutUrl);
        return;
      }

      toast.error("Payment checkout link could not be generated.");
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to initiate payment right now.";
      toast.error(message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setDrawerOpen(true)}
        aria-label={
          visibleCount > 0
            ? `Open shopping cart (${visibleCount} items)`
            : "Open shopping cart"
        }
        className="relative h-9 w-9 rounded-md border border-border bg-card text-foreground/85 hover:bg-muted hover:text-foreground"
      >
        <ShoppingBag className="size-4" aria-hidden="true" />
        {visibleCount > 0 && (
          <motion.span
            key={visibleCount}
            initial={{ scale: 0.85 }}
            animate={{ scale: [0.85, 1.12, 1] }}
            transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
            className="absolute -top-1.5 -right-1.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-semibold leading-[18px] text-primary-foreground tabular-nums"
          >
            {visibleCount}
          </motion.span>
        )}
      </Button>

      <Sheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
        >
          <SheetHeader className="border-b border-border px-5 py-4 pr-12">
            <div className="flex items-center justify-between gap-2">
              <SheetTitle className="font-heading text-base font-semibold tracking-tight">
                Shopping Cart ({visibleCount})
              </SheetTitle>
              {visibleCount > 0 && (
                <button
                  type="button"
                  onClick={() => clearCart()}
                  className="text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
                >
                  Clear all
                </button>
              )}
            </div>
            <SheetDescription className="text-xs text-muted-foreground">
              Digital downloads unlock immediately after Stripe verification.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {visibleCount === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <div className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-subtle text-muted-foreground">
                  <ShoppingBag className="size-5" aria-hidden="true" />
                </div>
                <p className="mt-4 font-heading text-sm font-semibold text-foreground">
                  Your cart is empty
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Explore UI kits, Next.js templates, ebooks, and design assets
                  crafted by verified creators.
                </p>
                <Link
                  href="/explore"
                  onClick={() => setDrawerOpen(false)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "mt-4 h-9 gap-1.5",
                  })}
                >
                  Browse Marketplace
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {items.map((item) => {
                  const hasDiscount =
                    typeof item.discountPrice === "number" &&
                    item.discountPrice >= 0 &&
                    item.discountPrice < item.regularPrice;
                  const effectivePrice = hasDiscount
                    ? (item.discountPrice as number)
                    : item.regularPrice;

                  return (
                    <li
                      key={item.productId}
                      className="flex items-start gap-3 rounded-lg border border-border bg-card p-3"
                    >
                      <Link
                        href={`/products/${item.productId}`}
                        onClick={() => setDrawerOpen(false)}
                        className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded border border-border bg-muted"
                      >
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
                            alt={item.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <ImageOff className="size-4" aria-hidden="true" />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${item.productId}`}
                          onClick={() => setDrawerOpen(false)}
                          className="line-clamp-1 font-heading text-sm font-medium text-foreground transition-colors hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {item.sellerName} ·{" "}
                          <span className="font-mono uppercase">
                            {item.fileType}
                          </span>{" "}
                          · {item.fileSize}
                        </p>

                        <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                          <span className="text-sm font-semibold text-foreground">
                            {formatPrice(effectivePrice)}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs text-muted-foreground line-through">
                              {formatPrice(item.regularPrice)}
                            </span>
                          )}
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${item.name} from cart`}
                        onClick={() => removeItem(item.productId)}
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {visibleCount > 0 && (
            <SheetFooter className="border-t border-border bg-surface-subtle/50 px-5 py-4">
              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(totals.subtotal)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex items-center justify-between text-success">
                    <span>Discount</span>
                    <span>-{formatPrice(totals.discountAmount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex items-center justify-between font-heading text-base font-semibold text-foreground">
                  <span>Total</span>
                  <span>{formatPrice(totals.totalAmount)}</span>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={isCheckingOut}
                onClick={() => void handleCheckout()}
                className="mt-2 h-10 w-full gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    Proceed to Payment
                  </>
                )}
              </Button>
              <Link
                href="/checkout"
                onClick={() => setDrawerOpen(false)}
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "mt-2 h-9 w-full",
                })}
              >
                Review Full Checkout
              </Link>
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
