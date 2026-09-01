"use client";

import { motion, useScroll, type MotionValue } from "motion/react";
import { useRef } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";

/**
 * A sticky stage that hands its children a 0→1 progress value covering the
 * section's own scroll length.
 *
 * `length` is how much scroll the pin consumes — "300vh" means the stage holds
 * for two extra viewport heights after it locks.
 *
 * The pin is **desktop only**. A pinned stage is a fixed-height box with
 * overflow hidden, and a layout that fits in 100svh on a laptop routinely does
 * not on a phone — the overflow then silently eats the bottom of the content.
 * Below `from` the rig collapses to ordinary flow, which is also what a
 * reduced-motion user gets, so nothing ever traps the scroll or clips.
 *
 * The ref stays attached on every path so useScroll always has its target and
 * never warns; progress simply stops being interesting once nothing is pinned.
 *
 * `className` MUST NOT introduce a scroll container — no `overflow-hidden`,
 * `overflow-auto` or `overflow-scroll`. Anything but `visible`/`clip` makes
 * this section itself the sticky child's scrollport, so the child sticks to a
 * box that never scrolls: the pin silently stops working and the section
 * renders one screen of content followed by `length` minus one screen of blank
 * page. Computed style still reports `position: sticky`, so it does not look
 * broken from the outside. The stage below already clips its own overflow,
 * which is where a background layer should be clipped instead.
 */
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
