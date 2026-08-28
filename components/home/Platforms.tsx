"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { PLATFORMS } from "@/content/home";
import Reveal from "../motion/Reveal";
import TiltCard from "../motion/TiltCard";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const THREAD: Record<string, string> = {
  human: "var(--human)",
  agent: "var(--agent)",
};

/**
 * The two platforms, entering from opposite edges and converging.
 *
 * Identi5 comes in from the left and Agenti5 from the right, closing on each
 * other as the section rises — the "two platforms, one fabric" claim staged as
 * a movement. They settle side by side rather than overlapping, so the pair
 * reads as a partnership and not as one absorbing the other.
 */
export default function Platforms() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const leftX = useTransform(scrollYProgress, [0, 1], ["-14%", "0%"]);
  const rightX = useTransform(scrollYProgress, [0, 1], ["14%", "0%"]);

  return (
    <section ref={ref} className="relative flex min-h-svh flex-col justify-center py-20 lg:py-24">
      <Shell>
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">{PLATFORMS.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display font-bold leading-[1.02] tracking-[-0.035em] text-(length:--text-head)">
            {PLATFORMS.headline}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-mute">
            {PLATFORMS.body}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 lg:mt-12 lg:grid-cols-2 lg:gap-5">
          {PLATFORMS.cards.map((card, i) => {
            const accent = THREAD[card.thread];
            return (
              <motion.div
                key={card.name}
                style={reduced ? undefined : { x: i === 0 ? leftX : rightX }}
              >
                <TiltCard glow={accent} intensity={4} className="group h-full">
                  <div
                    className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 lg:p-8"
                    style={{ borderTopColor: accent }}
                  >
                    {/* the platform's own thread, washing the top of the card */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[130%] -translate-x-1/2 opacity-[0.13] blur-3xl transition-opacity duration-700 group-hover:opacity-25"
                      style={{ background: accent }}
                    />

                    <span
                      className="relative font-mono text-[11px] uppercase tracking-[0.2em]"
                      style={{ color: accent }}
                    >
                      {card.tag}
                    </span>

                    <h3 className="relative mt-4 font-display text-[clamp(1.875rem,3vw,2.5rem)] font-bold leading-none tracking-[-0.04em]">
                      {card.name}
                    </h3>
                    <p className="relative mt-3 text-sm text-mute">{card.sub}</p>

                    <p className="relative mt-4 max-w-md text-sm leading-relaxed text-mute">
                      {card.desc}
                    </p>

                    <ul className="relative mt-6 space-y-2.5 border-t border-line pt-6">
                      {card.points.map((p) => (
                        <li key={p} className="flex gap-3 text-sm leading-relaxed text-mute">
                          <span
                            aria-hidden
                            className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full"
                            style={{ background: accent }}
                          />
                          {p}
                        </li>
                      ))}
                    </ul>

                    {/* pushed to the bottom so both cards' links align even
                        when one has a longer description */}
                    <div className="relative mt-auto pt-6">
                      <ArrowLink href={card.href}>{card.cta}</ArrowLink>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}
