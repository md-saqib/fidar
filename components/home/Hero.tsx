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

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The opening statement, sized to one screen.
 *
 * The section is exactly `100svh` — not `min-h` — so the hero never runs past
 * the fold and the stat strip is always the last thing visible.
 *
 * Everything here reveals on **mount**, never on scroll. The hero is above the
 * fold by definition, so waiting for an intersection buys nothing and risks
 * the headline never arriving at all.
 *
 * The weave sits behind the copy, and a mask keeps it out of the text column:
 * the strands are bright enough that crossing a paragraph reads as scribble
 * over the words rather than as texture behind them.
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

      {/* ---- the weave ----
          Desktop: full-bleed but faded out across the left, so it fills the
          empty half of the layout and never crosses the copy.
          Mobile: dropped into the band between the buttons and the stats,
          where the column is full-width and there is no empty side to take. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[14svh] h-[16svh] sm:inset-y-0 sm:bottom-auto sm:h-full"
      >
        {/* The fade has to clear the copy, and the copy occupies a larger
            share of a tablet's width than a desktop's — so the tablet range
            starts its fade much further right. Below `sm` the mask runs
            vertically instead, because the column is full-width and there is
            no clear side to fade toward. */}
        <div className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,black_45%,black_55%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent_45%,rgba(0,0,0,0.25)_70%,black_92%)] lg:[mask-image:linear-gradient(to_right,transparent_10%,rgba(0,0,0,0.3)_40%,black_75%)]">
          <ThreadWeave className="h-full w-full" intensity={0.85} />
        </div>
      </div>

      <motion.div
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative flex h-full flex-col pb-6 pt-[72px] sm:pb-8"
      >
        <Shell className="flex flex-1 flex-col justify-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
          >
            <Eyebrow>{HERO.eyebrow}</Eyebrow>
          </motion.div>

          <h1 className="mt-5 max-w-4xl font-display font-bold leading-[0.98] tracking-[-0.035em] text-(length:--text-hero) sm:leading-[0.95]">
            <span className="block">
              <SplitText text={HERO.headline[0]} delay={0.3} trigger="mount" />
            </span>
            <span className="block">
              {/* one mask, so the wash runs across the whole line instead of
                  restarting inside each word */}
              <LineReveal
                text={HERO.headline[1]}
                delay={0.5}
                trigger="mount"
                className="thread-text"
              />
            </span>
          </h1>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease: EASE }}
            className="mt-5 max-w-xl text-sm leading-relaxed text-mute sm:mt-6 lg:text-base"
          >
            {HERO.sub}
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease: EASE }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Button href={DEMO_HREF}>Book a Demo</Button>
            <Button href="/platform" variant="ghost">
              Explore the Platform
            </Button>
          </motion.div>
        </Shell>

        {/* ---- stat strip ----
            The three numbers that make the case, held at the bottom of the
            first screen. On a phone the mono note is dropped: it is a long
            uppercase line that wraps to three cramped rows and pushes the
            numbers off the bottom of the screen. */}
        <Shell>
          <p className="mb-4 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-faint sm:block">
            <ScrambleText text={HERO.note} />
          </p>

          <dl className="grid grid-cols-3 gap-3 border-t border-line pt-4 sm:gap-6 sm:pt-5">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1 + i * 0.1, ease: EASE }}
              >
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <div className="font-display text-[clamp(1.125rem,4.4vw,2rem)] font-bold leading-none tracking-[-0.035em]">
                    <CountUp to={s.to} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} />
                  </div>
                  <p className="mt-1.5 text-[10px] leading-snug text-mute sm:mt-2 sm:text-xs lg:text-sm">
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
