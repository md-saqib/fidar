"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Shell } from "../ui";
import GateStage from "./GateStage";

const ACCENT = "var(--brand-2)";

export default function AccessChapter({
  tag,
  ghost,
  headline,
  body,
}: {
  tag: string;
  ghost: string;
  headline: string;
  body: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start center"] });
  const railScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const { scrollYProgress: full } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const ghostX = useTransform(full, [0, 1], ["8%", "-8%"]);
  const ghostY = useTransform(full, [0, 1], [40, -40]);

  return (
    <section
      ref={ref}
      id="zero-trust-access"
      className="relative scroll-mt-24 overflow-clip border-b border-line py-20 [--hero-room:999rem] lg:py-28 lg:[--hero-room:calc(100svh_-_12.5rem)]"
    >
      <motion.span
        aria-hidden
        style={reduced ? undefined : { x: ghostX, y: ghostY }}
        className="pointer-events-none absolute -bottom-6 left-0 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-[-0.06em] text-ink/[0.035] lg:text-[16vw]"
      >
        {ghost}
      </motion.span>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(52rem 32rem at 82% 6%, color-mix(in srgb, var(--brand-2) var(--wash-1), transparent), transparent 66%), radial-gradient(38rem 28rem at 0% 100%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />

      <Shell className="relative">
        <div className="grid items-center gap-10 max-lg:grid-cols-1 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          <div className="flex items-start gap-5">
            <div aria-hidden className="relative mt-2 hidden h-24 w-px bg-line lg:block">
              <motion.span
                style={{ scaleY: pinned ? railScale : 1, background: `linear-gradient(180deg, ${ACCENT}, transparent)` }}
                className="absolute inset-0 block origin-top"
              />
            </div>

            <div>
              <Reveal mode="fade">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: ACCENT }}>
                  {tag}
                </span>
              </Reveal>
              <h2 className="mt-4 font-display type-head">
                <SplitText text={headline} />
              </h2>
              <Reveal delay={200} className="mt-6 max-w-xl">
                <p className="text-sm leading-relaxed text-mute lg:text-base">{body}</p>
              </Reveal>
            </div>
          </div>

          <Reveal mode="scale" delay={160}>
            <GateStage className="mx-auto w-full max-w-160" />
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
