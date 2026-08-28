"use client";

import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { setScrollLocked } from "@/lib/lenis";

const SEEN_KEY = "fidar:loaded";

/**
 * First-visit curtain: a mono counter running 000 → 100 while two threads
 * draw themselves, then the panel splits and lifts away.
 *
 * Shown once per session — a visitor moving between pages should not sit
 * through it again — and skipped entirely under reduced motion, where it is
 * pure ceremony with no informational content.
 *
 * The count is theatre, not a real progress reading: everything it would
 * measure is already inlined or streamed by the time it renders. It is timed
 * to feel like a load, and it holds the scroll until it clears so the hero's
 * own reveal is never half-watched behind it.
 */
export default function Loader() {
  const reduced = useReducedMotion();
  // start hidden and decide on the client — reading sessionStorage during
  // render would desync hydration
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(0);
  const [decided, setDecided] = useState(false);

  useEffect(() => {
    if (reduced) {
      setDecided(true);
      return;
    }
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      // private mode or blocked storage — treat as a first visit
    }
    setDecided(true);
    if (seen) return;

    setShow(true);
    setScrollLocked(true, "loader");
  }, [reduced]);

  useEffect(() => {
    if (!show) return;

    const controls = animate(0, 100, {
      duration: 1.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => {
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {
          /* nothing to do — it just replays next visit */
        }
        // a beat at 100 before the curtain moves
        window.setTimeout(() => {
          setShow(false);
          setScrollLocked(false, "loader");
        }, 320);
      },
    });

    return () => {
      controls.stop();
      setScrollLocked(false, "loader");
    };
  }, [show]);

  if (!decided) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[90] flex items-end justify-between bg-canvas px-6 pb-10 lg:px-10"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* the mark draws itself: two threads crossing, the fabric in
              miniature. stroke-dashoffset is animated in CSS via .animate
              keyframes declared inline so the dash length matches the path. */}
          <svg viewBox="0 0 220 80" className="h-16 w-56 lg:h-20 lg:w-72" aria-hidden>
            <defs>
              <linearGradient id="loader-h" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="var(--human)" stopOpacity="0" />
                <stop offset="0.5" stopColor="var(--human)" />
                <stop offset="1" stopColor="var(--human)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="loader-a" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="var(--agent)" stopOpacity="0" />
                <stop offset="0.5" stopColor="var(--agent)" />
                <stop offset="1" stopColor="var(--agent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path
              d="M4,40 C40,6 70,74 110,40 C150,6 180,74 216,40"
              fill="none"
              stroke="url(#loader-h)"
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              d="M4,40 C40,74 70,6 110,40 C150,74 180,6 216,40"
              fill="none"
              stroke="url(#loader-a)"
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          <div className="text-right">
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-faint">
              Fidar
            </div>
            <div className="font-display text-[clamp(3rem,12vw,7rem)] leading-[0.85] tracking-[-0.04em] tabular-nums">
              {String(count).padStart(3, "0")}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
