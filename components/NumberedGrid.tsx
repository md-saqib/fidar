"use client";

import { motion, useReducedMotion } from "motion/react";
import DepthCard from "./motion/DepthCard";
import Reveal from "./motion/Reveal";
import SplitText from "./motion/SplitText";
import { Eyebrow, Highlight, Shell } from "./ui";

const EASE = [0.16, 1, 0.3, 1] as const;

/** `num` is the card's mark — a sequence index ("01") or a category word ("GATEWAY") */
type Item = { num: string; title: string; body: string };

/** how many cards sit across at `lg`. Below that it is always one or two. */
const COLS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

export default function NumberedGrid({
  eyebrow,
  headline,
  lead,
  items,
  columns = 3,
  highlight = false,
  footer,
  className = "",
}: {
  /** anything that closes the section under the cards */
  footer?: React.ReactNode;
  eyebrow: string;
  /** render the eyebrow as a gradient kicker instead of the mono label */
  highlight?: boolean;
  headline: string;
  /** the paragraph under the head, where the section needs one */
  lead?: string;
  items: readonly Item[];
  /** cards across at `lg` — four is for short, label-length titles */
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const reduced = useReducedMotion();
  // The stagger runs across a *row*, so it has to know how long a row is.
  const perRow = columns;

  return (
    <section className={`relative overflow-hidden border-b border-line py-20 lg:py-28 ${className}`}>
      <Shell>
        <Reveal className="max-w-3xl">
          {highlight ? <Highlight>{eyebrow}</Highlight> : <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 className="mt-5 max-w-2xl font-display type-head">
            <SplitText text={headline} />
          </h2>
          {lead && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">
              {lead}
            </p>
          )}
        </Reveal>

        <div
          className={`mt-12 grid gap-3 lg:gap-4 ${COLS[columns]}`}
          style={{ perspective: "1400px" }}
        >
          {items.map((item, i) => {
            const t = items.length > 1 ? i / (items.length - 1) : 0;
            const accent = `color-mix(in srgb, var(--agent) ${Math.round(
              t * 100,
            )}%, var(--human))`;
            // only a real index earns the ghost numeral; a word would just be noise
            const isIndex = /^\d+$/.test(item.num);

            return (
              <motion.div
                key={item.num + item.title}
                initial={reduced ? false : { opacity: 0, y: 40, rotateX: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.8,
                  delay: (i % perRow) * 0.09,
                  ease: EASE,
                }}
                style={{ transformStyle: "preserve-3d" }}
              >
                <DepthCard
                  glow={accent}
                  intensity={6}
                  lift={14}
                  className="h-full overflow-hidden rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2 lg:p-7"
                >
                  {isIndex && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[6.5rem] font-bold leading-none tracking-tighter text-ink/[0.04] transition-colors duration-500 group-hover:text-ink/[0.07]"
                    >
                      {item.num}
                    </span>
                  )}

                  <div data-depth className="relative">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-mono ${
                          isIndex
                            ? "text-[11px]"
                            : "text-[10px] uppercase tracking-[0.18em]"
                        }`}
                        style={{ color: accent }}
                      >
                        {item.num}
                      </span>
                      <span
                        aria-hidden
                        className="h-px flex-1 origin-left scale-x-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                        style={{
                          background:
                            "linear-gradient(90deg, var(--human), var(--agent))",
                        }}
                      />
                    </div>

                    <h3 className="mt-4 font-display text-base font-bold leading-snug tracking-[-0.02em] lg:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-mute">{item.body}</p>
                  </div>
                </DepthCard>
              </motion.div>
            );
          })}
        </div>

        {footer}
      </Shell>
    </section>
  );
}
