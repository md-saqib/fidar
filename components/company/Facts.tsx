"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { RollingValue } from "../veri5/ThreatStats";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const FACTS = [
  { value: "71", caption: "USPTO patents" },
  { value: "4", caption: "Security planes on one cryptographic core" },
  { value: "4", caption: "Offices across three continents" },
  { value: "ADGM", caption: "Headquartered in Abu Dhabi Global Market" },
] as const;

const rampVar = (i: number) => `var(--brand-${[1, 2, 4, 5][i]})`;

export default function Facts() {
  const ref = useRef<HTMLElement>(null);
  const play = useInView(ref, { once: true, amount: 0.35 });
  const reduced = Boolean(useReducedMotion());
  const on = play || reduced;

  return (
    <section ref={ref} className="relative overflow-hidden border-b border-line bg-canvas-2">
      <Shell className="py-16 lg:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Eyebrow>Fidar at a glance</Eyebrow>
          <span className="inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-verify" />
            Backed by the UAE Cyber Security Council
          </span>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {FACTS.map((f, i) => (
            <motion.div
              key={f.caption}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={on ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
              className={`pr-6 lg:px-8 lg:first:pl-0 ${i > 0 ? "lg:border-l lg:border-line" : ""} ${i % 2 ? "border-l border-line pl-6 lg:pl-8" : ""}`}
            >
              <dt className="sr-only">{f.caption}</dt>
              <dd>
                <span
                  className="block font-display text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.055em]"
                  style={{ color: rampVar(i) }}
                >
                  <RollingValue value={f.value} play={on} reduced={reduced} />
                </span>
                <span className="mt-3 block max-w-[16rem] text-sm leading-relaxed text-mute">{f.caption}</span>
              </dd>
            </motion.div>
          ))}
        </dl>
      </Shell>
    </section>
  );
}
