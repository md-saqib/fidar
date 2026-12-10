"use client";

import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { motion, type MotionValue } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import Pinned, { useStageSeek } from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";
import SceneCanvas, { type Scene } from "./SceneCanvas";

const EASE = [0.16, 1, 0.3, 1] as const;

export type SceneStage = Scene & { title: string; body: string };

export type SceneStagesProps = {
  eyebrow: string;
  headline: string;
  lead?: string;
  stages: readonly SceneStage[];
  render?: (index: number) => ReactNode;
};
type Props = SceneStagesProps;

const rampVar = (i: number) => `var(--brand-${Math.min(5, i + 1)})`;

export default function SceneStages(props: Props) {
  const pinned = usePinnedMotion();

  return (
    <section className="relative border-b border-line">
      {pinned ? (
        <Pinned length={`${props.stages.length * 80 + 40}vh`}>{(progress) => <Stage progress={progress} {...props} />}</Pinned>
      ) : (
        <Stack {...props} />
      )}
    </section>
  );
}

function Stage({ progress, eyebrow, headline, lead, stages, render }: Props & { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, stages.length);
  const seek = useStageSeek(stages.length);

  return (
    <Shell className="grid h-full w-full items-center gap-10 py-[clamp(3.5rem,8svh,5.5rem)] lg:grid-cols-[1fr_minmax(0,0.82fr)] lg:gap-16">
      <div className="min-w-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-4 font-display leading-[1.06] tracking-[-0.04em]" style={{ fontSize: "clamp(1.5rem, min(2.7vw, 5svh), 2.4rem)" }}>
          <SplitText text={headline} />
        </h2>
        {lead && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mute">{lead}</p>}

        <div className="mt-[clamp(2rem,5.5svh,3.5rem)]">
          <span className="flex items-center gap-4 font-mono text-[11px] tracking-[0.24em] text-faint">
            {String(active + 1).padStart(2, "0")}
            <span className="text-faint/50">/ {String(stages.length).padStart(2, "0")}</span>
            <span
              aria-hidden
              className="h-px w-12 rounded-full transition-colors duration-500"
              style={{ background: `linear-gradient(90deg, transparent, ${rampVar(active)})` }}
            />
          </span>

          <div className="relative mt-5 grid grid-cols-1 grid-rows-1">
            {stages.map((stage, i) => (
              <motion.div
                key={stage.title}
                aria-hidden={i !== active}
                initial={false}
                animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : 14 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="col-start-1 row-start-1 self-start"
              >
                <h3
                  className="brand-text font-display leading-[1.08] tracking-[-0.04em]"
                  style={{ fontSize: "clamp(1.5rem, min(2.6vw, 4.4svh), 2.25rem)" }}
                >
                  {stage.title}
                </h3>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-mute">{stage.body}</p>
              </motion.div>
            ))}
          </div>

          <ol className="mt-[clamp(1.5rem,4svh,2.75rem)] flex flex-wrap gap-x-3 gap-y-2">
            {stages.map((stage, i) => (
              <li key={stage.title}>
                <button
                  type="button"
                  aria-label={stage.title}
                  aria-current={i === active ? "step" : undefined}
                  onClick={() => seek(i)}
                  className="group block cursor-pointer py-2"
                >
                  <span
                    className="block h-1 w-10 rounded-full transition-[background,transform] duration-500 group-hover:scale-y-150"
                    style={{ background: i <= active ? rampVar(i) : "var(--line-2)" }}
                  />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <SceneCanvas scenes={stages} active={active} render={render} className="mx-auto w-full max-w-[min(30rem,62svh)]" />
    </Shell>
  );
}

function Stack({ eyebrow, headline, lead, stages, render }: Props) {
  const [scene, setScene] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setScene((s) => (s + 1) % stages.length), 4500);
    return () => window.clearInterval(id);
  }, [stages.length]);

  return (
    <Shell className="py-20">
      <Reveal className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display type-head">
          <SplitText text={headline} />
        </h2>
        {lead && <p className="mt-5 text-base leading-relaxed text-mute">{lead}</p>}
      </Reveal>

      <SceneCanvas scenes={stages} active={scene} render={render} className="mx-auto mt-10 w-full max-w-[21rem]" />

      <div className="mt-10">
        {stages.map((stage, i) => (
          <Reveal key={stage.title} amount={0.2} delay={i * 40}>
            <article className="relative border-t border-line py-7 pl-5">
              <span
                aria-hidden
                className="absolute bottom-8 left-0 top-8 w-px"
                style={{ background: `linear-gradient(180deg, ${rampVar(i)}, transparent)` }}
              />
              <span className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-faint">
                {String(i + 1).padStart(2, "0")}
                <span
                  aria-hidden
                  className="h-px w-10 rounded-full"
                  style={{ background: `linear-gradient(90deg, transparent, ${rampVar(i)})` }}
                />
              </span>

              <h3 className="brand-text mt-4 font-display text-[clamp(1.4rem,6vw,1.85rem)] leading-[1.1] tracking-[-0.04em]">{stage.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-mute">{stage.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Shell>
  );
}
