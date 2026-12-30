"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

interface AuthRedirectOverlayProps {
  open: boolean;
  title: string;
  subtitle: string;
}

export function AuthRedirectOverlay({
  open,
  title,
  subtitle,
}: AuthRedirectOverlayProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-busy="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 px-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 text-center shadow-2xl"
          >
            {/* Dual-ring orbital spinner */}
            <div className="relative mx-auto flex size-14 items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-spin rounded-full border-2 border-primary/20 border-t-primary"
              />
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary"
              >
                <ShieldCheck className="size-4" />
              </span>
            </div>

            <p className="mt-4 font-mono text-[10px] font-medium uppercase tracking-widest text-primary">
              PixelMart Workspace
            </p>
            <h2 className="mt-1 font-heading text-lg font-semibold tracking-tight text-foreground">
              {title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {subtitle}
            </p>

            {/* Continuous progress bar */}
            <div
              aria-hidden="true"
              className="mt-5 h-1 w-full overflow-hidden rounded-full bg-muted"
            >
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  duration: 1.15,
                  ease: "easeInOut",
                }}
                className="h-full w-1/2 rounded-full bg-primary"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
