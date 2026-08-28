"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";
import { usePointerFine } from "@/lib/useMediaQuery";

/**
 * Pulls a child toward the pointer while it is over (or just near) the
 * element, then springs it home on leave.
 *
 * `strength` is the fraction of the pointer's offset from centre that the
 * child follows — 0.35 is a firm tug, 0.15 a hint. The wrapper is padded by
 * `radius` so the pull begins slightly before the pointer actually arrives,
 * which is what makes it feel attracted rather than merely hover-driven.
 */
export default function Magnetic({
  children,
  strength = 0.3,
  radius = 16,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  radius?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = usePointerFine();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.5 });

  // Touch and reduced-motion get no pull, but they must keep the same box:
  // a plain block here stretches every wrapped button to the full row width.
  if (!enabled) return <div className={`inline-flex ${className}`}>{children}</div>;

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      // the halo that starts the pull early; negative margin keeps it from
      // disturbing the surrounding layout
      style={{ padding: radius, margin: -radius }}
      className={`inline-flex ${className}`}
    >
      <motion.div style={{ x: sx, y: sy }} className="inline-flex">
        {children}
      </motion.div>
    </div>
  );
}
