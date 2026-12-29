import { cn } from "cn";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const SUCCESS_STATUSES = new Set([
  "paid",
  "completed",
  "approved",
  "verified",
  "active",
]);

const WARNING_STATUSES = new Set(["pending"]);

const DESTRUCTIVE_STATUSES = new Set([
  "failed",
  "cancelled",
  "rejected",
  "blocked",
]);

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.trim().toLowerCase();

  const toneClass = SUCCESS_STATUSES.has(normalized)
    ? "bg-success-subtle text-success-foreground"
    : WARNING_STATUSES.has(normalized)
      ? "bg-warning-subtle text-warning-foreground"
      : DESTRUCTIVE_STATUSES.has(normalized)
        ? "bg-destructive-subtle text-destructive"
        : "bg-muted text-muted-foreground";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
        toneClass,
        className,
      )}
    >
      {status}
    </span>
  );
}
