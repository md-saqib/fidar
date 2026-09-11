"use client";

import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { motion, type MotionValue } from "motion/react";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

export type Beat = { label: string; note: string };

type Props = { eyebrow: string; headline: string; lead: string; beats: readonly Beat[] };

// the ramp stretched across however many beats there are
const rampVar = (i: number, n: number) => `var(--brand-${Math.min(5, Math.round(1 + (i / Math.max(1, n - 1)) * 4))})`;

export default function BeatSequence(props: Props) {
  const pinned = usePinnedMotion();

  return (
    <section className="relative border-b border-line">
      {pinned ? (
        <Pinned length={`${props.beats.length * 55 + 30}vh`}>{(progress) => <Stage progress={progress} {...props} />}</Pinned>
      ) : (
        <Stack {...props} />
      )}
    </section>
  );
}

function Stage({ progress, eyebrow, headline, lead, beats }: Props & { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, beats.length);
  const n = beats.length;

  return (
    <Shell className="flex h-full w-full flex-col py-[clamp(3.5rem,8svh,5.5rem)]">
      <div className="shrink-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2
          className="mt-4 max-w-3xl font-display leading-[1.06] tracking-[-0.04em]"
          style={{ fontSize: "clamp(1.5rem, min(2.7vw, 5svh), 2.4rem)" }}
        >
          <SplitText text={headline} />
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mute">{lead}</p>
      </div>

      <div className="relative grid flex-1 grid-cols-1 grid-rows-1 items-center">
        {beats.map((b, i) => (
          <motion.div
            key={b.label}
            aria-hidden={i !== active}
            initial={false}
            animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : 16 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="col-start-1 row-start-1 max-w-2xl"
          >
            <span className="flex items-center gap-4 font-mono text-[11px] tracking-[0.24em] text-faint">
              {String(i + 1).padStart(2, "0")}
              <span className="text-faint/50">/ {String(n).padStart(2, "0")}</span>
              <span
                aria-hidden
                className="h-px w-12 rounded-full"
                style={{ background: `linear-gradient(90deg, transparent, ${rampVar(i, n)})` }}
              />
            </span>

            <h3
              className="brand-text -mx-[0.08em] mt-5 px-[0.08em] font-display leading-[1.06] tracking-[-0.04em]"
              style={{ fontSize: "clamp(1.75rem, min(3.6vw, 6svh), 3.25rem)" }}
            >
              {b.label}
            </h3>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-mute lg:text-[17px]">{b.note}</p>
          </motion.div>
        ))}
      </div>

      <ol className="grid shrink-0 gap-3" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {beats.map((b, i) => (
          <li key={b.label} className="relative pt-4">
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px rounded-full transition-colors duration-500"
              style={{ background: i <= active ? rampVar(i, n) : "var(--line-2)" }}
            />
            <span
              className="block font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-500"
              style={{ color: i === active ? "var(--brand)" : i < active ? "var(--mute)" : "var(--faint)" }}
            >
              {b.label}
            </span>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

function Stack({ eyebrow, headline, lead, beats }: Props) {
  return (
    <Shell className="grid gap-12 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display type-head">
          <SplitText text={headline} />
        </h2>
        <p className="mt-5 max-w-md text-base leading-relaxed text-mute">{lead}</p>
      </Reveal>

      <ol className="relative">
        <span aria-hidden className="absolute bottom-6 left-[5px] top-6 w-px bg-line" />

        {beats.map((b, i) => (
          <Reveal key={b.label} amount={0.2} delay={i * 40}>
            <li className="relative py-3.5 pl-9">
              <span
                aria-hidden
                className="absolute left-0 top-[1.15rem] h-2.5 w-2.5 rounded-full border"
                style={{ borderColor: rampVar(i, beats.length), background: "var(--canvas)" }}
              />
              <span className="flex items-baseline gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
                {String(i + 1).padStart(2, "0")}
                <span className="tracking-[0.16em] text-ink">{b.label}</span>
              </span>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-mute">{b.note}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </Shell>
  );
}
