import type { Transition, Variants } from "framer-motion";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_SPRING: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

export const MOTION_DURATION = {
  instant: 0.14,
  fast: 0.18,
  base: 0.28,
  reveal: 0.38,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.15,
} as const;

export function createFadeUpVariants(y = 12): Variants {
  return {
    hidden: { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: MOTION_DURATION.reveal,
        ease: MOTION_EASE,
      },
    },
  };
}

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.reveal,
      ease: MOTION_EASE,
    },
  },
};

export const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -4, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: MOTION_DURATION.instant,
      ease: MOTION_EASE,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.99,
    transition: {
      duration: MOTION_DURATION.instant,
      ease: MOTION_EASE,
    },
  },
};
