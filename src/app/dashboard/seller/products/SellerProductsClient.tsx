"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageOff,
  PackageOpen,
  Pencil,
  PlusCircle,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiClientError, apiFetch } from "@/lib/api";
import {
  type ApiPaginationMeta,
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  type ProductCategoryRef,
  type SellerProductRecord,
  type SellerProductStatus,
} from "@/types";
import { EditProductSheet } from "./EditProductSheet";

interface SellerProductsClientProps {
  initialProducts: SellerProductRecord[];
  initialMeta: ApiPaginationMeta;
  categories: ProductCategoryRef[];
}

const STATUS_TABS: Array<{ label: string; value: SellerProductStatus | "" }> = [
  { label: "All", value: "" },
  { label: "Approved", value: "approved" },
  { label: "Pending", value: "pending" },
  { label: "Rejected", value: "rejected" },
  { label: "Archived", value: "archived" },
];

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

export function SellerProductsClient({
  initialProducts,
  initialMeta,
  categories,
}: SellerProductsClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<SellerProductStatus | "">(
    "",
  );
  const [editingProduct, setEditingProduct] =
    useState<SellerProductRecord | null>(null);
  const [deletingProduct, setDeletingProduct] =
    useState<SellerProductRecord | null>(null);

  const queryString = statusFilter
    ? `/seller/products?page=${page}&limit=10&status=${statusFilter}`
    : `/seller/products?page=${page}&limit=10`;

  const { data: result, isFetching } = useQuery({
    queryKey: ["seller", "products", page, statusFilter],
    queryFn: async () => apiFetch<SellerProductRecord[]>(queryString),
    initialData:
      page === 1 && statusFilter === ""
        ? { data: initialProducts, meta: initialMeta }
        : undefined,
    staleTime: 30_000,
  });

  const products = result?.data ?? [];
  const meta = result?.meta ?? initialMeta;

  const deleteMutation = useMutation({
    mutationFn: (productId: string) =>
      apiFetch<{ action: "deleted" | "archived" }>(
        `/seller/products/${productId}`,
        { method: "DELETE" },
      ),
    onSuccess: (res) => {
      toast.success(
        res.message ??
          (res.data.action === "archived"
            ? "Product archived to preserve buyer downloads"
            : "Product deleted"),
      );
      setDeletingProduct(null);
      void queryClient.invalidateQueries({ queryKey: ["seller"] });
      router.refresh();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to delete or archive product.",
      );
    },
  });

  const handleUpdated = () => {
    void queryClient.invalidateQueries({ queryKey: ["seller"] });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            My Digital Products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage listings, review Admin feedback on rejected items, or publish
            new assets.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products/add"
          className={buttonVariants({
            variant: "default",
            size: "sm",
            className:
              "h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          <PlusCircle className="size-3.5" aria-hidden="true" />
          Add Product
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="rounded-md border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground tabular-nums">
          {meta.totalCount} {meta.totalCount === 1 ? "listing" : "listings"}
        </span>
      </div>

      {products.length === 0 ? (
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
      ) : (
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
                    <TableCell className="min-w-[240px]">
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
                            onClick={() => setEditingProduct(product)}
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
                            onClick={() => setDeletingProduct(product)}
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
      )}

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

      <EditProductSheet
        product={editingProduct}
        categories={categories}
        onOpenChange={(open) => {
          if (!open) setEditingProduct(null);
        }}
        onUpdated={handleUpdated}
      />

      <AlertDialog
        open={Boolean(deletingProduct)}
        onOpenChange={(open) => {
          if (!open) setDeletingProduct(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove “{deletingProduct?.name}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Products without existing orders are deleted permanently. If
              buyers have already purchased this product, it is archived so
              buyers keep download access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deletingProduct) {
                  deleteMutation.mutate(deletingProduct._id);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Processing..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
