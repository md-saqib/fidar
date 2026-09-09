"use client";

import { motion, useReducedMotion } from "motion/react";
import Reveal from "../motion/Reveal";
import ScrollRail from "../motion/ScrollRail";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const ROADMAP = {
  eyebrow: "Compliance Roadmap",
  headline: "Standards we build toward.",
  body: "Certifications currently in progress or planned. This page will be updated as each is formally completed — Fidar does not claim a certification before it's achieved.",
  items: [
    { title: "ISO 27001", body: "Information security management" },
    { title: "SOC 2", body: "Security, availability & confidentiality" },
    { title: "NIST PQC alignment", body: "Post-quantum cryptography standards" },
    { title: "PCI DSS", body: "Payment card data security" },
    { title: "PSD2 / SCA", body: "Strong customer authentication" },
    { title: "3DS 2.0", body: "Card-not-present authentication" },
  ],
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The compliance roadmap, as a sequence rather than a set of tiles.
 *
 * The client is explicit that Fidar does not claim a certification before it
 * is achieved, so nothing here may look like a badge. A rail with each
 * standard sitting at its own stop reads as progress toward something —
 * which is exactly the claim being made — and the deliberately partial bar on
 * each row says "under way" without putting a number on it.
 *
 * The bars are given varying widths so the column does not read as a single
 * uniform state; they are illustrative of motion, not a percentage, which is
 * why no figure is shown against them.
 */
const REACH = [0.62, 0.48, 0.55, 0.34, 0.4, 0.3];

export default function RoadmapRail() {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <Reveal className="max-w-2xl">
          <Eyebrow>{ROADMAP.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
            <SplitText text={ROADMAP.headline} />
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-mute lg:text-base">
            {ROADMAP.body}
          </p>
        </Reveal>

        <ScrollRail className="mt-12 lg:mt-16">
          <ul className="divide-y divide-line border-t border-line pl-[var(--rail-gap)]">
            {ROADMAP.items.map((r, i) => (
              <motion.li
                key={r.title}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="group relative py-6 transition-colors duration-500 sm:py-7"
              >
                <span
                  aria-hidden
                  className="absolute left-[calc(var(--rail-gap)*-1-4.5px)] top-[2.3rem] hidden h-[9px] w-[9px] rounded-full border border-line bg-canvas transition-colors duration-500 group-hover:border-agent sm:block"
                />

                {/* capped rather than full-bleed: `justify-between` across the
                    whole shell threw the badge a thousand pixels from the
                    title it qualifies, and the two stopped reading as one row */}
                <div className="flex max-w-xl flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                  <h3 className="font-display text-lg font-bold tracking-[-0.025em] transition-transform duration-500 group-hover:translate-x-1 lg:text-xl">
                    {r.title}
                  </h3>
                  <span className="shrink-0 rounded-full border border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-faint transition-colors duration-500 group-hover:border-line-2 group-hover:text-mute">
                    In progress
                  </span>
                </div>

                <p className="mt-2 max-w-xl text-sm text-mute">{r.body}</p>

                {/* the bar: under way, deliberately without a figure */}
                <div
                  aria-hidden
                  className="mt-5 h-px w-full max-w-md overflow-hidden bg-line"
                >
                  <motion.span
                    initial={reduced ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: REACH[i] ?? 0.4 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
                    className="block h-full origin-left"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--human), var(--agent))",
                    }}
                  />
                </div>
              </motion.li>
            ))}
          </ul>
        </ScrollRail>
      </Shell>
    </section>
  );
}
