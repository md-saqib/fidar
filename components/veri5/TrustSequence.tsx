"use client";

import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { motion, type MotionValue } from "motion/react";
import Pinned, { useStageSeek } from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";
import { BEATS } from "./TrustLattice";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "How a proof is assembled",
  headline: "From an unproven credential \nto a sealed proof.",
  lead: "Each factor is bound in turn, and none of them is trusted on its own. What comes out the other side outlives the session that made it.",
};

/** the ramp stretched across seven beats rather than its own five stops */
const rampVar = (i: number) => `var(--brand-${Math.min(5, Math.round(1 + (i / (BEATS.length - 1)) * 4))})`;

export default function TrustSequence() {
  const pinned = usePinnedMotion();

  return (
    <section className="relative border-b border-line">
      {pinned ? <Pinned length={`${BEATS.length * 42 + 30}vh`}>{(progress) => <Stage progress={progress} />}</Pinned> : <Stack />}
    </section>
  );
}

function Stage({ progress }: { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, BEATS.length);
  const seek = useStageSeek(BEATS.length);
  const last = BEATS.length - 1;
  const accent = rampVar(active);

  return (
    <Shell className="grid w-full grid-cols-12 items-center gap-x-12 xl:gap-x-20">
      <div className="col-span-5">
        <Eyebrow>{HEAD.eyebrow}</Eyebrow>
        <h2 className="mt-4 font-display leading-[1.06] tracking-[-0.04em]" style={{ fontSize: "clamp(1.6rem, min(2.6vw, 5svh), 2.5rem)" }}>
          <SplitText text={HEAD.headline} />
        </h2>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-mute">{HEAD.lead}</p>

        <ol className="mt-[clamp(1.5rem,4svh,2.5rem)] border-t border-line">
          {BEATS.map((b, i) => (
            <li key={b.label} className="border-b border-line">
              <button
                type="button"
                aria-current={i === active ? "step" : undefined}
                onClick={() => seek(i)}
                className={`relative flex w-full cursor-pointer items-center gap-4 py-[clamp(0.45rem,1.2svh,0.7rem)] pl-4 text-left font-mono text-[11px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                  i === active ? "text-ink" : i < active ? "text-mute hover:text-ink" : "text-faint hover:text-ink"
                }`}
              >
                <span
                  aria-hidden
                  className="absolute inset-y-1.5 left-0 w-[2px] rounded-full transition-opacity duration-500"
                  style={{ background: rampVar(i), opacity: i === active ? 1 : 0 }}
                />
                <span className="w-5 text-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1">{b.label}</span>
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 rotate-45 transition-colors duration-500"
                  style={{ background: i <= active ? rampVar(i) : "var(--line-2)" }}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* the factor being bound in, one at a time */}
      <div className="col-span-7">
        <div className="relative flex h-[min(64svh,34rem)] flex-col overflow-hidden rounded-3xl border border-line bg-canvas-2 p-[clamp(1.75rem,4svh,3rem)]">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-[background] duration-700"
            style={{
              background: `radial-gradient(60% 70% at 85% 15%, color-mix(in srgb, ${accent} calc(22% * var(--bloom) + 8%), transparent), transparent 70%)`,
            }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(70% 70% at 80% 20%, black, transparent 75%)",
              WebkitMaskImage: "radial-gradient(70% 70% at 80% 20%, black, transparent 75%)",
            }}
          />

          <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
            <span>
              Factor {String(active + 1).padStart(2, "0")} <span className="text-faint/50">/ {String(BEATS.length).padStart(2, "0")}</span>
            </span>
            <span className="flex items-center gap-2" style={{ color: active === last ? accent : undefined }}>
              <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
              {active === 0 ? "Unproven" : active === last ? "Sealed" : "Binding"}
            </span>
          </div>

          <div className="relative grid flex-1 grid-cols-1 grid-rows-1 items-center">
            {BEATS.map((b, i) => (
              <motion.div
                key={b.label}
                aria-hidden={i !== active}
                initial={false}
                animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : i < active ? -16 : 16 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="col-start-1 row-start-1"
              >
                <h3
                  className="brand-text font-display leading-[0.95] tracking-[-0.05em]"
                  style={{ fontSize: "clamp(2.5rem, min(5vw, 9svh), 4.75rem)" }}
                >
                  {b.label}
                </h3>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-mute lg:text-lg">{b.note}</p>
              </motion.div>
            ))}
          </div>

          {/* the whole run, so the reader can see how far in they are */}
          <ol aria-hidden className="relative grid grid-cols-7 gap-1.5">
            {BEATS.map((b, i) => (
              <li
                key={b.label}
                className="h-1 rounded-full transition-colors duration-500"
                style={{ background: i <= active ? rampVar(i) : "var(--line)" }}
              />
            ))}
          </ol>
        </div>
      </div>
    </Shell>
  );
}

/** the stacked reading — every beat at once, with its note */
function Stack() {
  return (
    <Shell className="grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-20">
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
