"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardRefreshButton } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import type {
  AdminProductRecord,
  ApiPaginationMeta,
  SellerProductStatus,
} from "@/types";
import { AdminProductsTable, ProductModerationDialogs } from "./components";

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

  useEffect(() => {
    if (!isFetching && meta.totalPages >= 1 && page > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [isFetching, meta.totalPages, page]);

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
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["explore"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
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
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["explore"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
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
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              Catalog Moderation
            </p>
            <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
              Product Management
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review new creator submissions, approve listings for public
              discovery, reject policy violations with feedback, or archive
              legacy items.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-9 items-center rounded-md border border-border bg-surface-subtle px-3 font-mono text-xs text-muted-foreground tabular-nums">
              {meta.totalCount} {meta.totalCount === 1 ? "product" : "products"}
            </span>
            <DashboardRefreshButton
              queryKeys={[["admin", "products"]]}
              isFetching={isFetching}
            />
          </div>
        </div>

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

      <AdminProductsTable
        products={products}
        meta={meta}
        page={page}
        isFetching={isFetching}
        isStatusPending={statusMutation.isPending}
        isDeletePending={deleteMutation.isPending}
        onPageChange={setPage}
        onInspect={setInspectProduct}
        onApprove={(productId) =>
          statusMutation.mutate({ productId, status: "approved" })
        }
        onReject={(product) => {
          setRejectionReason("");
          setRejectTarget(product);
        }}
        onArchive={(productId) =>
          statusMutation.mutate({ productId, status: "archived" })
        }
        onDelete={setDeleteTarget}
      />

      <ProductModerationDialogs
        rejectTarget={rejectTarget}
        rejectionReason={rejectionReason}
        onRejectionReasonChange={setRejectionReason}
        onCloseReject={() => {
          setRejectTarget(null);
          setRejectionReason("");
        }}
        onRejectSubmit={handleRejectSubmit}
        isStatusPending={statusMutation.isPending}
        deleteTarget={deleteTarget}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={(productId) => deleteMutation.mutate(productId)}
        isDeletePending={deleteMutation.isPending}
        inspectProduct={inspectProduct}
        onCloseInspect={() => setInspectProduct(null)}
      />
    </div>
  );
}
