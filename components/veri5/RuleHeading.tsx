"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function RuleHeading({
  text = "Breach Resilient",
  accent = "by Design",
}: {
  text?: string;
  accent?: string;
}) {
  const reduced = Boolean(useReducedMotion());
  const rule = (origin: "left" | "right") => (
    <motion.span
      aria-hidden
      className={`h-px flex-1 ${origin === "left" ? "origin-right" : "origin-left"}`}
      style={{
        background:
          origin === "left"
            ? "linear-gradient(90deg, transparent, var(--brand-1))"
            : "linear-gradient(90deg, var(--brand-5), transparent)",
      }}
      initial={reduced ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
    />
  );

  return (
    <div className="mb-16 flex items-center gap-5 lg:mb-20 lg:gap-8">
      {rule("left")}
      <motion.h2
        className="shrink text-center font-display font-extrabold uppercase leading-[1.05] tracking-[-0.03em]"
        style={{ fontSize: "clamp(1.6rem, 3.8vw, 3.5rem)" }}
        initial={reduced ? false : { opacity: 0, letterSpacing: "0.08em" }}
        whileInView={{ opacity: 1, letterSpacing: "-0.03em" }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 1, ease: EASE }}
      >
        {text} <span className="brand-text">{accent}</span>
      </motion.h2>
      {rule("right")}
    </div>
  );
}
