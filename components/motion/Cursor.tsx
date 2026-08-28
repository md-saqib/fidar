"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { usePointerFine } from "@/lib/useMediaQuery";

/**
 * Replaces the pointer with a hard dot and a lagging ring.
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
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80]">
      <motion.div
        style={{ x: dotX, y: dotY }}
        animate={{ opacity: visible ? 1 : 0, scale: active ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        className="absolute -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-ink"
      />
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          opacity: visible ? 1 : 0,
          // the only thing hover changes: the ring opens up
          scale: active ? 1.35 : 0.55,
        }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className={`absolute -ml-6 -mt-6 h-12 w-12 rounded-full border transition-colors duration-300 ${
          active ? "border-ink/70" : "border-ink/40"
        }`}
      />
    </div>
  );
}
