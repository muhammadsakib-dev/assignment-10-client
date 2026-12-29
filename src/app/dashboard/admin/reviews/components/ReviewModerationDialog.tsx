"use client";

import type { FormEvent } from "react";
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

interface ReviewModerationDialogProps {
  open: boolean;
  reason: string;
  isSubmitting: boolean;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function ReviewModerationDialog({
  open,
  reason,
  isSubmitting,
  onReasonChange,
  onClose,
  onSubmit,
}: ReviewModerationDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Remove Customer Review</DialogTitle>
            <DialogDescription>
              Provide a moderation reason (minimum 5 characters). Removing a
              review hides it from the marketplace and updates the product
              average rating.
            </DialogDescription>
          </DialogHeader>

          <Textarea
            aria-label="Reason for removing review"
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="Reason for moderation (e.g., spam links, abusive language, off-topic content)..."
            rows={4}
            required
            minLength={5}
            maxLength={500}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting ? "Removing..." : "Confirm Removal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
