"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const MARKER =
  "linear-gradient(90deg, color-mix(in srgb, var(--brand-1) 34%, transparent), color-mix(in srgb, var(--brand-3) 34%, transparent) 55%, color-mix(in srgb, var(--brand-5) 38%, transparent))";

export default function HighlightStatement({
  lead = "Fraud is not inevitable.",
  marked = "It’s a design failure.",
}: {
  lead?: string;
  marked?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const play = useInView(ref, { once: true, amount: 0.6 });
  const reduced = Boolean(useReducedMotion());
  const shown = play || reduced;

  return (
    <section className="relative">
      <Shell className="pb-4 pt-20 lg:pt-28">
        <h2
          ref={ref}
          className="mx-auto max-w-5xl text-center font-display font-extrabold leading-[1.08] tracking-tighter"
          style={{ fontSize: "clamp(2.25rem, 5.4vw, 5.25rem)" }}
        >
          <motion.span
            className="brand-text"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={shown ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: EASE }}
          >
            {lead}
          </motion.span>
          <br />
          <motion.span
            className="rounded-[0.18em] px-[0.08em] text-ink"
            style={{
              backgroundImage: MARKER,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "0 78%",
            }}
            initial={reduced ? false : { opacity: 0, backgroundSize: "0% 62%" }}
            animate={shown ? { opacity: 1, backgroundSize: "100% 62%" } : {}}
            transition={{
              opacity: { duration: 0.6, delay: 0.25, ease: EASE },
              backgroundSize: { duration: 1.1, delay: 0.55, ease: [0.65, 0, 0.35, 1] },
            }}
          >
            {marked}
          </motion.span>
        </h2>
      </Shell>
    </section>
  );
}
