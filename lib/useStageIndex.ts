"use client";

import { useMotionValueEvent, type MotionValue } from "motion/react";
import { useState } from "react";

export default function useStageIndex(progress: MotionValue<number>, count: number) {
  const [index, setIndex] = useState(0);

  useMotionValueEvent(progress, "change", (p) => {
    const next = Math.min(count - 1, Math.max(0, Math.floor(p * count)));
    setIndex(next);
  });

  return index;
}
