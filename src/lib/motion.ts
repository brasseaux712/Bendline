import type { Transition, Variants } from "motion/react";

export const EASE_SNAPPY = [0.22, 1, 0.36, 1] as const;
export const EASE_OUT = "easeOut" as const;

/**
 * Interactive transition durations in seconds (all strictly <= 300ms / 0.3s).
 */
export const MOTION_DURATION = {
  instant: 0.1,
  fast: 0.14,
  normal: 0.18,
  settle: 0.2,
  drawer: 0.24,
  max: 0.24,
} as const;

/**
 * Vernier-gauge settle: crisp, high-damping, no overshoot bounce.
 * Prefer these mechanical presets over bouncy springs or rotateY flips.
 */
export const SETTLE = {
  duration: MOTION_DURATION.settle,
  ease: EASE_SNAPPY,
} as const satisfies Transition;

export const SETTLE_SPRING = {
  type: "spring",
  stiffness: 440,
  damping: 38,
  mass: 0.72,
} as const satisfies Transition;

/**
 * Drawer / modal slide-fade. Transform + opacity only.
 */
export const DRAWER = {
  duration: MOTION_DURATION.drawer,
  ease: EASE_OUT,
} as const satisfies Transition;

/**
 * Tight stagger for worked-math rows (~0.035–0.05s).
 */
export const STEP_STAGGER = {
  staggerChildren: 0.04,
  delayChildren: 0,
} as const;

export const MOTION_GPU_PROPS = ["transform", "opacity"] as const;

/**
 * Bounded spring presets used across Bendline interactive surfaces.
 */
export const MOTION_SPRING = {
  snappy: {
    type: "spring",
    stiffness: 460,
    damping: 34,
    mass: 0.7,
  } satisfies Transition,
  gentle: {
    type: "spring",
    stiffness: 380,
    damping: 30,
    mass: 0.75,
  } satisfies Transition,
  layout: {
    type: "spring",
    stiffness: 420,
    damping: 32,
    mass: 0.8,
  } satisfies Transition,
  settle: SETTLE_SPRING,
} as const;

export const questionSwap: Variants = {
  initial: { opacity: 0, x: 14 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_SNAPPY },
  },
  exit: {
    opacity: 0,
    x: -14,
    transition: { duration: MOTION_DURATION.instant, ease: EASE_SNAPPY },
  },
};

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_SNAPPY },
  },
};

export const settleIn: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: SETTLE,
  },
  exit: {
    opacity: 0,
    y: 4,
    transition: { duration: MOTION_DURATION.instant, ease: EASE_SNAPPY },
  },
};

export const drawerMotion: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: DRAWER,
  },
  exit: {
    opacity: 0,
    y: 8,
    transition: { duration: MOTION_DURATION.fast, ease: EASE_OUT },
  },
};

export const stepStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: STEP_STAGGER,
  },
};

export const stepRow: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SETTLE,
  },
};

/**
 * Transform- and opacity-only animation variants (never animates layout-thrashing CSS properties).
 */
export const MOTION_VARIANTS = {
  staggerContainer: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.025,
      },
    },
  } satisfies Variants,
  bentoCard: {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: MOTION_SPRING.snappy,
    },
  } satisfies Variants,
  stepSlide: {
    initial: { opacity: 0, y: 8 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: MOTION_DURATION.fast, ease: EASE_SNAPPY },
    },
    exit: {
      opacity: 0,
      y: -6,
      transition: { duration: MOTION_DURATION.instant, ease: EASE_SNAPPY },
    },
  },
  overlayFade: {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: { duration: MOTION_DURATION.fast, ease: EASE_SNAPPY },
    },
    exit: {
      opacity: 0,
      transition: { duration: MOTION_DURATION.instant, ease: EASE_SNAPPY },
    },
  },
  settleIn,
  drawerMotion,
  stepStagger,
  stepRow,
  questionSwap,
  pageTransition,
} as const;
