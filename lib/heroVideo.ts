/**
 * A one-bit store: has the hero video buffered enough to play?
 *
 * Two unrelated things need that answer and neither can ask the other for it —
 * the loader (which holds the curtain until the footage is ready) sits above
 * the tree, and the `<video>` itself is several levels down inside the hero.
 *
 * It is deliberately a module-level flag rather than context or state. The
 * signal is write-once and global, it has to survive the hero unmounting, and
 * a context would re-render the whole tree to deliver one boolean.
 */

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

/**
 * Fires `fn` once the video can play — immediately if it already can. Returns
 * an unsubscribe, so a caller that gives up waiting (the loader has a cap)
 * does not fire later against an unmounted component.
 */
export function onHeroVideoReady(fn: () => void) {
  if (ready) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Binds every signal that means "there are frames to show" on a video element,
 * and returns a teardown.
 *
 * The belt-and-braces is the point. This is the bug that made the hero go
 * blank at random: a single `loadeddata` listener attached after hydration
 * misses the event entirely when the file is already in cache, and the video
 * then sits at opacity 0 forever with nothing left to fire. So the element is
 * polled once on attach via `readyState`, *and* subscribed to all four events
 * that can carry the news, *and* backstopped by a timer that gives up waiting
 * and shows the element regardless — a stalled video is still better than a
 * hole in the page.
 */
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

  // HAVE_CURRENT_DATA or better means a frame exists right now — which is the
  // case on a warm cache, before any listener could have been attached.
  if (el.readyState >= 2) {
    settle();
    return cleanup;
  }

  for (const e of events) el.addEventListener(e, settle);
  return cleanup;
}
