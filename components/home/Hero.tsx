"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { HERO, STATS } from "@/content/home";
import { DEMO_HREF } from "@/content/site";
import CountUp from "../motion/CountUp";
import ScrambleText from "../motion/ScrambleText";
import SplitText, { LineReveal } from "../motion/SplitText";
import ThreadWeave from "../motion/ThreadWeave";
import { Button, Eyebrow, Shell } from "../ui";

/**
 * The opening statement, sized to one screen.
 *
 * The section is exactly `100svh` — not `min-h` — so the hero never runs past
 * the fold and the stat strip is always the last thing visible. Everything
 * inside is clamped rather than fixed, and the strip degrades to a two-line
 * grid on a phone, so nothing is cut on a short viewport.
 *
 * The weave canvas sits behind the type and tightens into a single cord as the
 * hero scrolls away — the headline's claim happening literally in the
 * background.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative h-svh overflow-hidden">
      {/* the two accent washes the brand palette is built around */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60rem 34rem at 78% -6%, var(--human-soft), transparent 62%), radial-gradient(48rem 30rem at 4% 10%, var(--agent-soft), transparent 60%)",
        }}
      />

      <ThreadWeave className="absolute inset-x-0 top-1/2 h-[34svh] -translate-y-1/2 opacity-70" />

      <motion.div
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative flex h-full flex-col pb-8 pt-[72px]"
      >
        <Shell className="flex flex-1 flex-col justify-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <Eyebrow>{HERO.eyebrow}</Eyebrow>
          </motion.div>

          <h1 className="mt-5 max-w-4xl font-display font-bold leading-[0.95] tracking-[-0.035em] text-(length:--text-hero)">
            <span className="block">
              <SplitText text={HERO.headline[0]} delay={0.3} />
            </span>
            <span className="block">
              {/* one mask, so the wash runs across the whole line instead of restarting inside each word */}
              <LineReveal text={HERO.headline[1]} delay={0.45} className="thread-text" />
            </span>
          </h1>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl text-sm leading-relaxed text-mute lg:text-base"
          >
            {HERO.sub}
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Button href={DEMO_HREF}>
              Book a Demo
            </Button>
            <Button href="/platform" variant="ghost">
              Explore the Platform
            </Button>
          </motion.div>
        </Shell>

        {/* ---- stat strip ----
            The three numbers that make the case, held at the bottom of the
            first screen. They count on first view, and the mono note above
            them decodes as it arrives. */}
        <Shell>
          <p className="mb-4 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-faint sm:block">
            <ScrambleText text={HERO.note} />
          </p>

          <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4 sm:gap-6 sm:pt-5">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <div className="font-display text-[clamp(1.25rem,2.6vw,2rem)] font-bold leading-none tracking-[-0.035em]">
                    <CountUp to={s.to} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} />
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-mute sm:text-xs lg:text-sm">
                    {s.label}
                  </p>
                </dd>
              </motion.div>
            ))}
          </dl>
        </Shell>
      </motion.div>
    </section>
  );
}
