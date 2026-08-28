"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";
import { usePointerFine } from "@/lib/useMediaQuery";

/**
 * A card that tilts in 3D toward the pointer and carries a spotlight that
 * tracks it.
 *
 * The tilt lives on an inner layer with its own perspective so a transformed
 * ancestor (a pinned stage, a parallax drift) cannot flatten it. The spotlight
 * is a radial gradient positioned from raw pointer coordinates — it is
 * deliberately *not* springed, because a lagging highlight on a springing card
 * reads as a rendering fault rather than as depth.
 */
export default function TiltCard({
  children,
  intensity = 6,
  glow = "var(--human)",
  className = "",
}: {
  children: React.ReactNode;
  /** maximum rotation in degrees at the card's corners */
  intensity?: number;
  glow?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = usePointerFine();

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 22 });
  const sry = useSpring(ry, { stiffness: 220, damping: 22 });

  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const spotlight = useMotionTemplate`radial-gradient(38rem circle at ${mx}% ${my}%, color-mix(in srgb, ${glow} 16%, transparent), transparent 55%)`;

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    // y drives the x-axis rotation and vice versa — a pointer at the top must
    // tip the card away from the viewer, not sideways
    rx.set((0.5 - py) * intensity * 2);
    ry.set((px - 0.5) * intensity * 2);
    mx.set(px * 100);
    my.set(py * 100);
  };

  const reset = () => {
    rx.set(0);
    ry.set(0);
    mx.set(50);
    my.set(50);
  };

  if (!enabled) {
    return (
      <div className={`relative ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} style={{ perspective: 1200 }}>
      <motion.div
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
        className={`relative ${className}`}
      >
        <motion.div
          aria-hidden
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        {children}
      </motion.div>
    </div>
  );
}
