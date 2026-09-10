"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

export type FlowStep = {
  /** the mono label on the node — one or two words, as the client writes them */
  label: string;
  /** the line under it, where the step needs explaining */
  note?: string;
};

export default function FlowRail({
  eyebrow,
  headline,
  lead,
  steps,
  className = "",
}: {
  eyebrow: string;
  headline: string;
  lead?: string;
  steps: readonly FlowStep[];
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const pinned = usePinnedMotion();
  const [lit, setLit] = useState(reduced ? steps.length : 0);

  // wide screens park the rail mid-viewport and scrub it; narrow ones ride past it
  const track = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const flow = useScroll({ target: railRef, offset: ["start 92%", "end 30%"] });

  // one stable source: useSpring attaches once and cannot be swapped
  const raw = useMotionValue(0);
  useMotionValueEvent(track.scrollYProgress, "change", (v) => {
    if (pinned) raw.set(v);
  });
  useMotionValueEvent(flow.scrollYProgress, "change", (v) => {
    if (!pinned) raw.set(v);
  });
  useEffect(() => {
    raw.set(pinned ? track.scrollYProgress.get() : flow.scrollYProgress.get());
  }, [pinned, raw, track.scrollYProgress, flow.scrollYProgress]);

  const progress = useSpring(raw, {
    stiffness: 70,
    damping: 24,
    restDelta: 0.001,
  });

  const draw = useTransform(progress, [0.03, 0.97], [0, 1]);
  const travel = useTransform(draw, [0, 1], ["0%", "100%"]);
  const pulseOpacity = useTransform(progress, [0, 0.05, 0.93, 1], [0, 1, 1, 0]);

  useMotionValueEvent(draw, "change", (p) => {
    if (reduced) return;
    setLit(Math.min(steps.length, Math.floor(p * steps.length + 0.5)));
  });

  return (
    <section
      className={`relative overflow-x-clip border-b border-line py-20 lg:py-28 ${className}`}
    >
      <Shell>
        <div ref={trackRef} className="lg:h-[240svh]">
          <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center">
            <Reveal className="max-w-3xl">
              <Eyebrow>{eyebrow}</Eyebrow>
              <h2 className="mt-5 max-w-2xl font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
                <SplitText text={headline} />
              </h2>
              {lead && (
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">
                  {lead}
                </p>
              )}
            </Reveal>

            <div ref={railRef} className="relative mt-10 lg:mt-14">
              <svg
                aria-hidden
                viewBox="0 0 100 1"
                preserveAspectRatio="none"
                className="absolute inset-x-0 top-[13px] hidden h-px w-full overflow-visible lg:block"
              >
                <defs>
                  <linearGradient id="flow-ramp" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--brand-1)" />
                    <stop offset="27%" stopColor="var(--brand-2)" />
                    <stop offset="58%" stopColor="var(--brand-3)" />
                    <stop offset="82%" stopColor="var(--brand-4)" />
                    <stop offset="100%" stopColor="var(--brand-5)" />
                  </linearGradient>
                </defs>
                {/* the unlit track the signal will cover */}
                <line
                  x1="0"
                  y1="0.5"
                  x2="100"
                  y2="0.5"
                  stroke="var(--line)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                <motion.line
                  x1="0"
                  y1="0.5"
                  x2="100"
                  y2="0.5"
                  stroke="url(#flow-ramp)"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  style={{ pathLength: reduced ? 1 : draw }}
                />
              </svg>

              {/* the travelling pulse, riding the horizontal spine */}
              {!reduced && (
                <motion.span
                  aria-hidden
                  style={{ left: travel, opacity: pulseOpacity }}
                  className="absolute top-[13px] hidden h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full lg:block"
                >
                  <span
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: "var(--brand)",
                      boxShadow:
                        "0 0 18px 4px color-mix(in srgb, var(--brand) 55%, transparent)",
                    }}
                  />
                  <span className="animate-ping-soft absolute inset-0 rounded-full bg-brand" />
                </motion.span>
              )}

              {/* the vertical spine, for the stacked layout */}
              <div
                aria-hidden
                className="absolute bottom-6 left-[13px] top-[13px] w-px bg-line lg:hidden"
              >
                <motion.div
                  className="h-full w-full origin-top"
                  style={{
                    scaleY: reduced ? 1 : draw,
                    background:
                      "linear-gradient(180deg, var(--brand-1), var(--brand-3), var(--brand-5))",
                  }}
                />
              </div>

              <ol
                className="flow-rail relative grid gap-6 lg:gap-4"
                style={{ "--flow-n": steps.length } as React.CSSProperties}
              >
                {steps.map((step, i) => {
                  const on = i < lit;
                  return (
                    <li
                      key={step.label}
                      className="relative flex gap-4 lg:block"
                    >
                      <motion.span
                        aria-hidden
                        animate={
                          reduced
                            ? undefined
                            : { scale: on ? 1 : 0.82, opacity: on ? 1 : 0.55 }
                        }
                        transition={{ duration: 0.45, ease: EASE }}
                        className="relative z-10 grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full border bg-canvas transition-colors duration-500"
                        style={{
                          borderColor: on ? "var(--brand)" : "var(--line-2)",
                          boxShadow: on
                            ? "0 0 0 5px color-mix(in srgb, var(--brand) 10%, transparent)"
                            : "none",
                        }}
                      >
                        <span
                          className="h-2 w-2 rounded-full transition-colors duration-500"
                          style={{
                            background: on ? "var(--brand)" : "var(--line-2)",
                          }}
                        />
                      </motion.span>

                      <motion.div
                        animate={
                          reduced ? undefined : { opacity: on ? 1 : 0.45 }
                        }
                        transition={{ duration: 0.5, ease: EASE }}
                        className="min-w-0 pt-[5px] lg:mt-5 lg:pt-0"
                      >
                        <span className="font-mono text-[11px] text-faint">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <p
                          className="mt-1.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors duration-500"
                          style={{ color: on ? "var(--ink)" : "var(--mute)" }}
                        >
                          {step.label}
                        </p>
                        {step.note && (
                          <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-mute lg:max-w-[22ch]">
                            {step.note}
                          </p>
                        )}
                      </motion.div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}
