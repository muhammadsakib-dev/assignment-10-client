"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/05-motion";

interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
  delay?: number;
  y?: number;
  mode?: "mount" | "view";
}

export function MotionReveal({
  children,
  className,
  as = "div",
  delay = 0,
  y = 12,
  mode = "view",
}: MotionRevealProps) {
  const Component =
    as === "section"
      ? motion.section
      : as === "article"
        ? motion.article
        : motion.div;

  const transition = {
    duration: MOTION_DURATION.reveal,
    delay,
    ease: MOTION_EASE,
  };

  if (mode === "mount") {
    return (
      <Component
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition}
        className={className}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOTION_VIEWPORT}
      transition={transition}
      className={className}
    >
      {children}
    </Component>
  );
}
