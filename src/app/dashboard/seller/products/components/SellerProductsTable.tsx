"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageOff,
  PackageOpen,
  Pencil,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type ApiPaginationMeta,
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  type SellerProductRecord,
} from "@/types";

interface SellerProductsTableProps {
  products: SellerProductRecord[];
  meta: ApiPaginationMeta;
  isFetching: boolean;
  onPageChange: (nextPage: number) => void;
  onEdit: (product: SellerProductRecord) => void;
  onDelete: (product: SellerProductRecord) => void;
}

function formatDate(dateInput?: string): string {
  if (!dateInput) return "—";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function SellerProductsTable({
  products,
  meta,
  isFetching,
  onPageChange,
  onEdit,
  onDelete,
}: SellerProductsTableProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-16 text-center">
        <PackageOpen
          className="size-8 text-muted-foreground/60"
          aria-hidden="true"
        />
        <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
          No products in this view
        </h3>
        <p className="mt-1.5 max-w-sm text-xs text-muted-foreground sm:text-sm">
          Publish your first digital asset to submit it for Admin review.
        </p>
        <Link
          href="/dashboard/seller/products/add"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "mt-4 h-9 bg-card",
          })}
        >
          Add Digital Product
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface-subtle/50">
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              const { effectivePrice, regularPrice, hasDiscount } =
                getProductPricing(product);
              const isArchived = product.status === "archived";

              return (
                <TableRow key={product._id}>
                  <TableCell className="min-w-[240px] max-w-72">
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
                            <ImageOff className="size-3.5" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-medium text-foreground">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] uppercase text-muted-foreground">
                          {product.fileType}
                        </p>
                        {product.status === "rejected" &&
                          product.rejectionReason && (
                            <p className="mt-1.5 flex items-start gap-1 rounded border border-destructive/30 bg-destructive-subtle px-2 py-1 text-[11px] leading-snug text-destructive whitespace-normal">
                              <AlertCircle
                                className="mt-0.5 size-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{product.rejectionReason}</span>
                            </p>
                          )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {getProductCategoryName(product)}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    <span className="font-medium text-foreground">
                      {formatPrice(effectivePrice)}
                    </span>
                    {hasDiscount && (
                      <span className="ml-1.5 text-xs text-muted-foreground line-through">
                        {formatPrice(regularPrice)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {product.totalSales}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {product.reviewCount > 0
                      ? `★ ${product.averageRating.toFixed(1)}`
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={product.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDate(product.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      {product.status === "approved" && (
                        <Link
                          href={`/products/${product._id}`}
                          aria-label={`View ${product.name}`}
                          className={buttonVariants({
                            variant: "ghost",
                            size: "icon-sm",
                          })}
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Link>
                      )}
                      {!isArchived && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => onEdit(product)}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Button>
                      )}
                      {!isArchived && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete or archive ${product.name}`}
                          onClick={() => onDelete(product)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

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
              onClick={() => onPageChange(Math.max(1, meta.currentPage - 1))}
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
              onClick={() =>
                onPageChange(Math.min(meta.totalPages, meta.currentPage + 1))
              }
              className="h-8 gap-1 text-xs"
            >
              Next
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
