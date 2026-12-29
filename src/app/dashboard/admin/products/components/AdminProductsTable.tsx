"use client";

import { cn } from "cn";
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageOff,
  Package,
  Trash2,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type AdminProductRecord,
  type ApiPaginationMeta,
  formatFileSize,
  formatPrice,
} from "@/types";
import {
  formatAdminDate,
  getCategoryRefName,
  getUserRefInfo,
} from "../../components/admin-utils";

interface AdminProductsTableProps {
  products: AdminProductRecord[];
  meta: ApiPaginationMeta;
  page: number;
  isFetching: boolean;
  isStatusPending: boolean;
  isDeletePending: boolean;
  onPageChange: (nextPage: number) => void;
  onInspect: (product: AdminProductRecord) => void;
  onApprove: (productId: string) => void;
  onReject: (product: AdminProductRecord) => void;
  onArchive: (productId: string) => void;
  onDelete: (product: AdminProductRecord) => void;
}

export function AdminProductsTable({
  products,
  meta,
  page,
  isFetching,
  isStatusPending,
  isDeletePending,
  onPageChange,
  onInspect,
  onApprove,
  onReject,
  onArchive,
  onDelete,
}: AdminProductsTableProps) {
  return (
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
                  product.discountPrice > 0 &&
                  product.discountPrice < product.regularPrice;
                const effectivePrice = hasDiscount
                  ? (product.discountPrice ?? product.regularPrice)
                  : product.regularPrice;

                return (
                  <TableRow key={product._id}>
                    <TableCell className="min-w-60 max-w-72">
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
                            {formatFileSize(product.fileSize)})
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
                          onClick={() => onInspect(product)}
                          className="h-8 gap-1 px-2 text-xs"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Inspect
                        </Button>

                        {product.status !== "approved" ? (
                          <Button
                            type="button"
                            size="sm"
                            disabled={isStatusPending}
                            onClick={() => onApprove(product._id)}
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
                            disabled={isStatusPending}
                            onClick={() => onReject(product)}
                            className="h-8 gap-1 border-destructive/30 px-2 text-xs text-destructive hover:bg-destructive-subtle hover:text-destructive dark:border-destructive/40 dark:hover:bg-destructive-subtle"
                          >
                            <XCircle className="size-3.5" aria-hidden="true" />
                            Reject
                          </Button>
                        ) : null}

                        {product.status !== "archived" ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isStatusPending}
                            onClick={() => onArchive(product._id)}
                            className="h-8 gap-1 px-2 text-xs"
                          >
                            <Archive className="size-3.5" aria-hidden="true" />
                            Archive
                          </Button>
                        ) : null}

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isDeletePending}
                          onClick={() => onDelete(product)}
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
            <span className="font-medium text-foreground">
              {meta.currentPage}
            </span>{" "}
            of{" "}
            <span className="font-medium text-foreground">
              {meta.totalPages}
            </span>{" "}
            ({meta.totalCount} products)
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isFetching}
              onClick={() => onPageChange(Math.max(1, page - 1))}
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
              onClick={() => onPageChange(Math.min(meta.totalPages, page + 1))}
              className="h-8 gap-1 px-2.5 text-xs"
            >
              Next
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
