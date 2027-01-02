"use client";

import { motion } from "motion/react";
import { SETTLE } from "@/lib/motion";

export function SlidingIndicator({
  layoutId,
  className,
}: {
  layoutId: string;
  className: string;
}) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={SETTLE}
      className={className}
      aria-hidden="true"
    />
  );
}
