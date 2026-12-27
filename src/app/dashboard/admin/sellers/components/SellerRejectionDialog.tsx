"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export interface SellerRejectTarget {
  kind: "applications" | "verifications";
  userId: string;
  label: string;
}

interface SellerRejectionDialogProps {
  target: SellerRejectTarget | null;
  reason: string;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
  isSubmitting: boolean;
}

export function SellerRejectionDialog({
  target,
  reason,
  onReasonChange,
  onClose,
  onSubmit,
  isSubmitting,
}: SellerRejectionDialogProps) {
  return (
    <Dialog
      open={Boolean(target)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              Reject{" "}
              {target?.kind === "applications"
                ? "Seller Application"
                : "Verification Request"}
            </DialogTitle>
            <DialogDescription>
              Provide a required explanation for{" "}
              <span className="font-medium text-foreground">
                {target?.label}
              </span>
              . The creator will see this reason.
            </DialogDescription>
          </DialogHeader>

          <div>
            <Textarea
              aria-label="Rejection reason"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Explain what needs to be improved before re-applying..."
              rows={4}
              required
              minLength={3}
              maxLength={500}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
