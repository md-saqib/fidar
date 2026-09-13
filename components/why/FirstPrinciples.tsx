"use client";

import { motion, useReducedMotion } from "motion/react";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const PRINCIPLES = [
  { num: "01", label: "Identity", question: "Who-or-What-is acting?", color: "var(--brand-1)" },
  { num: "02", label: "Authority", question: "What is it permitted to do?", color: "var(--brand-3)" },
  { num: "03", label: "Accountability", question: "How can its actions be traced and proven?", color: "var(--brand-5)" },
];

export default function FirstPrinciples() {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <Reveal>
            <Eyebrow>Our approach</Eyebrow>
            <h2 className="mt-5 font-display type-head">
              <SplitText text="Built from first principles." />
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <p className="max-w-xl text-base leading-relaxed text-mute lg:pb-1.5 lg:text-lg">
              Fidar takes a first-principles approach—addressing digital trust at its foundation, not merely treating its symptoms.
            </p>
          </Reveal>
        </div>

        <Reveal delay={100} className="mt-14 lg:mt-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
            Before any identity can act, three things must be established:
          </p>
        </Reveal>

        <ol className="mt-8 grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
          {PRINCIPLES.map((p, i) => (
            <motion.li
              key={p.num}
              initial={reduced ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, delay: i * 0.14, ease: EASE }}
              className="group relative"
            >
              <div className="relative flex items-center">
                <span aria-hidden className="h-px w-full bg-line" />
                <motion.span
                  aria-hidden
                  initial={reduced ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.1, delay: 0.2 + i * 0.14, ease: EASE }}
                  className="absolute inset-x-0 h-px origin-left"
                  style={{ background: `linear-gradient(90deg, ${p.color}, transparent)` }}
                />
                <span
                  aria-hidden
                  className="absolute left-0 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border bg-canvas transition-colors duration-500 group-hover:bg-(--dot)"
                  style={{ borderColor: p.color, "--dot": p.color } as React.CSSProperties}
                />
              </div>

              <div className="relative pt-7">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-2 right-0 select-none font-display text-[6.5rem] font-bold leading-none tracking-tighter text-ink/[0.04] transition-colors duration-500 group-hover:text-ink/[0.07]"
                >
                  {p.num}
                </span>

                <p className="relative font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: p.color }}>
                  {p.num} / {p.label}
                </p>
                <h3 className="relative mt-4 max-w-[16ch] font-display normal-case text-[clamp(1.5rem,2.3vw,2.1rem)] leading-[1.12] tracking-[-0.035em] text-ink">
                  {p.question}
                </h3>
              </div>
            </motion.li>
          ))}
        </ol>
      </Shell>
    </section>
  );
}
