"use client";

import { cn } from "cn";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Eye,
  ShieldCheck,
  Users,
} from "lucide-react";
import { StatusBadge } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminUserRecord, ApiPaginationMeta, UserRole } from "@/types";
import { formatAdminDate } from "../../components/admin-utils";

interface AdminUsersTableProps {
  currentUserId: string;
  users: AdminUserRecord[];
  meta: ApiPaginationMeta;
  page: number;
  isFetching: boolean;
  isRolePending: boolean;
  isStatusPending: boolean;
  onPageChange: (nextPage: number) => void;
  onRoleChange: (userId: string, role: UserRole) => void;
  onInspect: (user: AdminUserRecord) => void;
  onToggleStatus: (user: AdminUserRecord) => void;
}

export function AdminUsersTable({
  currentUserId,
  users,
  meta,
  page,
  isFetching,
  isRolePending,
  isStatusPending,
  onPageChange,
  onRoleChange,
  onInspect,
  onToggleStatus,
}: AdminUsersTableProps) {
  return (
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
                        disabled={isSelf || isRolePending}
                        onChange={(e) =>
                          onRoleChange(user._id, e.target.value as UserRole)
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
                          onClick={() => onInspect(user)}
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
                          disabled={isSelf || isStatusPending}
                          onClick={() => onToggleStatus(user)}
                          className={cn(
                            "h-8 gap-1 px-2.5 text-xs",
                            user.accountStatus === "active"
                              ? "border-destructive/30 text-destructive hover:bg-destructive-subtle hover:text-destructive dark:border-destructive/40 dark:hover:bg-destructive-subtle"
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
            <span className="font-medium text-foreground">
              {meta.currentPage}
            </span>{" "}
            of{" "}
            <span className="font-medium text-foreground">
              {meta.totalPages}
            </span>{" "}
            ({meta.totalCount} users)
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
