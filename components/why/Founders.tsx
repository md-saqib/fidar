"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const DOMAINS = ["Banking", "Fraud prevention", "Cybersecurity", "Identity", "Regulated technology"];

export default function Founders() {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-clip border-b border-line bg-canvas-2 py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(40rem 30rem at 0% 20%, color-mix(in srgb, var(--brand-2) var(--wash-2), transparent), transparent 66%)",
        }}
      />

      <Shell className="relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal mode="fade">
                <Eyebrow>Built by people who have fought these risks</Eyebrow>
              </Reveal>

              <h2 className="mt-5 font-display type-head">
                <span className="block">
                  <SplitText text="Experience from the front lines." />
                </span>
                <span className="block">
                  <LineReveal text="Architecture for what comes next." delay={0.25} className="brand-text" />
                </span>
              </h2>

              <Reveal delay={260} className="mt-8">
                <Link
                  href="/company#team"
                  className="group inline-flex items-center gap-3 rounded-full border border-line-2 bg-canvas py-2 pl-5 pr-2 text-sm font-medium text-ink transition-colors duration-300 hover:border-ink/40"
                >
                  Meet the founders
                  <span
                    aria-hidden
                    className="flex h-7 w-7 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:rotate-45"
                    style={{ background: "var(--brand-gradient)" }}
                  >
                    ↗
                  </span>
                </Link>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="font-display text-[clamp(1.2rem,1.7vw,1.5rem)] leading-[1.5] tracking-[-0.02em] text-ink">
                Fidar was founded by leaders with decades of experience across banking, fraud prevention, cybersecurity, identity and regulated
                technology environments.
              </p>
            </Reveal>

            <ul className="mt-6 flex flex-wrap gap-2">
              {DOMAINS.map((d, i) => (
                <motion.li
                  key={d}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ duration: 0.5, delay: 0.15 + i * 0.07, ease: EASE }}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mute"
                >
                  <span aria-hidden className="h-1.5 w-1.5 rotate-45" style={{ background: `var(--brand-${i + 1})` }} />
                  {d}
                </motion.li>
              ))}
            </ul>

            <Reveal delay={120} className="mt-10">
              <p className="text-base leading-relaxed text-mute lg:text-lg">
                We have investigated real attacks, protected complex institutions and seen where traditional controls fail. That experience shapes how
                Fidar is designed—from breach-resilient authentication to continuous governance and accountable AI action.
              </p>
            </Reveal>

            <Reveal delay={180} className="mt-12">
              <blockquote className="relative overflow-hidden rounded-2xl border border-line bg-canvas px-7 py-8 lg:px-9 lg:py-10">
                <span aria-hidden className="absolute inset-y-0 left-0 w-[3px]" style={{ background: "var(--brand-gradient)" }} />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-2 -top-10 select-none font-display text-[10rem] font-bold leading-none text-ink/[0.05]"
                >
                  ”
                </span>
                <p className="relative font-display text-[clamp(1.35rem,2.2vw,1.9rem)] leading-[1.35] tracking-[-0.03em] text-ink">
                  This is not trust designed in theory.{" "}
                  <span className="brand-text">
                    It is built from years of confronting <br />
                    identity risk in the real world.
                  </span>
                </p>
              </blockquote>
            </Reveal>
          </div>
        </div>
      </Shell>
    </section>
  );
}
