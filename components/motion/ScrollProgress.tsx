"use client";

import { motion, useScroll, useSpring } from "motion/react";

/**
 * The page-progress thread: the brand ramp drawn out across the page as you
 * read it. It takes the whole sweep rather than a flat fill, and rather than
 * just the ramp's two ends — at full width this is the longest run of the
 * gradient anywhere on the site, so it may as well show all of it.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden
      style={{
        scaleX,
        background: "var(--brand-gradient)",
      }}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left"
    />
  );
}
