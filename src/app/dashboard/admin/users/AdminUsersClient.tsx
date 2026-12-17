"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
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
import { ApiClientError, apiFetch } from "@/lib/api";
import type {
  AccountStatus,
  AdminUserRecord,
  ApiPaginationMeta,
  UserRole,
} from "@/types";
import { formatAdminDate } from "../admin-utils";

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

      {/* Users Table */}
      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Users
              className="size-8 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-base font-semibold text-foreground">
              No matching users found
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Adjust your search query or role/status filter to view registered
              accounts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Seller State</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={cn(isFetching && "opacity-60")}>
                {users.map((user) => {
                  const isSelf = user._id === currentUserId;
                  return (
                    <TableRow key={user._id}>
                      <TableCell>
                        <div className="min-w-44">
                          <p className="font-medium text-foreground">
                            {user.name}
                            {isSelf ? (
                              <span className="ml-1.5 rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary">
                                You
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <NativeSelect
                          size="sm"
                          value={user.role}
                          disabled={isSelf || roleMutation.isPending}
                          onChange={(e) =>
                            roleMutation.mutate({
                              userId: user._id,
                              role: e.target.value as UserRole,
                            })
                          }
                          className="w-28 capitalize"
                          aria-label={`Change role for ${user.name}`}
                        >
                          <NativeSelectOption value="buyer">
                            Buyer
                          </NativeSelectOption>
                          <NativeSelectOption value="seller">
                            Seller
                          </NativeSelectOption>
                          <NativeSelectOption value="admin">
                            Admin
                          </NativeSelectOption>
                        </NativeSelect>
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={user.accountStatus} />
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="capitalize text-muted-foreground">
                            App: {user.sellerApplication?.status ?? "none"}
                          </span>
                          {user.role === "seller" ? (
                            <span className="capitalize text-muted-foreground">
                              Verify:{" "}
                              {user.sellerVerification?.status ?? "unverified"}
                            </span>
                          ) : null}
                        </div>
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {formatAdminDate(user.createdAt)}
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setInspectUser(user)}
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            Details
                          </Button>
                          <Button
                            type="button"
                            variant={
                              user.accountStatus === "active"
                                ? "outline"
                                : "default"
                            }
                            size="sm"
                            disabled={isSelf || statusMutation.isPending}
                            onClick={() => setStatusTarget(user)}
                            className={cn(
                              "h-8 gap-1 px-2.5 text-xs",
                              user.accountStatus === "active"
                                ? "border-destructive/30 text-destructive hover:bg-destructive-subtle"
                                : "",
                            )}
                          >
                            {user.accountStatus === "active" ? (
                              <>
                                <Ban className="size-3.5" aria-hidden="true" />
                                Block
                              </>
                            ) : (
                              <>
                                <ShieldCheck
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Unblock
                              </>
                            )}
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
              ({meta.total} users)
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

      {/* Block / Unblock Confirmation */}
      <AlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {statusTarget?.accountStatus === "active"
                ? `Block ${statusTarget.name}?`
                : `Unblock ${statusTarget?.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusTarget?.accountStatus === "active"
                ? "Blocked accounts lose immediate access to checkout, downloads, seller operations, and all authenticated endpoints."
                : "Restoring this account re-enables platform authentication and permitted role capabilities."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={statusMutation.isPending}
              onClick={() => {
                if (!statusTarget) return;
                statusMutation.mutate({
                  userId: statusTarget._id,
                  accountStatus:
                    statusTarget.accountStatus === "active"
                      ? "blocked"
                      : "active",
                });
              }}
            >
              {statusMutation.isPending
                ? "Saving..."
                : statusTarget?.accountStatus === "active"
                  ? "Confirm Block"
                  : "Confirm Unblock"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* User Inspection Sheet */}
      <Sheet
        open={Boolean(inspectUser)}
        onOpenChange={(open) => {
          if (!open) setInspectUser(null);
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{inspectUser?.name ?? "User Account"}</SheetTitle>
            <SheetDescription>{inspectUser?.email}</SheetDescription>
          </SheetHeader>

          {inspectUser ? (
            <div className="mt-6 space-y-5 px-4 pb-6 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-subtle/50 p-3.5">
                <div>
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="mt-0.5 font-medium capitalize text-foreground">
                    {inspectUser.role}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <div className="mt-0.5">
                    <StatusBadge status={inspectUser.accountStatus} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Joined</p>
                  <p className="mt-0.5 text-foreground">
                    {formatAdminDate(inspectUser.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">User ID</p>
                  <p className="mt-0.5 truncate font-mono text-xs text-foreground">
                    {inspectUser._id}
                  </p>
                </div>
              </div>

              {inspectUser.bio ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Bio
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                    {inspectUser.bio}
                  </p>
                </div>
              ) : null}

              <div className="space-y-2 rounded-lg border border-border p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Seller Application
                  </p>
                  <StatusBadge
                    status={inspectUser.sellerApplication?.status ?? "none"}
                  />
                </div>
                {inspectUser.sellerApplication?.storeName ? (
                  <p className="font-medium text-foreground">
                    {inspectUser.sellerApplication.storeName}
                  </p>
                ) : null}
                {inspectUser.sellerApplication?.storeDescription ? (
                  <p className="text-xs text-muted-foreground">
                    {inspectUser.sellerApplication.storeDescription}
                  </p>
                ) : null}
                {inspectUser.sellerApplication?.rejectionReason ? (
                  <p className="rounded bg-destructive-subtle px-2.5 py-1.5 text-xs text-destructive">
                    Rejection reason:{" "}
                    {inspectUser.sellerApplication.rejectionReason}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2 rounded-lg border border-border p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Creator Verification
                  </p>
                  <StatusBadge
                    status={
                      inspectUser.sellerVerification?.status ?? "unverified"
                    }
                  />
                </div>
                {inspectUser.sellerVerification?.note ? (
                  <p className="text-xs text-muted-foreground">
                    Note: {inspectUser.sellerVerification.note}
                  </p>
                ) : null}
                {inspectUser.sellerVerification?.rejectionReason ? (
                  <p className="rounded bg-destructive-subtle px-2.5 py-1.5 text-xs text-destructive">
                    Rejection reason:{" "}
                    {inspectUser.sellerVerification.rejectionReason}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
