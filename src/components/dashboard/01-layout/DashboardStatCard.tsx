"use client";

import { cn } from "cn";
import { motion } from "framer-motion";
import type { ComponentType } from "react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";

interface DashboardStatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: ComponentType<{ className?: string }>;
  className?: string;
}

export function DashboardStatCard({
  label,
  value,
  helper,
  icon: Icon,
  className,
}: DashboardStatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
      className={cn(
        "flex flex-col justify-between rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-3">
        <p className="font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-[26px]">
          {value}
        </p>
        {helper && (
          <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
        )}
      </div>
    </motion.div>
  );
}
