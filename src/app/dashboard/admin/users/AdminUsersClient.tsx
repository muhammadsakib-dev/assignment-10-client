"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardRefreshButton } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import type {
  AccountStatus,
  AdminUserRecord,
  ApiPaginationMeta,
  UserRole,
} from "@/types";
import { AdminUsersTable, UserInspectionSheet } from "./components";

interface AdminUsersClientProps {
  currentUserId: string;
  initialUsers: AdminUserRecord[];
  initialMeta: ApiPaginationMeta;
}

export function AdminUsersClient({
  currentUserId,
  initialUsers,
  initialMeta,
}: AdminUsersClientProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [statusFilter, setStatusFilter] = useState<AccountStatus | "">("");
  const [inspectUser, setInspectUser] = useState<AdminUserRecord | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUserRecord | null>(
    null,
  );

  const isDefaultQuery =
    page === 1 && !appliedSearch && !roleFilter && !statusFilter;

  const buildQueryUrl = () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (appliedSearch) params.set("search", appliedSearch);
    if (roleFilter) params.set("role", roleFilter);
    if (statusFilter) params.set("accountStatus", statusFilter);
    return `/admin/users?${params.toString()}`;
  };

  const { data: result, isFetching } = useQuery({
    queryKey: ["admin", "users", page, appliedSearch, roleFilter, statusFilter],
    queryFn: async () => {
      const res = await apiFetch<AdminUserRecord[]>(buildQueryUrl());
      return {
        items: res.data,
        meta: res.meta ?? initialMeta,
      };
    },
    initialData: isDefaultQuery
      ? { items: initialUsers, meta: initialMeta }
      : undefined,
  });

  const users = result?.items ?? [];
  const meta = result?.meta ?? initialMeta;

  const roleMutation = useMutation({
    mutationFn: async ({
      userId,
      role,
    }: {
      userId: string;
      role: UserRole;
    }) => {
      const res = await apiFetch<AdminUserRecord>(
        `/admin/users/${userId}/role`,
        {
          method: "PATCH",
          body: { role },
        },
      );
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(`${updated.name}'s role updated to ${updated.role}.`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update user role.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({
      userId,
      accountStatus,
    }: {
      userId: string;
      accountStatus: AccountStatus;
    }) => {
      const res = await apiFetch<AdminUserRecord>(
        `/admin/users/${userId}/status`,
        {
          method: "PATCH",
          body: { accountStatus },
        },
      );
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(
        updated.accountStatus === "blocked"
          ? `${updated.name} has been blocked.`
          : `${updated.name}'s account has been restored.`,
      );
      setStatusTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update account status.",
      );
    },
  });

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  function handleClearFilters() {
    setSearchInput("");
    setAppliedSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              Access Control
            </p>
            <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
              User Management
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Assign platform roles across Buyers, Sellers, and Admins, inspect
              account details, or block abusive accounts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-9 items-center rounded-md border border-border bg-surface-subtle px-3 font-mono text-xs text-muted-foreground tabular-nums">
              {meta.totalCount} {meta.totalCount === 1 ? "user" : "users"}
            </span>
            <DashboardRefreshButton
              queryKeys={[["admin", "users"]]}
              isFetching={isFetching}
            />
          </div>
        </div>

        {/* Filters */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by user name or email..."
              className="h-9 pl-9"
              aria-label="Search users"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <NativeSelect
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as UserRole | "");
                setPage(1);
              }}
              className="w-36"
              aria-label="Filter by role"
            >
              <NativeSelectOption value="">All roles</NativeSelectOption>
              <NativeSelectOption value="buyer">Buyer</NativeSelectOption>
              <NativeSelectOption value="seller">Seller</NativeSelectOption>
              <NativeSelectOption value="admin">Admin</NativeSelectOption>
            </NativeSelect>

            <NativeSelect
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as AccountStatus | "");
                setPage(1);
              }}
              className="w-36"
              aria-label="Filter by account status"
            >
              <NativeSelectOption value="">All statuses</NativeSelectOption>
              <NativeSelectOption value="active">Active</NativeSelectOption>
              <NativeSelectOption value="blocked">Blocked</NativeSelectOption>
            </NativeSelect>

            <Button type="submit" size="sm" className="h-9 px-4">
              Search
            </Button>

            {(appliedSearch || roleFilter || statusFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-9"
              >
                Reset
              </Button>
            )}
          </div>
        </form>
      </section>

      <AdminUsersTable
        currentUserId={currentUserId}
        users={users}
        meta={meta}
        page={page}
        isFetching={isFetching}
        isRolePending={roleMutation.isPending}
        isStatusPending={statusMutation.isPending}
        onPageChange={setPage}
        onRoleChange={(userId, role) => roleMutation.mutate({ userId, role })}
        onInspect={setInspectUser}
        onToggleStatus={setStatusTarget}
      />

      <UserInspectionSheet
        inspectUser={inspectUser}
        onCloseInspect={() => setInspectUser(null)}
        statusTarget={statusTarget}
        onCloseStatus={() => setStatusTarget(null)}
        onConfirmStatus={(userId, accountStatus) =>
          statusMutation.mutate({ userId, accountStatus })
        }
        isStatusPending={statusMutation.isPending}
      />
    </div>
  );
}
