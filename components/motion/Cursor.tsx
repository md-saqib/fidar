"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { usePointerFine } from "@/lib/useMediaQuery";

/**
 * Replaces the pointer with a hard dot and a lagging ring.
 *
 * Both are painted white and composited with `mix-blend-mode: difference`, so
 * the cursor inverts whatever it happens to be over: black on the paper page,
 * white on the hero's near-black stage, and always legible across the video in
 * between. That is the whole reason for the blend mode — a fixed colour cannot
 * work here, because unlike the header (which can take a token override for as
 * long as it is over the stage) the cursor crosses between surfaces
 * continuously, mid-gesture, with no boundary to switch on.
 *
 * The trade is that over strongly coloured footage it inverts to that colour's
 * complement rather than staying white. It stays visible, which is the job.
 *
 * Over anything interactive the ring simply grows. It stays an outline — an
 * opaque fill would sit on top of the very link you are pointing at and hide
 * its text, which is the one thing a cursor must never do.
 *
 * Hover detection is delegated to a single listener on the document using
 * closest(), so nothing has to register or clean up a handler per element.
 *
 * Only mounts for a fine pointer with motion enabled; the native cursor is
 * hidden by the `has-cursor` class, which is set here rather than in CSS so it
 * is never applied on a device that did not get a replacement.
 */
export default function Cursor() {
  const enabled = usePointerFine();
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  // the dot tracks tightly, the ring trails — that gap is the whole effect
  const dotX = useSpring(x, { stiffness: 1400, damping: 60, mass: 0.2 });
  const dotY = useSpring(y, { stiffness: 1400, damping: 60, mass: 0.2 });
  const ringX = useSpring(x, { stiffness: 220, damping: 26, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 220, damping: 26, mass: 0.6 });

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");

    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);

      const el = (e.target as HTMLElement | null)?.closest?.(
        "a, button, input, textarea, select, [role='tab']",
      );
      setActive(Boolean(el));
    };

    // leaving the window should park it rather than freeze it mid-flight
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    // The blend lives on the container rather than on each shape: one
    // compositing layer instead of two, and the transparent area between them
    // contributes nothing to the result.
    <div
      aria-hidden
      // above the loader (z-90): the native cursor is hidden by `has-cursor`,
      // so being painted under the curtain would leave no cursor at all while
      // the page boots
      className="pointer-events-none fixed inset-0 z-[100] mix-blend-difference"
    >
      <motion.div
        style={{ x: dotX, y: dotY }}
        animate={{ opacity: visible ? 1 : 0, scale: active ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        className="absolute -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-white"
      />
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          opacity: visible ? 1 : 0,
          // The only thing hover changes: the ring opens up. Kept to a 26 → 40px
          // step — the point is to acknowledge the target, and a ring wider than
          // the word it is over stops reading as a cursor and starts reading as
          // a highlight.
          scale: active ? 1 : 0.65,
        }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        // Emphasis comes from the stroke, not from a colour swap: under a
        // difference blend, dropping the alpha weakens the inversion and the
        // ring fades out rather than softening.
        className={`absolute -ml-5 -mt-5 h-10 w-10 rounded-full transition-[border-width] duration-300 ${
          active ? "border-2 border-white" : "border border-white/80"
        }`}
      />
    </div>
  );
}
