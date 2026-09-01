"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect } from "react";
import { usePointerFine } from "@/lib/useMediaQuery";

/**
 * The ambient wash behind an interior section.
 *
 * Three blurred blobs in the brand's two thread colours, drifting on their own
 * slow loops and leaning toward the pointer. The lean is springed and small —
 * the effect should register as the light in the room shifting, not as
 * something following the cursor.
 *
 * Blur is expensive to repaint, so the blobs are promoted to their own layers
 * and never animate a property that would force a re-blur: only transform.
 *
 * Pointer tracking is bound to the window rather than to this element, because
 * the layer is `pointer-events: none` and would otherwise never see a move.
 */
export default function Aurora({
  className = "",
  intensity = 1,
}: {
  className?: string;
  /** scales every blob's opacity — drop it under dense copy */
  intensity?: number;
}) {
  const fine = usePointerFine();
  const reduced = useReducedMotion();
  const track = fine && !reduced;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 40, damping: 20, mass: 1.2 });
  const sy = useSpring(py, { stiffness: 40, damping: 20, mass: 1.2 });

  useEffect(() => {
    if (!track) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth);
      py.set(e.clientY / window.innerHeight);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [track, px, py]);

  // each blob leans a different distance, so they separate in depth
  const ax = useTransform(sx, [0, 1], [40, -40]);
  const ay = useTransform(sy, [0, 1], [30, -30]);
  const bx = useTransform(sx, [0, 1], [-60, 60]);
  const by = useTransform(sy, [0, 1], [-45, 45]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <motion.span
        style={{
          x: track ? ax : 0,
          y: track ? ay : 0,
          opacity: 0.55 * intensity,
          background:
            "radial-gradient(closest-side, var(--human), transparent 70%)",
        }}
        className="absolute -right-[10%] -top-[30%] h-[42rem] w-[42rem] rounded-full blur-[110px] will-change-transform animate-float"
      />
      <motion.span
        style={{
          x: track ? bx : 0,
          y: track ? by : 0,
          opacity: 0.4 * intensity,
          background:
            "radial-gradient(closest-side, var(--agent), transparent 70%)",
          animationDelay: "-3s",
        }}
        className="absolute -left-[16%] top-[10%] h-[34rem] w-[34rem] rounded-full blur-[110px] will-change-transform animate-float"
      />
      <motion.span
        style={{
          x: track ? by : 0,
          y: track ? bx : 0,
          opacity: 0.22 * intensity,
          background:
            "radial-gradient(closest-side, var(--verify), transparent 70%)",
          animationDelay: "-6s",
        }}
        className="absolute bottom-[-20%] left-[35%] h-[30rem] w-[30rem] rounded-full blur-[120px] will-change-transform animate-float"
      />
    </div>
  );
}

/**
 * The faint engineering grid the interior pages sit on. Purely CSS, and masked
 * to fade at the edges so it never terminates in a hard line.
 */
export function GridField({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)] ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
        backgroundSize: "68px 68px",
      }}
    />
  );
}
