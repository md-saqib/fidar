import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};

/**
 * Owners currently holding the scroll. The lock is reference-counted rather
 * than a boolean because more than one overlay can want it, and their effects
 * do not run in a guaranteed order: the loader locks on mount, and the nav's
 * own effect then runs with `open === false` and would release a lock it never
 * took. Tracking owners means only the last one out unlocks.
 */
const locks = new Set<string>();

/**
 * Freezes the page behind a full-screen overlay (the mobile menu, the loader).
 * Lenis keeps its own scroll loop running, so `overflow: hidden` alone would
 * not hold it — it has to be stopped as well.
 */
export function setScrollLocked(locked: boolean, owner = "default") {
  if (locked) locks.add(owner);
  else locks.delete(owner);

  const held = locks.size > 0;

  if (instance) {
    if (held) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = held ? "hidden" : "";
}

/**
 * Scroll through Lenis when it owns the scroll, otherwise fall back to the
 * native path (reduced-motion users never get a Lenis instance).
 */
export function scrollToY(y: number) {
  if (instance) {
    instance.scrollTo(y, { duration: 1.1 });
  } else {
    window.scrollTo({ top: y, behavior: "auto" });
  }
}

export function scrollToTopNow() {
  instance?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}
