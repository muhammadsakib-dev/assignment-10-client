"use client";

import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { type AdminProductRecord, formatFileSize, formatPrice } from "@/types";
import { getCategoryRefName } from "../../components/admin-utils";

interface ProductModerationDialogsProps {
  rejectTarget: AdminProductRecord | null;
  rejectionReason: string;
  onRejectionReasonChange: (value: string) => void;
  onCloseReject: () => void;
  onRejectSubmit: (event: React.FormEvent) => void;
  isStatusPending: boolean;
  deleteTarget: AdminProductRecord | null;
  onCloseDelete: () => void;
  onConfirmDelete: (productId: string) => void;
  isDeletePending: boolean;
  inspectProduct: AdminProductRecord | null;
  onCloseInspect: () => void;
}

export function ProductModerationDialogs({
  rejectTarget,
  rejectionReason,
  onRejectionReasonChange,
  onCloseReject,
  onRejectSubmit,
  isStatusPending,
  deleteTarget,
  onCloseDelete,
  onConfirmDelete,
  isDeletePending,
  inspectProduct,
  onCloseInspect,
}: ProductModerationDialogsProps) {
  return (
    <>
      {/* Reject Reason Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) onCloseReject();
        }}
      >
        <DialogContent>
          <form onSubmit={onRejectSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Reject Product Submission</DialogTitle>
              <DialogDescription>
                Explain why{" "}
                <span className="font-medium text-foreground">
                  {rejectTarget?.name}
                </span>{" "}
                cannot be published yet. The creator can review this feedback
                and resubmit.
              </DialogDescription>
            </DialogHeader>

            <Textarea
              aria-label="Product rejection reason"
              value={rejectionReason}
              onChange={(e) => onRejectionReasonChange(e.target.value)}
              placeholder="Specify missing metadata, licensing, preview quality, or policy issues..."
              rows={4}
              required
              minLength={3}
              maxLength={500}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onCloseReject}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isStatusPending}
              >
                {isStatusPending ? "Rejecting..." : "Confirm Reject"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete / Archive Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) onCloseDelete();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove &ldquo;{deleteTarget?.name}&rdquo;?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Products without purchase history are permanently deleted. If
              buyers have already purchased this item, PixelMart safely archives
              it instead so buyer download history remains intact.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeletePending}
              onClick={() => {
                if (deleteTarget) {
                  onConfirmDelete(deleteTarget._id);
                }
              }}
            >
              {isDeletePending ? "Processing..." : "Confirm Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Product Details Sheet */}
      <Sheet
        open={Boolean(inspectProduct)}
        onOpenChange={(open) => {
          if (!open) onCloseInspect();
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader className="pr-12">
            <SheetTitle>{inspectProduct?.name ?? "Product Details"}</SheetTitle>
            <SheetDescription>
              {inspectProduct
                ? `${getCategoryRefName(inspectProduct.categoryId)} · ${inspectProduct.fileType} · ${formatFileSize(inspectProduct.fileSize)}`
                : ""}
            </SheetDescription>
          </SheetHeader>

          {inspectProduct ? (
            <div className="mt-6 space-y-5 px-4 pb-6 text-sm">
              {inspectProduct.thumbnail ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-muted">
                  <Image
                    src={inspectProduct.thumbnail}
                    alt={inspectProduct.name}
                    fill
                    sizes="460px"
                    className="object-cover"
                  />
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-subtle/50 p-3.5">
                <StatusBadge status={inspectProduct.status} />
                <div className="text-right">
                  <span className="font-heading text-base font-semibold text-foreground">
                    {formatPrice(
                      typeof inspectProduct.discountPrice === "number" &&
                        inspectProduct.discountPrice > 0 &&
                        inspectProduct.discountPrice <
                          inspectProduct.regularPrice
                        ? inspectProduct.discountPrice
                        : inspectProduct.regularPrice,
                    )}
                  </span>
                  {inspectProduct.status === "approved" ? (
                    <Link
                      href={`/products/${inspectProduct._id}`}
                      className={buttonVariants({
                        variant: "link",
                        size: "sm",
                        className: "ml-2 h-auto p-0 text-xs",
                      })}
                    >
                      View public listing
                    </Link>
                  ) : null}
                </div>
              </div>

              {inspectProduct.rejectionReason ? (
                <div className="rounded-lg bg-destructive-subtle p-3 text-xs text-destructive">
                  <p className="font-semibold">Latest Rejection Reason</p>
                  <p className="mt-1">{inspectProduct.rejectionReason}</p>
                </div>
              ) : null}

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Short Summary
                </p>
                <p className="mt-1 text-foreground">
                  {inspectProduct.shortDescription}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Full Description
                </p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                  {inspectProduct.fullDescription}
                </p>
              </div>

              {inspectProduct.tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {inspectProduct.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
