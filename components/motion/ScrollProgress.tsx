"use client";

import { motion, useScroll, useSpring } from "motion/react";

/**
 * The page-progress thread. Reads as the two brand threads being drawn out
 * across the page, which is why it takes the gradient rather than a flat fill.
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
        background: "linear-gradient(90deg, var(--human), var(--agent))",
      }}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left"
    />
  );
}
