"use client";

import { motion, useReducedMotion } from "motion/react";
import DepthCard from "./motion/DepthCard";
import Reveal from "./motion/Reveal";
import SplitText from "./motion/SplitText";
import { Eyebrow, Shell } from "./ui";

const EASE = [0.16, 1, 0.3, 1] as const;

type Item = { num: string; title: string; body: string };

/**
 * The numbered set — six reasons, six beliefs, six standards.
 *
 * Four sections across three routes were each rebuilding the same flat tile
 * grid, so it lives here once and they all inherit the depth: every card is a
 * 3D surface with its own numeral set behind the copy, and the whole grid
 * assembles by tipping up from below rather than fading in place.
 *
 * The entrance rotates on X around a shared perspective, which is why the
 * cards read as one sheet lifting rather than as N independent boxes. The
 * accent walks the human→agent gradient across the set, so the grid is tied to
 * the same two threads as the rest of the site.
 */
export default function NumberedGrid({
  eyebrow,
  headline,
  items,
  className = "",
}: {
  eyebrow: string;
  headline: string;
  items: readonly Item[];
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <section className={`relative overflow-hidden border-b border-line py-20 lg:py-28 ${className}`}>
      <Shell>
        <Reveal className="max-w-2xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
            <SplitText text={headline} />
          </h2>
        </Reveal>

        <div
          className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4"
          style={{ perspective: "1400px" }}
        >
          {items.map((item, i) => {
            const t = items.length > 1 ? i / (items.length - 1) : 0;
            const accent = `color-mix(in srgb, var(--agent) ${Math.round(
              t * 100,
            )}%, var(--human))`;

            return (
              <motion.div
                key={item.num + item.title}
                initial={reduced ? false : { opacity: 0, y: 40, rotateX: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.8,
                  // the stagger runs across the row, not the flat index, so a
                  // three-up grid ripples left-to-right instead of diagonally
                  delay: (i % 3) * 0.09,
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
                  {/* the numeral, set behind the copy and large enough to be
                      texture rather than a label */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[6.5rem] font-bold leading-none tracking-tighter text-ink/[0.04] transition-colors duration-500 group-hover:text-ink/[0.07]"
                  >
                    {item.num}
                  </span>

                  <div data-depth className="relative">
                    <div className="flex items-baseline gap-3">
                      <span
                        className="font-mono text-[11px]"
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
      </Shell>
    </section>
  );
}
