"use client";

import { useEffect, useState } from "react";

/**
 * Has the boot curtain gone?
 *
 * The hero's opening animation is triggered on mount, and the curtain covers
 * the page for two to four seconds — so without this the whole reveal plays out
 * behind an opaque panel and the visitor's first sight of the hero is its
 * *finished* state. The headline never arrives; it is simply already there.
 *
 * So the hero waits for this instead of for mount. Same shape as
 * lib/heroVideo.ts and for the same reasons: a module-level flag rather than
 * context, because the signal is write-once and global, and a context would
 * re-render the tree to deliver one boolean.
 */

let lifted = false;
const listeners = new Set<() => void>();

/** Idempotent: the first caller wins. */
export function markCurtainLifted() {
  if (lifted) return;
  lifted = true;
  for (const fn of listeners) fn();
  listeners.clear();
}

export function onCurtainLift(fn: () => void) {
  if (lifted) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Longer than the loader's own cap, so it only ever fires if the loader failed
 * to signal at all — a thrown render, a stalled exit. Without it a broken
 * curtain would leave the hero permanently mid-reveal, which is a worse failure
 * than the one this whole mechanism exists to fix.
 */
const FAILSAFE_MS = 11000;

export function useCurtainLifted() {
  // False on the server and on the first client render, which is what puts the
  // hero in its pre-reveal state in the SSR markup. The text is still there —
  // only the animation waits.
  const [value, setValue] = useState(false);

  useEffect(() => {
    const off = onCurtainLift(() => setValue(true));
    const failsafe = window.setTimeout(() => setValue(true), FAILSAFE_MS);
    return () => {
      off();
      window.clearTimeout(failsafe);
    };
  }, []);

  return value;
}
