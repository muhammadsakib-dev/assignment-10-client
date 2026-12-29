"use client";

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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { AccountStatus, AdminUserRecord } from "@/types";
import { formatAdminDate } from "../../components/admin-utils";

interface UserInspectionSheetProps {
  inspectUser: AdminUserRecord | null;
  onCloseInspect: () => void;
  statusTarget: AdminUserRecord | null;
  onCloseStatus: () => void;
  onConfirmStatus: (userId: string, accountStatus: AccountStatus) => void;
  isStatusPending: boolean;
}

export function UserInspectionSheet({
  inspectUser,
  onCloseInspect,
  statusTarget,
  onCloseStatus,
  onConfirmStatus,
  isStatusPending,
}: UserInspectionSheetProps) {
  return (
    <>
      {/* Block / Unblock Confirmation */}
      <AlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) onCloseStatus();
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
              disabled={isStatusPending}
              onClick={() => {
                if (!statusTarget) return;
                onConfirmStatus(
                  statusTarget._id,
                  statusTarget.accountStatus === "active"
                    ? "blocked"
                    : "active",
                );
              }}
            >
              {isStatusPending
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
          if (!open) onCloseInspect();
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader className="pr-12">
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
                {inspectUser.sellerVerification?.notes ? (
                  <p className="text-xs text-muted-foreground">
                    Note: {inspectUser.sellerVerification.notes}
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
    </>
  );
}
