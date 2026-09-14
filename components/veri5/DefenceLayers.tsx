"use client";

import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { motion, type MotionValue } from "motion/react";
import { useEffect, useState } from "react";
import Pinned, { useStageSeek } from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Highlight, Shell } from "../ui";
import DefenceScene from "./DefenceScene";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  title: "Multi-Layered Defense Stack",
  headline: "Fraud is complex. \nYour defense must be stronger.",
  lead: "Fidar layers device intelligence, behavior, cryptography and AI to block threats everywhere.",
};

/** the layers, innermost first — each one wraps the ones before it */
const LAYERS = [
  {
    title: "Trust by Design",
    body: "Built with a foundational commitment to security — instilling lasting confidence in every digital interaction.",
  },
  {
    title: "Robust Layered Security",
    body: "Multiple independent security layers work in harmony to deliver comprehensive, end-to-end protection.",
  },
  {
    title: "Advanced Breach Resistance",
    body: "Fortifies defenses with sophisticated mechanisms that make it significantly harder for attackers to penetrate.",
  },
  {
    title: "Resilience-Driven Architecture",
    body: "Designed for continuity with redundancy and no single points of failure — ensuring uninterrupted performance.",
  },
  {
    title: "Dynamic Threat Adaptation",
    body: "Leverages patent-pending cutting-edge technologies and evolving strategies to stay ahead of emerging threats.",
  },
] as const;

const rampVar = (i: number) => `var(--brand-${i + 1})`;

export default function DefenceLayers() {
  const pinned = usePinnedMotion();

  return (
    <section className="relative border-b border-line">
      {pinned ? <Pinned length={`${LAYERS.length * 80 + 40}vh`}>{(progress) => <Stage progress={progress} />}</Pinned> : <Stack />}
    </section>
  );
}

function Stage({ progress }: { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, LAYERS.length);
  const seek = useStageSeek(LAYERS.length);

  return (
    <Shell className="grid h-full w-full items-center gap-10 py-[clamp(3.5rem,8svh,5.5rem)] lg:grid-cols-[1fr_minmax(0,0.82fr)] lg:gap-16">
      {/* the words: the section's own, then the layer being read under them */}
      <div className="min-w-0">
        <Highlight>{HEAD.title}</Highlight>
        <h2 className="mt-4 font-display leading-[1.06] tracking-[-0.04em]" style={{ fontSize: "clamp(1.5rem, min(2.7vw, 5svh), 2.4rem)" }}>
          <SplitText text={HEAD.headline} />
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mute">{HEAD.lead}</p>

        <div className="mt-[clamp(2rem,5.5svh,3.5rem)]">
          <span className="flex items-center gap-4 font-mono text-[11px] tracking-[0.24em] text-faint">
            {String(active + 1).padStart(2, "0")}
            <span className="text-faint/50">/ {String(LAYERS.length).padStart(2, "0")}</span>
            <span
              aria-hidden
              className="h-px w-12 rounded-full transition-colors duration-500"
              style={{
                background: `linear-gradient(90deg, transparent, ${rampVar(active)})`,
              }}
            />
          </span>

          <div className="relative mt-5 grid grid-cols-1 grid-rows-1">
            {LAYERS.map((layer, i) => (
              <motion.div
                key={layer.title}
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
                  {layer.title}
                </h3>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-mute">{layer.body}</p>
              </motion.div>
            ))}
          </div>

          <ol className="mt-[clamp(1.5rem,4svh,2.75rem)] flex flex-wrap gap-x-3 gap-y-2">
            {LAYERS.map((layer, i) => (
              <li key={layer.title}>
                <button
                  type="button"
                  aria-label={layer.title}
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

      {/* the scene, centred against the whole column of words rather than the tail of it */}
      <DefenceScene active={active} total={LAYERS.length} className="mx-auto w-full max-w-[min(30rem,62svh)]" />
    </Shell>
  );
}

/** the stacked reading — the scenes cycle on their own, then the layers as a list */
function Stack() {
  const [scene, setScene] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setScene((s) => (s + 1) % LAYERS.length), 4500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Shell className="py-20">
      <Reveal className="max-w-2xl">
        <Highlight>{HEAD.title}</Highlight>
        <h2 className="mt-5 font-display type-head">
          <SplitText text={HEAD.headline} />
        </h2>
        <p className="mt-5 text-base leading-relaxed text-mute">{HEAD.lead}</p>
      </Reveal>

      <DefenceScene active={scene} total={LAYERS.length} className="mx-auto mt-10 w-full max-w-[21rem]" />

      <div className="mt-10">
        {LAYERS.map((layer, i) => (
          <Reveal key={layer.title} amount={0.2} delay={i * 40}>
            <article className="relative border-t border-line py-7 pl-5">
              <span
                aria-hidden
                className="absolute bottom-8 left-0 top-8 w-px"
                style={{
                  background: `linear-gradient(180deg, ${rampVar(i)}, transparent)`,
                }}
              />
              <span className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-faint">
                {String(i + 1).padStart(2, "0")}
                <span
                  aria-hidden
                  className="h-px w-10 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${rampVar(i)})`,
                  }}
                />
              </span>

              <h3 className="brand-text mt-4 font-display text-[clamp(1.4rem,6vw,1.85rem)] leading-[1.1] tracking-[-0.04em]">{layer.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-mute">{layer.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Shell>
  );
}
