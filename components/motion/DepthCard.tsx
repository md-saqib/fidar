"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useRef } from "react";
import { usePointerFine } from "@/lib/useMediaQuery";

export default function DepthCard({
  children,
  className = "",
  glow = "var(--human)",
  intensity = 7,
  lift = 14,
  edge = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** colour of the pointer spotlight */
  glow?: string;
  /** maximum rotation in degrees at the card's corners */
  intensity?: number;
  /** how far the card rises toward the viewer, in px */
  lift?: number;
  /** draw the gradient hairline on hover */
  edge?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = usePointerFine();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const z = useMotionValue(0);
  const spring = { stiffness: 240, damping: 24, mass: 0.6 };
  const srx = useSpring(rx, spring);
  const sry = useSpring(ry, spring);
  const sz = useSpring(z, spring);

  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const spotlight = useMotionTemplate`radial-gradient(26rem circle at ${mx}% ${my}%, color-mix(in srgb, ${glow} 18%, transparent), transparent 60%)`;
  const rim = useMotionTemplate`linear-gradient(${mx}deg, var(--human), var(--agent))`;

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rx.set((0.5 - py) * intensity * 2);
    ry.set((px - 0.5) * intensity * 2);
    mx.set(px * 100);
    my.set(py * 100);
  };

  const enter = () => z.set(lift);
  const leave = () => {
    rx.set(0);
    ry.set(0);
    z.set(0);
    mx.set(50);
    my.set(50);
  };

  if (!enabled) {
    return <div className={`group relative ${className}`}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerEnter={enter}
      onPointerLeave={leave}
      style={{ perspective: 1100 }}
      className="h-full"
    >
      <motion.div
        style={{
          rotateX: srx,
          rotateY: sry,
          z: sz,
          transformStyle: "preserve-3d",
        }}
        className={`group relative h-full ${className}`}
      >
        {edge && (
          <motion.span
            aria-hidden
            style={{
              background: rim,
              WebkitMask:
                "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMaskComposite: "xor",
              mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              maskComposite: "exclude",
              padding: 1,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        <motion.span
          aria-hidden
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        <div className="depth-layer relative h-full">{children}</div>
      </motion.div>
    </div>
  );
}
