"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";

type Mode = "up" | "fade" | "scale" | "left" | "right" | "blur";

const OFFSETS: Record<Mode, { x?: number; y?: number; scale?: number }> = {
  up: { y: 30 },
  fade: {},
  scale: { scale: 0.94 },
  left: { x: -40 },
  right: { x: 40 },
  blur: { y: 20 },
};

export default function Reveal({
  children,
  delay = 0,
  mode = "up",
  amount = 0.25,
  once = true,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  mode?: Mode;
  amount?: number;
  once?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const from = OFFSETS[mode];

  const variants: Variants = {
    hidden: reduced
      ? { opacity: 1 }
      : { opacity: 0, ...from, filter: mode === "blur" ? "blur(12px)" : "blur(0px)" },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        duration: reduced ? 0 : 0.8,
        delay: reduced ? 0 : delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Staggers direct children. Pair with <RevealItem>. */
export function RevealGroup({
  children,
  stagger = 0.09,
  amount = 0.15,
  className = "",
}: {
  children: React.ReactNode;
  stagger?: number;
  amount?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: reduced ? 0 : stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: reduced ? { opacity: 1 } : { opacity: 0, y: 28 },
        show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
