"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { AUDIENCES, PRODUCTS, productsFor } from "@/lib/site";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function PlaneArchitecture({
  eyebrow = "How Fidar fits",
  headline = "One trust architecture. Different trust problems.",
  lead = "Customers, employees and AI agents require different controls. Fidar gives each a purpose-built security plane without fragmenting the trust model underneath.",
  className = "",
}: {
  eyebrow?: string;
  headline?: string;
  lead?: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 72%", "end 78%"],
  });

  const threads = useTransform(scrollYProgress, [0.15, 0.6], [0, 1]);
  const rail = useTransform(scrollYProgress, [0.5, 0.9], [0, 1]);

  /** the ramp stop a plane owns, by its position in the four */
  const rampOf = (label: string) =>
    `var(--brand-${Math.min(5, PRODUCTS.findIndex((p) => p.label === label) + 1)})`;

  return (
    <section
      ref={ref}
      className={`relative overflow-hidden border-b border-line py-20 lg:py-28 ${className}`}
    >
      <Shell>
        <Reveal className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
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
                          {plane.note}.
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

          <div className="relative mt-14 hidden h-24 lg:block">
            <svg
              aria-hidden
              viewBox="0 0 1200 96"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="arch-ramp" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--brand-1)" />
                  <stop offset="35%" stopColor="var(--brand-2)" />
                  <stop offset="70%" stopColor="var(--brand-4)" />
                  <stop offset="100%" stopColor="var(--brand-5)" />
                </linearGradient>
              </defs>

              {/* one thread per plane, from roughly where its name sits */}
              {[130, 470, 640, 1010].map((x, i) => (
                <motion.path
                  key={x}
                  d={`M${x} 0 C${x} 44, 600 40, 600 76`}
                  stroke={`var(--brand-${i + 1})`}
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                  fill="none"
                  style={{ pathLength: reduced ? 1 : threads }}
                />
              ))}

              <motion.line
                x1="0"
                y1="76"
                x2="1200"
                y2="76"
                stroke="url(#arch-ramp)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                style={{ pathLength: reduced ? 1 : rail }}
              />
              <motion.circle
                cx="600"
                cy="76"
                r="5"
                fill="var(--brand-3)"
                style={{
                  scale: reduced ? 1 : rail,
                  transformBox: "fill-box",
                  transformOrigin: "center",
                }}
              />
            </svg>
          </div>

          <Reveal delay={120} className="mt-10 lg:mt-4">
            <p className="text-base text-mute lg:text-lg">
              All four run on one cryptographic core.{" "}
              <ArrowLink href="/platform">See how the proof layer works</ArrowLink>
            </p>
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
