let ready = false;
const listeners = new Set<() => void>();

/** Idempotent: the first caller wins and later signals are ignored. */
export function markHeroVideoReady() {
  if (ready) return;
  ready = true;
  for (const fn of listeners) fn();
  listeners.clear();
}

export function isHeroVideoReady() {
  return ready;
}

export function onHeroVideoReady(fn: () => void) {
  if (ready) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function watchVideoReady(
  el: HTMLVideoElement,
  onReady: () => void,
  { fallbackMs = 4000 }: { fallbackMs?: number } = {},
) {
  let done = false;

  const settle = () => {
    if (done) return;
    done = true;
    cleanup();
    onReady();
  };

  const events = ["loadeddata", "canplay", "canplaythrough", "playing"] as const;
  const timer = window.setTimeout(settle, fallbackMs);

  function cleanup() {
    window.clearTimeout(timer);
    for (const e of events) el.removeEventListener(e, settle);
  }

  if (el.readyState >= 2) {
    settle();
    return cleanup;
  }

  for (const e of events) el.addEventListener(e, settle);
  return cleanup;
}
