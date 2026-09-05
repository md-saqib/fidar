"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { PRODUCTS } from "@/content/site";
import Reveal from "../motion/Reveal";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The rail that sits at the foot of every product page.
 *
 * Its job is structural, not decorative: the four products are four planes of
 * one architecture, and a visitor who lands on Gatei5 from search has no other
 * way to learn that. The current plane keeps the brand ramp and the others are
 * links, so the rail doubles as a "you are here".
 *
 * The spine is an SVG stroke rather than a border so it can carry the brand
 * ramp and draw itself in: `pathLength` animates from 0 to 1 as the rail comes
 * into view, and the four plane markers sit on the line it leaves behind.
 */
export default function PlaneSwitch({ current }: { current: string }) {
  const reduced = useReducedMotion();

  return (
    <section className="border-t border-line py-20 lg:py-28">
      <Shell>
        <Reveal mode="fade">
          <Eyebrow>Four security planes</Eyebrow>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mt-5 max-w-2xl font-display font-bold leading-[1.05] tracking-[-0.035em] text-(length:--text-head)">
            One cryptographic core underneath all four.
          </h2>
        </Reveal>

        {/* ---- the spine ----
            Drawn left to right as the section arrives, so the four planes read
            as points on one continuous core rather than four columns. */}
        <div className="relative mt-12">
          <svg
            aria-hidden
            viewBox="0 0 100 2"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 hidden h-px w-full lg:block"
          >
            <defs>
              <linearGradient id="plane-ramp" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--brand-1)" />
                <stop offset="27%" stopColor="var(--brand-2)" />
                <stop offset="58%" stopColor="var(--brand-3)" />
                <stop offset="82%" stopColor="var(--brand-4)" />
                <stop offset="100%" stopColor="var(--brand-5)" />
              </linearGradient>
            </defs>
            <motion.line
              x1="0"
              y1="1"
              x2="100"
              y2="1"
              stroke="url(#plane-ramp)"
              strokeWidth="2"
              initial={reduced ? undefined : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 1.4, ease: EASE }}
            />
          </svg>

          <ul className="grid gap-px overflow-hidden border-t border-line lg:grid-cols-4 lg:border-t-0">
            {PRODUCTS.map((product, i) => {
              const active = product.label === current;

              // The current plane must not be a link to the page you are on,
              // so the two cases render different elements around identical
              // content. A polymorphic `Row` component would type `href` as
              // optional, which next/link rejects.
              const body = (
                <>
                  {/* the marker on the spine: the ramp on the current plane,
                      a hollow ring on the rest */}
                  <span
                    aria-hidden
                    className="absolute -top-[5px] left-0 hidden h-2.5 w-2.5 rounded-full border border-line-2 bg-canvas transition-all duration-400 group-hover:border-transparent lg:left-6 lg:block"
                    style={
                      active
                        ? { background: "var(--brand-gradient)", borderColor: "transparent" }
                        : undefined
                    }
                  />

                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                    {product.plane}
                  </span>
                  <span
                    className={`mt-2 block font-display text-2xl font-bold tracking-[-0.035em] ${
                      active ? "brand-text" : "text-ink"
                    }`}
                  >
                    {product.label}
                  </span>
                  <span className="mt-2 block max-w-[20rem] text-sm leading-relaxed text-mute">
                    {product.note}
                  </span>

                  {active ? (
                    <span className="mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                      You are here
                    </span>
                  ) : (
                    <span className="mt-4 inline-flex items-center gap-2 text-sm text-mute transition-colors group-hover:text-ink">
                      Open
                      <span
                        aria-hidden
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  )}
                </>
              );

              const rowClass = `group relative block h-full py-7 lg:px-6 ${
                active ? "" : "transition-colors hover:bg-panel"
              }`;

              return (
                <motion.li
                  key={product.label}
                  initial={reduced ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: i * 0.08, duration: 0.6, ease: EASE }}
                  className="border-b border-line lg:border-b-0 lg:border-r lg:last:border-r-0"
                >
                  {active ? (
                    <div className={rowClass} aria-current="page">
                      {body}
                    </div>
                  ) : (
                    <Link href={product.href} className={rowClass}>
                      {body}
                    </Link>
                  )}
                </motion.li>
              );
            })}
          </ul>
        </div>
      </Shell>
    </section>
  );
}
