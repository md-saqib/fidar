"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Tracks a media query on the client. Returns `false` during SSR and on the
 * first paint, so callers should phrase queries such that `false` is the safe
 * default (e.g. ask "is this a wide screen?", not "is this mobile?").
 */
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

/**
 * True only where the heavy pointer-driven effects (custom cursor, magnetic
 * buttons, card tilt) are both possible and wanted. Touch devices have no
 * hover to drive them and a reduced-motion user has opted out.
 */
export function usePointerFine() {
  return useMediaQuery("(pointer: fine) and (prefers-reduced-motion: no-preference)");
}

/**
 * True only where a scroll-driven pin should actually run: a wide viewport
 * with motion enabled.
 *
 * Pinned stages and horizontal tracks are fixed-height boxes with hidden
 * overflow. A layout that fits 100svh on a laptop routinely does not on a
 * phone, where the overflow then silently clips the content — so the pin and
 * every transform driven by it have to switch off together. Sharing one hook
 * keeps the stage and its children from disagreeing about which mode they are
 * in and leaving cards stuck at opacity 0.
 */
export function usePinnedMotion(query = "(min-width: 1024px)") {
  const wide = useMediaQuery(query);
  const reduced = useReducedMotion();
  return wide && !reduced;
}
