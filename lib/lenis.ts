import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};

const locks = new Set<string>();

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
