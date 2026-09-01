"use client";

import { useMotionValueEvent, type MotionValue } from "motion/react";
import { useState } from "react";

/**
 * Turns a pinned section's 0→1 progress into a discrete stage index.
 *
 * Pinned set-pieces read as a sequence of distinct states, not as a continuous
 * transform — the copy swaps, a card locks in, a row checks off. Driving that
 * from a rounded index rather than from the raw value is what makes each state
 * hold still long enough to be read.
 *
 * The range is divided by `count`, not by `count - 1`, so the final stage gets
 * a full slice of scroll instead of being reached only at the very last pixel.
 */
export default function useStageIndex(progress: MotionValue<number>, count: number) {
  const [index, setIndex] = useState(0);

  useMotionValueEvent(progress, "change", (p) => {
    const next = Math.min(count - 1, Math.max(0, Math.floor(p * count)));
    setIndex(next);
  });

  return index;
}
