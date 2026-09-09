"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";
import { usePointerFine } from "@/lib/useMediaQuery";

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
      style={{ padding: radius, margin: -radius }}
      className={`inline-flex ${className}`}
    >
      <motion.div style={{ x: sx, y: sy }} className="inline-flex">
        {children}
      </motion.div>
    </div>
  );
}
