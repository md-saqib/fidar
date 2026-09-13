"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// steps an index through n while the element is on screen; holds at `rest` under reduced motion
export default function useCycle<T extends Element>(n: number, ms: number, rest = 0) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduced = Boolean(useReducedMotion());
  const [index, setIndex] = useState(rest);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % n), ms);
    return () => window.clearInterval(id);
  }, [inView, reduced, n, ms]);

  return { ref, index: reduced ? rest : index, reduced };
}
