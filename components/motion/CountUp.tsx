"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * Counts to `to` the first time it scrolls into view.
 *
 * The number is formatted with thousands separators, so 2137 lands as "2,137"
 * — and `decimals` keeps "$1.3T" counting as 1.3 rather than snapping to 1.
 * Reduced-motion users get the final value immediately.
 */
export default function CountUp({
  to,
  decimals = 0,
  duration = 1.8,
  prefix = "",
  suffix = "",
  className = "",
}: {
  to: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  // Always 0 to begin with, never `to` — see the note in ScrambleText. The
  // server cannot know the visitor's motion preference, so seeding state from
  // it renders one number on the server and a different one during hydration,
  // and React answers a text mismatch by rebuilding the page from the root.
  const [value, setValue] = useState(0);

  useEffect(() => {
    // A reduced-motion visitor gets the figure rather than a count, but it has
    // to be set here rather than in the initial state, for the reason above.
    if (reduced) {
      setValue(to);
      return;
    }
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [inView, reduced, to, duration]);

  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref} className={className}>
      {/* the animated digits are decorative noise to a screen reader; the
          final value is announced once via the label */}
      <span aria-hidden>
        {prefix}
        {formatted}
        {suffix}
      </span>
      <span className="sr-only">{`${prefix}${to.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}${suffix}`}</span>
    </span>
  );
}
