"use client";

import { cn } from "cn";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Compass,
  Home,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { staggerContainerVariants, staggerItemVariants } from "@/lib/05-motion";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      {/* Architectural Grid + Soft Studio Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="bg-studio-grid absolute inset-0 opacity-[0.35] dark:opacity-[0.2]"
          style={{
            maskImage:
              "radial-gradient(ellipse 68% 60% at 50% 42%, black 20%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 68% 60% at 50% 42%, black 20%, transparent 100%)",
          }}
        />
        <div className="absolute top-1/4 left-1/2 h-80 w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-destructive/[0.07] blur-3xl dark:bg-destructive/[0.11]" />
      </div>

      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center"
      >
        {/* Studio Error Emblem */}
        <motion.div
          variants={staggerItemVariants}
          className="relative flex size-20 items-center justify-center rounded-2xl border border-border bg-card shadow-sm ring-1 ring-destructive/15 sm:size-24"
        >
          <div className="flex size-12 items-center justify-center rounded-xl bg-destructive-subtle text-destructive sm:size-14">
            <AlertTriangle className="size-6 sm:size-7" aria-hidden="true" />
          </div>
          <span className="absolute -top-2 -right-2 inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-destructive shadow-2xs">
            <ShieldAlert className="size-2.5" aria-hidden="true" />
            Error
          </span>
        </motion.div>

        {/* Status Pill */}
        <motion.div variants={staggerItemVariants} className="mt-6">
          <Badge
            variant="outline"
            className="h-6 gap-2 rounded-full border-border bg-card/90 px-3 font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-destructive"
            />
            Unexpected Runtime Error
          </Badge>
        </motion.div>

        {/* Headline & Safe Error Summary */}
        <motion.h1
          variants={staggerItemVariants}
          className="mt-4 font-heading text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl"
        >
          Something went wrong
        </motion.h1>

        <motion.p
          variants={staggerItemVariants}
          className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base"
        >
          We hit an unexpected issue while loading this view. You can retry the
          request or return to the PixelMart storefront safely.
        </motion.p>

        {error.digest && (
          <motion.p
            variants={staggerItemVariants}
            className="mt-3 rounded-md border border-border bg-surface-subtle/70 px-3 py-1 font-mono text-[11px] text-muted-foreground"
          >
            Reference ID: {error.digest}
          </motion.p>
        )}

        {/* Recovery Actions */}
        <motion.div
          variants={staggerItemVariants}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <Button
            type="button"
            size="lg"
            onClick={reset}
            className="h-10 gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-2xs hover:bg-primary-hover"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try Again
          </Button>

          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 rounded-md border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-muted",
            )}
          >
            <Home className="size-4" aria-hidden="true" />
            Back to Home
          </Link>

          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              "h-10 gap-2 rounded-md px-4 text-sm font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            <Compass className="size-4" aria-hidden="true" />
            Explore Catalog
          </Link>
        </motion.div>
      </motion.div>
    </main>
  );
}
