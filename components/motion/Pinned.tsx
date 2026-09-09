"use client";

import { motion, useScroll, type MotionValue } from "motion/react";
import { useRef } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";

export default function Pinned({
  children,
  length = "300vh",
  from = "(min-width: 1024px)",
  className = "",
  stageClassName = "",
}: {
  children: (progress: MotionValue<number>) => React.ReactNode;
  length?: string;
  /** the media query above which the section actually pins */
  from?: string;
  className?: string;
  stageClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = usePinnedMotion(from);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <section
      ref={ref}
      style={pinned ? { height: length } : undefined}
      className={`relative ${className}`}
    >
      {/* the stage clips here, so callers never need overflow on the section */}
      <div
        className={
          pinned
            ? `sticky top-0 flex h-svh w-full items-center overflow-hidden ${stageClassName}`
            : stageClassName
        }
      >
        {children(scrollYProgress)}
      </div>
    </section>
  );
}

/** Re-exported so set-pieces don't each import motion just for a styled div. */
export const Layer = motion.div;
