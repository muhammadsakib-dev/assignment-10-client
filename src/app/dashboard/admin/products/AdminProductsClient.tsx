"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageOff,
  Package,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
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
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import {
  type AdminProductRecord,
  type ApiPaginationMeta,
  formatPrice,
  type SellerProductStatus,
} from "@/types";
import {
  formatAdminDate,
  getCategoryRefName,
  getUserRefInfo,
} from "../admin-utils";

interface AdminProductsClientProps {
  initialProducts: AdminProductRecord[];
  initialMeta: ApiPaginationMeta;
}

const STATUS_TABS: Array<{ label: string; value: SellerProductStatus | "" }> = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Archived", value: "archived" },
];

export function AdminProductsClient({
  initialProducts,
  initialMeta,
}: AdminProductsClientProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<SellerProductStatus | "">(
    "",
  );
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [inspectProduct, setInspectProduct] =
    useState<AdminProductRecord | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminProductRecord | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminProductRecord | null>(
    null,
  );

  const isDefaultQuery = page === 1 && !statusFilter && !appliedSearch;

  const buildQueryUrl = () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (statusFilter) params.set("status", statusFilter);
    if (appliedSearch) params.set("search", appliedSearch);
    return `/admin/products?${params.toString()}`;
  };

  const { data: result, isFetching } = useQuery({
    queryKey: ["admin", "products", page, statusFilter, appliedSearch],
    queryFn: async () => {
      const res = await apiFetch<AdminProductRecord[]>(buildQueryUrl());
      return {
        items: res.data,
        meta: res.meta ?? initialMeta,
      };
    },
    initialData: isDefaultQuery
      ? { items: initialProducts, meta: initialMeta }
      : undefined,
  });

  const products = result?.items ?? [];
  const meta = result?.meta ?? initialMeta;

  const statusMutation = useMutation({
    mutationFn: async ({
      productId,
      status,
      reason,
    }: {
      productId: string;
      status: "approved" | "rejected" | "archived";
      reason?: string;
    }) => {
      const res = await apiFetch<AdminProductRecord>(
        `/admin/products/${productId}/status`,
        {
          method: "PATCH",
          body: {
            status,
            ...(reason ? { rejectionReason: reason } : {}),
          },
        },
      );
      return res.data;
    },
    onSuccess: (updated, variables) => {
      const actionText =
        variables.status === "approved"
          ? "approved and published"
          : variables.status === "rejected"
            ? "rejected"
            : "archived";
      toast.success(`"${updated.name}" ${actionText}.`);
      setRejectTarget(null);
      setRejectionReason("");
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update product status.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await apiFetch<{ action: "deleted" | "archived" }>(
        `/admin/products/${productId}`,
        {
          method: "DELETE",
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(
        data.action === "archived"
          ? "Product has existing purchases and was archived instead."
          : "Product permanently deleted from catalog.",
      );
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to remove product.",
      );
    },
  });

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  function handleRejectSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!rejectTarget) return;
    const trimmed = rejectionReason.trim();
    if (trimmed.length < 3) {
      toast.error("Please provide a rejection reason (at least 3 characters).");
      return;
    }
    statusMutation.mutate({
      productId: rejectTarget._id,
      status: "rejected",
      reason: trimmed,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <section className="rounded-lg border border-border bg-card p-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Catalog Moderation
        </p>
        <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
          Product Management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review new creator submissions, approve listings for public discovery,
          reject policy violations with feedback, or archive legacy items.
        </p>

        <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  statusFilter === tab.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full items-center gap-2 lg:w-80"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search product title..."
                className="h-9 pl-9"
                aria-label="Search products"
              />
            </div>
            <Button type="submit" size="sm" className="h-9 px-3.5">
              Filter
            </Button>
          </form>
        </div>
      </section>

      {/* Products Table */}
      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Package
              className="size-8 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-base font-semibold text-foreground">
              No products match this view
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Switch status tabs or clear your search filter to inspect other
              catalog listings.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-subtle/50">
                  <TableHead>Product</TableHead>
                  <TableHead>Creator</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Sales</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={cn(isFetching && "opacity-60")}>
                {products.map((product) => {
                  const seller = getUserRefInfo(product.sellerId);
                  const categoryName = getCategoryRefName(product.categoryId);
                  const hasDiscount =
                    typeof product.discountPrice === "number" &&
                    product.discountPrice < product.regularPrice;
                  const effectivePrice = hasDiscount
                    ? (product.discountPrice ?? product.regularPrice)
                    : product.regularPrice;

                  return (
                    <TableRow key={product._id}>
                      <TableCell className="min-w-60">
                        <div className="flex items-start gap-3">
                          <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded border border-border bg-muted">
                            {product.thumbnail ? (
                              <Image
                                src={product.thumbnail}
                                alt={product.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                <ImageOff
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-heading text-sm font-medium text-foreground">
                              {product.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {categoryName} · {product.fileType} (
                              {product.fileSize})
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="min-w-36">
                          <p className="text-sm font-medium text-foreground">
                            {seller.storeName || seller.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {seller.email}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-sm font-medium text-foreground">
                          {formatPrice(effectivePrice)}
                        </div>
                        {hasDiscount ? (
                          <p className="text-xs text-muted-foreground line-through">
                            {formatPrice(product.regularPrice)}
                          </p>
                        ) : null}
                      </TableCell>

                      <TableCell className="font-mono text-xs text-foreground">
                        {product.totalSales}
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          <StatusBadge status={product.status} />
                          {product.status === "rejected" &&
                          product.rejectionReason ? (
                            <p className="max-w-44 truncate text-[11px] text-destructive">
                              {product.rejectionReason}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {formatAdminDate(product.createdAt)}
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setInspectProduct(product)}
                            className="h-8 gap-1 px-2 text-xs"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            Inspect
                          </Button>

                          {product.status !== "approved" ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={statusMutation.isPending}
                              onClick={() =>
                                statusMutation.mutate({
                                  productId: product._id,
                                  status: "approved",
                                })
                              }
                              className="h-8 gap-1 bg-primary px-2.5 text-xs text-primary-foreground hover:bg-primary-hover"
                            >
                              <CheckCircle2
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Approve
                            </Button>
                          ) : null}

                          {product.status !== "rejected" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={statusMutation.isPending}
                              onClick={() => {
                                setRejectionReason("");
                                setRejectTarget(product);
                              }}
                              className="h-8 gap-1 border-destructive/30 px-2 text-xs text-destructive hover:bg-destructive-subtle"
                            >
                              <XCircle
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Reject
                            </Button>
                          ) : null}

                          {product.status !== "archived" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={statusMutation.isPending}
                              onClick={() =>
                                statusMutation.mutate({
                                  productId: product._id,
                                  status: "archived",
                                })
                              }
                              className="h-8 gap-1 px-2 text-xs"
                            >
                              <Archive
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Archive
                            </Button>
                          ) : null}

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={deleteMutation.isPending}
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Delete ${product.name}`}
                            className="h-8 px-2 text-destructive hover:bg-destructive-subtle hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Page{" "}
              <span className="font-medium text-foreground">{meta.page}</span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {meta.totalPages}
              </span>{" "}
              ({meta.total} products)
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

      {/* Reject Reason Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectionReason("");
          }
        }}
      >
        <DialogContent>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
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
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Specify missing metadata, licensing, preview quality, or policy issues..."
              rows={4}
              required
              minLength={3}
              maxLength={500}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectionReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={statusMutation.isPending}
              >
                {statusMutation.isPending ? "Rejecting..." : "Confirm Reject"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete / Archive Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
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
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget._id);
                }
              }}
            >
              {deleteMutation.isPending ? "Processing..." : "Confirm Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Product Details Sheet */}
      <Sheet
        open={Boolean(inspectProduct)}
        onOpenChange={(open) => {
          if (!open) setInspectProduct(null);
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{inspectProduct?.name ?? "Product Details"}</SheetTitle>
            <SheetDescription>
              {inspectProduct
                ? `${getCategoryRefName(inspectProduct.categoryId)} · ${inspectProduct.fileType} · ${inspectProduct.fileSize}`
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
                      inspectProduct.discountPrice ??
                        inspectProduct.regularPrice,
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
    </div>
  );
}
