"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardRefreshButton } from "@/components/dashboard";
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
import { buttonVariants } from "@/components/ui/button";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import type {
  ApiPaginationMeta,
  ProductCategoryRef,
  SellerProductRecord,
  SellerProductStatus,
} from "@/types";
import { EditProductSheet, SellerProductsTable } from "./components";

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

  useEffect(() => {
    if (!isFetching && meta.totalPages >= 1 && page > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [isFetching, meta.totalPages, page]);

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

        <div className="flex flex-wrap items-center gap-2.5">
          <DashboardRefreshButton
            queryKeys={[["seller", "products"]]}
            refreshServer
            isFetching={isFetching}
          />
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

      <SellerProductsTable
        products={products}
        meta={meta}
        isFetching={isFetching}
        onPageChange={setPage}
        onEdit={setEditingProduct}
        onDelete={setDeletingProduct}
      />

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
