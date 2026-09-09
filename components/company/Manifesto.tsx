"use client";

import { AnimatePresence, motion, type MotionValue } from "motion/react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import Aurora from "../motion/Aurora";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import ScrollRail from "../motion/ScrollRail";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const VALUES = {
  eyebrow: "What We Believe",
  headline: "The Fidar manifesto.",
  items: [
    { num: "01", title: "Trust should never be assumed", body: "Every identity should be known before it's trusted." },
    { num: "02", title: "Every credential should be protected", body: "Shared secrets are a liability the moment they're created." },
    { num: "03", title: "Every permission should have a purpose", body: "Access without a reason is access waiting to be misused." },
    { num: "04", title: "Every AI agent should have an identity", body: "No anonymous agents. No unowned agents." },
    { num: "05", title: "Every autonomous action should be attributable", body: "If a system acted, someone should be able to prove who authorized it." },
    { num: "06", title: "Every decision should be auditable", body: "Systems should be designed to trust — by design, not by exception." },
  ],
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;
const ITEMS = VALUES.items;

/**
 * The manifesto, one belief at a time.
 *
 * The section pins and the heading holds while the beliefs replace each other
 * underneath it — six statements of position read as six statements, not as a
 * grid of six features, and giving each one the whole stage is the only way a
 * manifesto carries any weight.
 *
 * The ring is the reading position: it closes as the six are worked through,
 * so the reader can see how much of the argument is left without a scrollbar
 * telling them.
 */
function ManifestoStage({ progress }: { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, ITEMS.length);
  const item = ITEMS[active];

  // circumference of the r=54 ring below, so the dash offset is exact
  const C = 2 * Math.PI * 54;
  const filled = (active + 1) / ITEMS.length;

  return (
    <Shell className="w-full">
      <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        {/* ---- the heading that holds ---- */}
        <div>
          <Eyebrow>{VALUES.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-sm font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
            {VALUES.headline}
          </h2>

          <div className="mt-10 flex items-center gap-6">
            {/* the reading ring */}
            <span aria-hidden className="relative h-[124px] w-[124px] shrink-0">
              <svg viewBox="0 0 124 124" className="h-full w-full -rotate-90">
                <circle
                  cx="62"
                  cy="62"
                  r="54"
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth="1.5"
                />
                <motion.circle
                  cx="62"
                  cy="62"
                  r="54"
                  fill="none"
                  stroke="url(#manifesto-thread)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  animate={{ strokeDashoffset: C * (1 - filled) }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
                <defs>
                  <linearGradient id="manifesto-thread" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--human)" />
                    <stop offset="100%" stopColor="var(--agent)" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono text-sm tabular-nums text-mute">
                {item.num}
              </span>
            </span>

            <p className="max-w-[12rem] font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-faint">
              Belief {active + 1} of {ITEMS.length}
            </p>
          </div>
        </div>

        {/* ---- the belief on stage ----
            A reserved box, because the statements differ in length and an
            auto-height column would jump every time one replaced another. */}
        <div className="relative min-h-[16rem] lg:min-h-[19rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -28 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -top-10 right-0 select-none font-display text-[11rem] font-bold leading-none tracking-tighter text-ink/[0.04]"
              >
                {item.num}
              </span>
              <h3 className="relative font-display text-[clamp(1.75rem,4.2vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.04em]">
                {item.title}
              </h3>
              <p className="relative mt-5 max-w-xl text-sm leading-relaxed text-mute lg:text-lg">
                {item.body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Shell>
  );
}

/**
 * Below the pin gate the six beliefs become a running sequence on a rail —
 * every statement present at once, which is what a phone needs, and still read
 * as a progression rather than a grid.
 */
function ManifestoList() {
  return (
    <Shell className="py-20">
      <Reveal className="max-w-2xl">
        <Eyebrow>{VALUES.eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
          <SplitText text={VALUES.headline} />
        </h2>
      </Reveal>

      <ScrollRail className="mt-12">
        <ul className="divide-y divide-line pl-[var(--rail-gap)]">
          {ITEMS.map((v) => (
            <li key={v.num} className="relative py-8">
              <span
                aria-hidden
                className="absolute left-[calc(var(--rail-gap)*-1-4.5px)] top-[2.9rem] hidden h-[9px] w-[9px] rounded-full border border-line bg-canvas sm:block"
              >
                <span
                  className="absolute inset-[1.5px] block rounded-full"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--human), var(--agent))",
                  }}
                />
              </span>
              <span className="font-mono text-[11px] tracking-[0.16em] text-faint">
                {v.num}
              </span>
              <h3 className="mt-3 max-w-3xl font-display text-[clamp(1.35rem,3.2vw,2.25rem)] font-bold leading-[1.12] tracking-[-0.035em]">
                {v.title}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-mute">{v.body}</p>
            </li>
          ))}
        </ul>
      </ScrollRail>
    </Shell>
  );
}

export default function Manifesto() {
  const pinned = usePinnedMotion();

  if (!pinned) {
    return (
      <div className="relative overflow-hidden border-b border-line">
        <Aurora intensity={0.3} />
        <div className="relative">
          <ManifestoList />
        </div>
      </div>
    );
  }

  return (
    <Pinned length="540vh" className="border-b border-line">
      {(progress) => (
        <>
          <Aurora intensity={0.3} />
          <div className="relative w-full">
            <ManifestoStage progress={progress} />
          </div>
        </>
      )}
    </Pinned>
  );
}
