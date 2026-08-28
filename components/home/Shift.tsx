"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { SHIFT } from "@/content/home";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import Pinned from "../motion/Pinned";
import ScrambleText from "../motion/ScrambleText";
import { Eyebrow, Shell } from "../ui";

const THREAD: Record<string, string> = {
  human: "var(--human)",
  agent: "var(--agent)",
  neutral: "var(--mute)",
};

/**
 * One card in the dealt deck.
 *
 * Extracted so each card can own its transforms — hooks cannot be called from
 * a loop body in the parent, and each card needs its own slice of the pinned
 * section's progress. Card i starts stacked under the one before it and deals
 * out over the window [i * DEAL_STEP, that + DEAL_SPAN].
 *
 * The whole deal is packed into the first half of the pin. The last card used
 * to land at 0.9, which left almost no scroll between the row completing and
 * the section releasing — the payoff appeared and was gone. Finishing early
 * leaves the remainder as a hold, with the completed row sitting still on
 * screen long enough to actually be read. With three cards the last one lands
 * at 0.54, so 46% of the pin is dwell.
 */
const DEAL_STEP = 0.13;
const DEAL_SPAN = 0.28;

function ShiftCard({
  card,
  index,
  progress,
}: {
  card: (typeof SHIFT.cards)[number];
  index: number;
  progress: MotionValue<number>;
}) {
  const pinned = usePinnedMotion();
  const start = index * DEAL_STEP;
  const end = start + DEAL_SPAN;

  // stacked: pushed down and back, slightly rotated, like a held hand of cards
  const y = useTransform(progress, [start, end], [index * 26 + 90, 0]);
  const rotate = useTransform(progress, [start, end], [index === 1 ? 0 : index === 0 ? -3 : 3, 0]);
  const scale = useTransform(progress, [start, end], [0.9, 1]);
  const opacity = useTransform(progress, [start, start + DEAL_SPAN * 0.55], [0, 1]);

  const accent = THREAD[card.thread] ?? THREAD.neutral;

  return (
    <motion.article
      style={pinned ? { y, rotate, scale, opacity } : undefined}
      className="group relative flex-1 overflow-hidden rounded-3xl border border-line bg-canvas-2/80 p-7 backdrop-blur-sm lg:p-8"
    >
      {/* the thread this layer belongs to, drawn along the top edge */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
      />

      <span
        className="font-mono text-[11px] uppercase tracking-[0.2em]"
        style={{ color: accent }}
      >
        <ScrambleText text={card.tag} />
      </span>

      <h3 className="mt-5 font-display text-xl leading-snug tracking-[-0.02em] lg:text-[1.375rem]">
        {card.title}
      </h3>

      <p className="mt-4 text-sm leading-relaxed text-mute">{card.body}</p>

      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-40"
        style={{ background: accent }}
      />
    </motion.article>
  );
}

/**
 * The pinned stage's contents.
 *
 * This is a real component rather than inline JSX inside Pinned's render prop
 * because it calls hooks: a callback invoked during the parent's render would
 * register them on the parent, and the hook order would shift the moment the
 * parent's own branches changed.
 */
function ShiftStage({ progress }: { progress: MotionValue<number> }) {
  const pinned = usePinnedMotion();
  const y = useTransform(progress, [0, 0.22], [40, 0]);
  const opacity = useTransform(progress, [0, 0.14], [0.4, 1]);

  return (
    <Shell className="w-full py-20">
      <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <motion.div style={pinned ? { y, opacity } : undefined}>
          <Eyebrow>{SHIFT.eyebrow}</Eyebrow>
          <h2 className="mt-6 max-w-xl font-display font-bold leading-[1.02] tracking-[-0.035em] text-(length:--text-head)">
            {SHIFT.headline}
          </h2>
          <p className="mt-6 max-w-lg text-sm leading-relaxed text-mute lg:text-base">
            {SHIFT.body}
          </p>
        </motion.div>

        <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
          {SHIFT.cards.map((card, i) => (
            <ShiftCard key={card.tag} card={card} index={i} progress={progress} />
          ))}
        </div>
      </div>
    </Shell>
  );
}

/**
 * "The Shift" — three cards start as a stacked deck and deal out as the
 * section holds. The stacking is the argument: three separate problems that
 * have been sitting on top of one another, now laid side by side.
 */
export default function Shift() {
  return (
    <Pinned length="320vh" className="bg-canvas">
      {(progress) => <ShiftStage progress={progress} />}
    </Pinned>
  );
}
