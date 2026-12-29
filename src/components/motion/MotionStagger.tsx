"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  MOTION_VIEWPORT,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/lib/05-motion";

interface MotionStaggerProps {
  children: ReactNode;
  className?: string;
  mode?: "mount" | "view";
}

export function MotionStagger({
  children,
  className,
  mode = "view",
}: MotionStaggerProps) {
  if (mode === "mount") {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainerVariants}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={MOTION_VIEWPORT}
      variants={staggerContainerVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MotionStaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function MotionStaggerItem({
  children,
  className,
}: MotionStaggerItemProps) {
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}
