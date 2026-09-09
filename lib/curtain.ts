"use client";

import { useEffect, useState } from "react";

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

const FAILSAFE_MS = 11000;

export function useCurtainLifted() {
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
