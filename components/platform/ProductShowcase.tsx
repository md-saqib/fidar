"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import Pinned, { useStageSeek } from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import useStageIndex from "@/lib/useStageIndex";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import { Eyebrow, Shell } from "../ui";
import PlatformFigure, { type FigureId } from "./figures";

const EASE = [0.16, 1, 0.3, 1] as const;

export type Stage = {
  /** the mono marker beside the row — the client's own capability shorthand */
  tag: string;
  title: string;
  body: string;
};

export default function ProductShowcase({
  eyebrow,
  headline,
  figure,
  stages,
}: {
  eyebrow: string;
  headline: string;
  figure: FigureId;
  stages: readonly Stage[];
}) {
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();

  return (
    <Pinned length={`${stages.length * 90 + 90}vh`} className="border-b border-line">
      {(progress) => (
        <Body
          progress={progress}
          eyebrow={eyebrow}
          headline={headline}
          figure={figure}
          stages={stages}
          pinned={pinned}
          reduced={reduced}
        />
      )}
    </Pinned>
  );
}

function Body({
  progress,
  eyebrow,
  headline,
  figure,
  stages,
  pinned,
  reduced,
}: {
  progress: MotionValue<number>;
  eyebrow: string;
  headline: string;
  figure: FigureId;
  stages: readonly Stage[];
  pinned: boolean;
  reduced: boolean | null;
}) {
  const index = useStageIndex(progress, stages.length);
  const active = pinned ? index : stages.length - 1;
  const seek = useStageSeek(stages.length);

  return (
    <Shell className={pinned ? "" : "py-20 lg:py-28"}>
      <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        {/* ---------- the words ---------- */}
        <div>
          <Reveal mode="fade">
            <Eyebrow>{eyebrow}</Eyebrow>
          </Reveal>
          <h2 className="mt-5 max-w-xl font-display type-head">
            <SplitText text={headline} />
          </h2>

          <ol className="mt-10 space-y-1">
            {stages.map((stage, i) => {
              const on = pinned ? i === active : true;
              const past = pinned && i < active;
              const ruled = !(pinned && i - 1 === active);
              return (
                <li
                  key={stage.tag}
                  className="relative border-t py-4 transition-colors duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] first:border-t-0 first:pt-0"
                  style={{ borderTopColor: ruled ? "var(--line)" : "transparent" }}
                >
                  <div className="group relative flex items-baseline gap-4">
                    <span
                      className="font-mono text-[11px] transition-colors duration-500"
                      style={{
                        color: on
                          ? "var(--brand)"
                          : past
                            ? "var(--mute)"
                            : "var(--faint)",
                      }}
                    >
                      {stage.tag}
                    </span>
                    <h3
                      className={`font-display text-base font-bold tracking-[-0.02em] transition-colors duration-500 lg:text-lg ${
                        on ? "text-ink" : "text-faint group-hover:text-ink"
                      }`}
                    >
                      {pinned ? (
                        <button
                          type="button"
                          aria-current={on ? "step" : undefined}
                          onClick={() => seek(i)}
                          className="cursor-pointer text-left after:absolute after:-inset-y-2 after:inset-x-0 after:content-['']"
                        >
                          {stage.title}
                        </button>
                      ) : (
                        stage.title
                      )}
                    </h3>
                  </div>

                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.p
                        initial={reduced || !pinned ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="overflow-hidden text-sm leading-relaxed text-mute"
                      >
                        <span className="block pt-3">{stage.body}</span>
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* the ramp under the row being read */}
                  <span
                    aria-hidden
                    className={`absolute -bottom-px left-0 h-px w-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      on && pinned ? "scale-x-100" : "scale-x-0"
                    }`}
                    style={{ background: "var(--brand-gradient)" }}
                  />
                </li>
              );
            })}
          </ol>
        </div>

        {/* ---------- the figure ---------- */}
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="relative mx-auto aspect-square w-full max-w-[34rem]"
        >
          <div
            aria-hidden
            className="absolute inset-0 rounded-[2rem] border border-line"
            style={{
              backgroundImage:
                "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(72% 72% at 50% 50%, black, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(72% 72% at 50% 50%, black, transparent 78%)",
            }}
          />
          <div className="relative h-full w-full p-4 sm:p-6">
            <PlatformFigure id={figure} active={active} />
          </div>
        </motion.div>
      </div>
    </Shell>
  );
}
