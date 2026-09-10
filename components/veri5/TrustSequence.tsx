"use client";

import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { motion, type MotionValue } from "motion/react";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";
import { BEATS } from "./TrustLattice";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "How a proof is assembled",
  headline: "From an unproven credential to a sealed proof.",
  lead: "Each factor is bound in turn, and none of them is trusted on its own. What comes out the other side outlives the session that made it.",
};

/** the ramp stretched across seven beats rather than its own five stops */
const rampVar = (i: number) =>
  `var(--brand-${Math.min(5, Math.round(1 + (i / (BEATS.length - 1)) * 4))})`;

export default function TrustSequence() {
  const pinned = usePinnedMotion();

  return (
    <section className="relative border-b border-line">
      {pinned ? (
        <Pinned length={`${BEATS.length * 55 + 30}vh`}>
          {(progress) => <Stage progress={progress} />}
        </Pinned>
      ) : (
        <Stack />
      )}
    </section>
  );
}

function Stage({ progress }: { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, BEATS.length);

  return (
    <Shell className="flex h-full w-full flex-col py-[clamp(3.5rem,8svh,5.5rem)]">
      <div className="shrink-0">
        <Eyebrow>{HEAD.eyebrow}</Eyebrow>
        <h2
          className="mt-4 max-w-3xl font-display leading-[1.06] tracking-[-0.04em]"
          style={{ fontSize: "clamp(1.5rem, min(2.7vw, 5svh), 2.4rem)" }}
        >
          <SplitText text={HEAD.headline} />
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mute">{HEAD.lead}</p>
      </div>

      {/* the factor being bound in, one at a time */}
      <div className="relative grid flex-1 grid-cols-1 grid-rows-1 items-center">
        {BEATS.map((b, i) => (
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
              <span className="text-faint/50">/ {String(BEATS.length).padStart(2, "0")}</span>
              <span
                aria-hidden
                className="h-px w-12 rounded-full"
                style={{ background: `linear-gradient(90deg, transparent, ${rampVar(i)})` }}
              />
            </span>

            <h3
              className="brand-text mt-5 font-display leading-[1.06] tracking-[-0.04em]"
              style={{ fontSize: "clamp(1.75rem, min(3.6vw, 6svh), 3.25rem)" }}
            >
              {b.label}
            </h3>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-mute lg:text-[17px]">
              {b.note}
            </p>
          </motion.div>
        ))}
      </div>

      {/* the whole run, so the reader can see how far in they are */}
      <ol className="grid shrink-0 grid-cols-7 gap-3">
        {BEATS.map((b, i) => (
          <li key={b.label} className="relative pt-4">
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px rounded-full transition-colors duration-500"
              style={{ background: i <= active ? rampVar(i) : "var(--line-2)" }}
            />
            <span
              className="block font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-500"
              style={{
                color: i === active ? "var(--brand)" : i < active ? "var(--mute)" : "var(--faint)",
              }}
            >
              {b.label}
            </span>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

/** the stacked reading — every beat at once, with its note */
function Stack() {
  return (
    <Shell className="grid gap-12 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
      <Reveal>
        <Eyebrow>{HEAD.eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display type-head">
          <SplitText text={HEAD.headline} />
        </h2>
        <p className="mt-5 max-w-md text-base leading-relaxed text-mute">{HEAD.lead}</p>
      </Reveal>

      <ol className="relative">
        <span aria-hidden className="absolute bottom-6 left-[5px] top-6 w-px bg-line" />

        {BEATS.map((b, i) => (
          <Reveal key={b.label} amount={0.2} delay={i * 40}>
            <li className="relative py-3.5 pl-9">
              <span
                aria-hidden
                className="absolute left-0 top-[1.15rem] h-2.5 w-2.5 rounded-full border"
                style={{ borderColor: rampVar(i), background: "var(--canvas)" }}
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
