"use client";

import { AnimatePresence, motion, useMotionValueEvent, type MotionValue } from "motion/react";
import { useState } from "react";
import { CHAIN } from "@/content/home";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;
const STEPS = CHAIN.steps;

/**
 * The pinned stage: one request travelling the chain.
 *
 * Scroll drives a discrete active index rather than a continuous transform, so
 * the section reads as six distinct states — the left column swaps to the
 * current link while the right builds a running trace, one signed line per
 * step. The evidence accumulating on the right is what makes the scroll feel
 * like it is doing something rather than merely moving things around.
 */
function ChainStage({ progress }: { progress: MotionValue<number> }) {
  const [active, setActive] = useState(0);

  useMotionValueEvent(progress, "change", (p) => {
    // the last step needs a full slice too, so the range is divided by the
    // step count and clamped, not scaled to length - 1
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length)));
    setActive(next);
  });

  const step = STEPS[active];
  const sealed = active === STEPS.length - 1;

  return (
    <Shell className="w-full">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* ---- left: the current link ---- */}
        <div>
          <Eyebrow>{CHAIN.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-lg font-display font-bold leading-[1.06] tracking-[-0.03em] text-(length:--text-head)">
            {CHAIN.headline}
          </h2>

          {/* the rail — six ticks, filling as the trace advances */}
          <div className="mt-8 flex gap-1.5" aria-hidden>
            {STEPS.map((s, i) => (
              <div key={s.num} className="h-0.5 flex-1 overflow-hidden bg-line">
                <motion.div
                  animate={{ scaleX: i <= active ? 1 : 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="h-full origin-left"
                  style={{ background: "linear-gradient(90deg, var(--human), var(--agent))" }}
                />
              </div>
            ))}
          </div>

          {/* Fixed height: the swapping cards are absolutely positioned so one
              can leave while the next arrives, and without a reserved box the
              column would collapse between them. */}
          <div className="relative mt-8 h-[9rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="absolute inset-0"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-faint">{step.num}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-verify">
                    {step.status}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-none tracking-[-0.035em]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm text-mute lg:text-base">{step.q}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <ArrowLink href={CHAIN.cta.href}>{CHAIN.cta.label}</ArrowLink>
        </div>

        {/* ---- right: the accumulating trace ---- */}
        <div className="overflow-hidden rounded-2xl border border-line bg-canvas">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Trace · agent:invoice-bot
            </span>
            <span className="font-mono text-[10px] tabular-nums text-faint">
              {active + 1}/{STEPS.length}
            </span>
          </div>

          <ol className="divide-y divide-line">
            {STEPS.map((s, i) => {
              const seen = i <= active;
              return (
                <li key={s.num} className="px-5 py-3">
                  <motion.div
                    animate={{ opacity: seen ? 1 : 0.22, x: seen ? 0 : -6 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="flex items-center gap-3"
                  >
                    <motion.span
                      aria-hidden
                      animate={{ scale: seen ? 1 : 0.4 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        seen ? "bg-verify" : "bg-faint"
                      }`}
                    />
                    {/* the log line is the evidence; monospaced and allowed to
                        clip rather than wrap, so the column keeps a fixed
                        rhythm as it fills */}
                    <code className="truncate font-mono text-[11px] text-mute lg:text-xs">
                      {s.log}
                    </code>
                  </motion.div>
                </li>
              );
            })}
          </ol>

          <div className="flex items-center justify-between border-t border-line px-5 py-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Chain integrity
            </span>
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                sealed ? "text-verify" : "text-faint"
              }`}
            >
              {sealed ? "Sealed" : "Building…"}
            </span>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/**
 * Below the pin gate the same six links become a plain list — every step
 * visible at once, nothing depending on a scroll position a phone would have
 * had to fake.
 */
function ChainList() {
  return (
    <Shell className="py-20">
      <Reveal>
        <Eyebrow>{CHAIN.eyebrow}</Eyebrow>
        <h2 className="mt-5 max-w-lg font-display font-bold leading-[1.06] tracking-[-0.03em] text-(length:--text-head)">
          {CHAIN.headline}
        </h2>
      </Reveal>

      <ol className="mt-10 divide-y divide-line border-y border-line">
        {STEPS.map((s) => (
          <Reveal key={s.num} amount={0.4}>
            <li className="flex items-baseline gap-4 py-5">
              <span className="font-mono text-xs text-faint">{s.num}</span>
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold tracking-[-0.02em]">{s.title}</h3>
                <p className="mt-1.5 text-sm text-mute">{s.q}</p>
                <code className="mt-2 block truncate font-mono text-[11px] text-faint">
                  {s.log}
                </code>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>

      <div className="mt-8">
        <ArrowLink href={CHAIN.cta.href}>{CHAIN.cta.label}</ArrowLink>
      </div>
    </Shell>
  );
}

export default function Chain() {
  const pinned = usePinnedMotion();

  if (!pinned) {
    return (
      <div className="border-y border-line bg-canvas-2">
        <ChainList />
      </div>
    );
  }

  return (
    <Pinned length="420vh" className="border-y border-line bg-canvas-2">
      {(progress) => <ChainStage progress={progress} />}
    </Pinned>
  );
}
