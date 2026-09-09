"use client";

import { motion, type MotionValue } from "motion/react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import Aurora from "../motion/Aurora";
import DepthCard from "../motion/DepthCard";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import { Eyebrow, Shell } from "../ui";

/**
 * Heading for the comparison stage.
 *
 * NEW COPY — not from the client's deck. The comparison was previously three
 * unlabelled columns; once it became a pinned stage it needed a title to hold.
 * Both lines only restate the framing the three columns already carry, but
 * they are ours rather than the client's and should be signed off.
 */
const WHY_COMPARE_LEAD = {
  eyebrow: "The Category Gap",
  headline: "Two categories of tool. Neither was built for both.",
} as const;

/** Two categories of point tool, then the fabric that replaces both. */
const COMPARE = [
  {
    cat: "Category",
    title: "Legacy identity & access tools",
    rows: [
      "Built for people logging into apps",
      "No native concept of agent identity",
      "Cryptography bolted on, not foundational",
    ],
    fidar: false,
  },
  {
    cat: "Category",
    title: "AI usage & governance tools",
    rows: [
      "Monitor prompts and traffic patterns",
      "No cryptographic root of trust for the agent",
      "Disconnected from human identity governance",
    ],
    fidar: false,
  },
  {
    cat: "Fidar",
    title: "The cryptographic trust fabric",
    rows: [
      "One architecture for human and agent identity",
      "Cryptographic identity, not just monitoring",
      "One shared, attributable audit trail",
    ],
    fidar: true,
  },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

/** Rows are compared across all three columns at once, so the count is shared. */
const ROWS = COMPARE[0].rows.length;
/**
 * One stage per row, and the first row is already up when the section pins.
 * Giving the headings a stage of their own left the reader looking at three
 * near-empty cards for the first screenful of a four-viewport pin, which reads
 * as a page that has failed to load rather than as a comparison about to build.
 */
const STAGES = ROWS;

/**
 * The three-way comparison, built one row at a time.
 *
 * The section pins and the comparison assembles: the three column headings
 * arrive first, then a single claim lands across all three columns at once, so
 * the reader is always comparing like with like instead of reading three
 * separate lists top to bottom. As the rows accumulate the two point-tool
 * columns recede and desaturate while the fabric column comes forward — the
 * client's own framing (the two stated as gaps, Fidar as wins) made structural.
 *
 * Nothing here is scored or rated: every line is the client's own copy, laid
 * out in parallel rather than reduced to a metric the client never gave.
 */
function CompareStageInner({ progress }: { progress: MotionValue<number> }) {
  const stage = useStageIndex(progress, STAGES);
  const revealed = stage + 1;

  return (
    <Shell className="w-full">
      <div className="mx-auto max-w-3xl text-center">
        <Eyebrow className="justify-center">{WHY_COMPARE_LEAD.eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
          {WHY_COMPARE_LEAD.headline}
        </h2>
      </div>

      {/* the progress ticks — one per claim */}
      <div className="mx-auto mt-8 flex max-w-xs gap-1.5" aria-hidden>
        {Array.from({ length: ROWS }).map((_, i) => (
          <div key={i} className="h-0.5 flex-1 overflow-hidden bg-line">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: i < revealed ? 1 : 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="h-full origin-left"
              style={{
                background: "linear-gradient(90deg, var(--human), var(--agent))",
              }}
            />
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-6">
        {COMPARE.map((entry) => (
          <motion.div
            key={entry.title}
            animate={{
              // the fabric column lifts as the case against the other two builds
              y: entry.fidar ? -revealed * 5 : revealed * 3,
              opacity: entry.fidar ? 1 : 1 - revealed * 0.08,
            }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <DepthCard
              intensity={entry.fidar ? 6 : 3}
              lift={entry.fidar ? 16 : 8}
              glow={entry.fidar ? "var(--human)" : "var(--faint)"}
              edge={entry.fidar}
              className={`flex h-full flex-col overflow-hidden rounded-2xl border p-7 transition-colors duration-500 lg:p-8 ${
                entry.fidar
                  ? "border-line-2 bg-canvas-2 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.45)]"
                  : "border-line bg-canvas"
              }`}
            >
              {entry.fidar && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px"
                  style={{
                    background:
                      "linear-gradient(90deg, var(--human), var(--agent))",
                  }}
                />
              )}

              <div data-depth={entry.fidar ? "far" : undefined} className="relative">
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                    entry.fidar ? "text-human" : "text-faint"
                  }`}
                >
                  {entry.cat}
                </span>
                <h3 className="mt-4 font-display text-lg leading-snug tracking-[-0.02em] lg:text-xl">
                  {entry.title}
                </h3>
              </div>

              {/* Every row keeps its box from the start and only its contents
                  fade in. Animating the height instead would make all three
                  columns grow at different rates and the rows would stop
                  lining up across them — which is the whole point. */}
              <ul className="relative mt-6 space-y-3 border-t border-line pt-5">
                {entry.rows.map((r, ri) => (
                  <li key={r} className="flex min-h-[2.75rem] gap-3 text-[13px] leading-relaxed">
                    <motion.span
                      aria-hidden
                      animate={{ opacity: ri < revealed ? 1 : 0.12 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className={`mt-px shrink-0 font-mono ${
                        entry.fidar ? "text-verify" : "text-faint"
                      }`}
                    >
                      {entry.fidar ? "✓" : "—"}
                    </motion.span>
                    <motion.span
                      animate={{
                        opacity: ri < revealed ? 1 : 0,
                        y: ri < revealed ? 0 : 8,
                      }}
                      transition={{ duration: 0.55, ease: EASE }}
                      className={entry.fidar ? "text-ink" : "text-mute"}
                    >
                      {r}
                    </motion.span>
                  </li>
                ))}
              </ul>
            </DepthCard>
          </motion.div>
        ))}
      </div>
    </Shell>
  );
}

/** Below the pin gate: the same three columns, fully written out. */
function CompareList() {
  return (
    <Shell className="py-20">
      <Reveal className="mx-auto max-w-3xl text-center">
        <Eyebrow className="justify-center">{WHY_COMPARE_LEAD.eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
          {WHY_COMPARE_LEAD.headline}
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {COMPARE.map((entry) => (
          <Reveal key={entry.title} amount={0.3}>
            <DepthCard
              intensity={entry.fidar ? 6 : 3}
              glow={entry.fidar ? "var(--human)" : "var(--faint)"}
              edge={entry.fidar}
              className={`flex h-full flex-col overflow-hidden rounded-2xl border p-7 ${
                entry.fidar ? "border-line-2 bg-canvas-2" : "border-line bg-canvas"
              }`}
            >
              {entry.fidar && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px"
                  style={{
                    background:
                      "linear-gradient(90deg, var(--human), var(--agent))",
                  }}
                />
              )}
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                  entry.fidar ? "text-human" : "text-faint"
                }`}
              >
                {entry.cat}
              </span>
              <h3 className="mt-4 font-display text-lg leading-snug tracking-[-0.02em]">
                {entry.title}
              </h3>
              <ul className="mt-6 space-y-3 border-t border-line pt-5">
                {entry.rows.map((r) => (
                  <li key={r} className="flex gap-3 text-[13px] leading-relaxed">
                    <span
                      aria-hidden
                      className={`mt-px shrink-0 font-mono ${
                        entry.fidar ? "text-verify" : "text-faint"
                      }`}
                    >
                      {entry.fidar ? "✓" : "—"}
                    </span>
                    <span className={entry.fidar ? "text-ink" : "text-mute"}>{r}</span>
                  </li>
                ))}
              </ul>
            </DepthCard>
          </Reveal>
        ))}
      </div>
    </Shell>
  );
}

export default function CompareStage() {
  const pinned = usePinnedMotion();

  if (!pinned) {
    return (
      <div className="relative overflow-hidden border-b border-line">
        <Aurora intensity={0.4} />
        <div className="relative">
          <CompareList />
        </div>
      </div>
    );
  }

  return (
    <Pinned length="420vh" className="border-b border-line">
      {(progress) => (
        <>
          <Aurora intensity={0.4} />
          <div className="relative w-full">
            <CompareStageInner progress={progress} />
          </div>
        </>
      )}
    </Pinned>
  );
}
