"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { AUDIENCES, PRODUCTS, productsFor } from "@/lib/site";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const RAMP = ["var(--brand-1)", "var(--brand-3)", "var(--brand-5)"] as const;
const THREADS = [50, 150, 250];

export default function PlaneArchitecture({
  eyebrow = "How Fidar fits",
  headline = "One trust architecture.\nDifferent trust problems.",
  lead = "Customers, employees and AI agents require different controls. Fidar gives each a purpose-built security plane without fragmenting the trust model underneath.",
  className = "",
}: {
  eyebrow?: string;
  headline?: string;
  lead?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();

  /** the ramp stop a plane owns, by its position in the four */
  const rampOf = (label: string) =>
    `var(--brand-${Math.min(5, PRODUCTS.findIndex((p) => p.label === label) + 1)})`;

  return (
    <section
      className={`relative overflow-hidden border-b border-line py-20 lg:py-28 ${className}`}
    >
      <Shell>
        <Reveal className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-display type-head">
            <SplitText text={headline} />
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">
            {lead}
          </p>
        </Reveal>

        <div className="relative mt-14">
          <div className="grid gap-x-6 gap-y-10 lg:grid-cols-3">
            {AUDIENCES.map((audience, ai) => {
              const planes = productsFor(audience);
              return (
                <motion.div
                  key={audience}
                  initial={reduced ? false : { opacity: 0, y: 34 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.8, delay: ai * 0.12, ease: EASE }}
                  className="relative"
                >
                  {/* the column's own rule, drawing left to right */}
                  <motion.div
                    aria-hidden
                    initial={reduced ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.9, delay: ai * 0.12, ease: EASE }}
                    className="h-px w-full origin-left bg-line-2"
                  />

                  <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
                    {audience}
                  </p>

                  <div className="mt-7 space-y-7">
                    {planes.map((plane) => (
                      <Link
                        key={plane.label}
                        href={plane.href}
                        className="group block"
                      >
                        <div className="flex items-baseline gap-3">
                          <h3
                            className="font-display text-2xl font-bold tracking-[-0.035em] transition-colors duration-300 lg:text-[1.75rem]"
                            style={{ color: "var(--ink)" }}
                          >
                            {plane.label}
                          </h3>
                          <span
                            aria-hidden
                            className="h-[3px] w-0 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-10"
                            style={{ background: rampOf(plane.label) }}
                          />
                        </div>
                        <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-mute">
                          {plane.summary}.
                        </p>
                        <span className="mt-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-faint transition-colors duration-300 group-hover:text-ink">
                          {plane.plane}
                          <span
                            aria-hidden
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* column centres on a 300-wide box, so each thread leaves from under its column */}
          <div aria-hidden className="relative mt-10 hidden lg:block">
            <svg viewBox="0 0 300 64" preserveAspectRatio="none" className="h-16 w-full" fill="none">
              {THREADS.map((x, i) => (
                <path
                  key={x}
                  d={`M ${x} 0 C ${x} 40, 150 24, 150 64`}
                  stroke={RAMP[i]}
                  strokeWidth="1.25"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          </div>

          <Reveal delay={120} className="mt-10 flex justify-center lg:mt-0">
            <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-full border border-line-2 bg-canvas-2 px-5 py-3">
              <span className="inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink">
                <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: "var(--brand-gradient)" }} />
                One cryptographic core
              </span>
              <ArrowLink href="/platform">See how the proof layer works</ArrowLink>
            </div>
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
