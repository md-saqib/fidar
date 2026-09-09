"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

export default function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export function usePointerFine() {
  return useMediaQuery("(pointer: fine) and (prefers-reduced-motion: no-preference)");
}

export function usePinnedMotion(query = "(min-width: 1024px)") {
  const wide = useMediaQuery(query);
  const reduced = useReducedMotion();
  return wide && !reduced;
}
