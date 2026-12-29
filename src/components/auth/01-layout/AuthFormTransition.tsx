"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface AuthFormTransitionProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthFormTransition({
  eyebrow,
  title,
  description,
  children,
}: AuthFormTransitionProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const isRegister = pathname.startsWith("/register");

  const initialX = prefersReducedMotion ? 0 : isRegister ? -20 : 20;

  return (
    <motion.div
      initial={{ opacity: 0, x: initialX }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.4,
        delay: prefersReducedMotion ? 0 : 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="w-full"
    >
      <div className={isRegister ? "mb-4" : "mb-7"}>
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
          {eyebrow}
        </p>
        <h1
          className={
            isRegister
              ? "mt-1 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground"
              : "mt-2 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl"
          }
        >
          {title}
        </h1>
        <p
          className={
            isRegister
              ? "mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm"
              : "mt-2 text-sm leading-relaxed text-muted-foreground"
          }
        >
          {description}
        </p>
      </div>

      {children}
    </motion.div>
  );
}
