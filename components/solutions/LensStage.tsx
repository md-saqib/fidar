"use client";

import { AnimatePresence, motion, type MotionValue } from "motion/react";
import Link from "next/link";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { TABS } from "./SolutionsBrowser";
import Aurora from "../motion/Aurora";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import { Eyebrow, Shell } from "../ui";

/**
 * Heading for the pinned lens stage that now opens the page.
 *
 * NEW COPY — not from the client's deck. The three lenses previously appeared
 * only as tab labels; giving them a stage of their own needed a title. It
 * restates what the tabs already say, but it is ours and should be signed off.
 */
const LENS_LEAD = {
  eyebrow: "Three Lenses",
  headline: "Start from where you already stand.",
  body: "The same cryptographic fabric, entered from whichever direction your problem arrives — the industry you operate in, the outcome you are buying, or the role you are accountable for.",
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The three lenses, cycled by scroll.
 *
 * The page's whole proposition is that there are three ways in, so the three
 * are given a stage before the reader is asked to pick one from a tab strip.
 * The lens name holds on the left while its entries deal themselves out on the
 * right — the same "one surface, cycling contents" idea Apple's highlight
 * galleries use, driven by scroll position rather than by clicking.
 *
 * Every entry links into the browser below, so the stage is navigation as well
 * as argument: the reader arrives at the accordion already knowing what is in
 * it, and can jump straight to their own row.
 */
function LensStageInner({ progress }: { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, TABS.length);
  const lens = TABS[active];

  return (
    <Shell className="w-full">
      <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* ---- left: which lens ---- */}
        <div>
          <Eyebrow>{LENS_LEAD.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-sm font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
            {LENS_LEAD.headline}
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-mute">
            {LENS_LEAD.body}
          </p>

          {/* the three lenses, with the active one lit */}
          <ul className="mt-9 space-y-1">
            {TABS.map((t, i) => {
              const on = i === active;
              return (
                <li key={t.key}>
                  <div className="flex items-center gap-4 py-2">
                    <span
                      aria-hidden
                      className="h-px transition-all duration-500"
                      style={{
                        width: on ? 44 : 18,
                        background: on
                          ? "linear-gradient(90deg, var(--human), var(--agent))"
                          : "var(--line-2)",
                      }}
                    />
                    <span
                      className={`font-display text-lg tracking-[-0.02em] transition-colors duration-500 lg:text-xl ${
                        on ? "text-ink" : "text-faint"
                      }`}
                    >
                      {t.label}
                    </span>
                    <span
                      className={`ml-auto font-mono text-[10px] tabular-nums transition-colors duration-500 ${
                        on ? "text-mute" : "text-faint"
                      }`}
                    >
                      {String(t.entries.length).padStart(2, "0")}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ---- right: what is under it ----
            A reserved height: the three lenses hold different numbers of
            entries, and letting the column resize would shift the whole stage
            each time one replaced another. */}
        <div className="relative min-h-[22rem] lg:min-h-[25rem]">
          <AnimatePresence mode="wait">
            <motion.ul
              key={lens.key}
              initial="hidden"
              animate="show"
              exit="out"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.055 } },
                out: { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
              }}
              className="absolute inset-0 grid content-center gap-2.5 sm:grid-cols-2"
            >
              {lens.entries.map((e, i) => (
                <motion.li
                  key={e.id}
                  variants={{
                    hidden: { opacity: 0, y: 26, rotateX: -14 },
                    show: { opacity: 1, y: 0, rotateX: 0 },
                    out: { opacity: 0, y: -18 },
                  }}
                  transition={{ duration: 0.55, ease: EASE }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <Link
                    href={`#${e.id}`}
                    className="group flex h-full items-start gap-3 rounded-xl border border-line bg-canvas-2/70 p-4 backdrop-blur-sm transition-colors duration-400 hover:border-line-2 hover:bg-canvas-2"
                  >
                    <span
                      aria-hidden
                      className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-150"
                      style={{
                        background:
                          i % 2 === 0 ? "var(--human)" : "var(--agent)",
                      }}
                    />
                    <span className="min-w-0">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                        {e.num}
                      </span>
                      <span className="mt-1 block text-[13px] leading-snug text-mute transition-colors duration-300 group-hover:text-ink">
                        {e.title}
                      </span>
                    </span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </Shell>
  );
}

/** Below the pin gate: the three lenses stated plainly, then the browser. */
function LensList() {
  return (
    <Shell className="py-16">
      <Reveal className="max-w-xl">
        <Eyebrow>{LENS_LEAD.eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
          {LENS_LEAD.headline}
        </h2>
        <p className="mt-5 text-sm leading-relaxed text-mute">{LENS_LEAD.body}</p>
      </Reveal>

      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        {TABS.map((t) => (
          <Reveal key={t.key} amount={0.3}>
            <Link
              href={`#${t.key}`}
              className="group flex h-full flex-col rounded-2xl border border-line bg-canvas-2 p-5 transition-colors duration-500 hover:border-line-2"
            >
              <span
                aria-hidden
                className="block h-px w-8 transition-all duration-500 group-hover:w-14"
                style={{
                  background: "linear-gradient(90deg, var(--human), var(--agent))",
                }}
              />
              <span className="mt-4 font-display text-lg tracking-[-0.02em]">
                {t.label}
              </span>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                {String(t.entries.length).padStart(2, "0")} entries
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </Shell>
  );
}

export default function LensStage() {
  const pinned = usePinnedMotion();

  if (!pinned) {
    return (
      <div className="relative overflow-hidden border-b border-line">
        <Aurora intensity={0.3} />
        <div className="relative">
          <LensList />
        </div>
      </div>
    );
  }

  return (
    <Pinned length="340vh" className="border-b border-line">
      {(progress) => (
        <>
          <Aurora intensity={0.3} />
          <div className="relative w-full">
            <LensStageInner progress={progress} />
          </div>
        </>
      )}
    </Pinned>
  );
}
