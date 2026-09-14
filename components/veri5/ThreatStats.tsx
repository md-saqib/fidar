"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { LineReveal } from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

/** each figure takes its own stop on the ramp, so the three read as a progression */
export type Stat = { value: string; caption: string; source?: string; ramp: number };

const STATS: readonly Stat[] = [
  {
    value: "$1.3T",
    caption: "lost globally to financial frauds every year.",
    ramp: 0,
  },
  {
    value: "85%+",
    caption: "of fraudulent verification attempts involved impersonation.",
    source: "Veriff, 2026 Fraud Report findings",
    ramp: 2,
  },
  {
    value: "2137%",
    caption: "increase in deepfake fraud attempts over the last three years.",
    source: "Signicat, The Battle Against AI-Driven Identity Fraud / press release, Feb 2025",
    ramp: 4,
  },
];

const rampVar = (i: number) => `var(--brand-${i + 1})`;

/** two full turns of the wheel, so every digit rolls rather than nudges */
const REEL = [...Array(20)].map((_, i) => i % 10);

function Digit({
  value,
  delay,
  play,
  reduced,
}: {
  value: number;
  delay: number;
  play: boolean;
  reduced: boolean;
}) {
  return (
    <span
      aria-hidden
      className="relative inline-block h-[1.05em] overflow-x-visible overflow-y-clip align-bottom tabular-nums"
    >
      {/* an invisible copy holds the column at the width of its own glyph */}
      <span className="invisible block leading-[1.05]">{value}</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{
          y: reduced || play ? `${-((10 + value) / REEL.length) * 100}%` : "0%",
        }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 2.1, delay, ease: [0.12, 0.7, 0.2, 1] }
        }
      >
        {REEL.map((d, i) => (
          <span key={i} className="block leading-[1.05]">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** rolls the digits, fades the punctuation — "$1.3T" keeps its shape throughout */
export function RollingValue({
  value,
  play,
  reduced,
}: {
  value: string;
  play: boolean;
  reduced: boolean;
}) {
  let digitIndex = -1;

  return (
    <span className="inline-flex items-end">
      <span className="sr-only">{value}</span>
      {value.split("").map((char, i) => {
        if (char >= "0" && char <= "9") {
          digitIndex += 1;
          return (
            <Digit
              key={i}
              value={Number(char)}
              delay={0.12 + digitIndex * 0.09}
              play={play}
              reduced={reduced}
            />
          );
        }
        return (
          <motion.span
            key={i}
            aria-hidden
            className="inline-block leading-[1.05]"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={play || reduced ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.05, ease: EASE }}
          >
            {char === " " ? " " : char}
          </motion.span>
        );
      })}
    </span>
  );
}

export default function ThreatStats({
  eyebrow = "The scale of the problem",
  headline,
  stats = STATS,
}: {
  eyebrow?: string;
  headline?: string;
  stats?: readonly Stat[];
}) {
  const ref = useRef<HTMLElement>(null);
  const play = useInView(ref, { once: true, amount: 0.3 });
  const reduced = Boolean(useReducedMotion());

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-b border-line bg-canvas-2"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(46rem 26rem at 12% -10%, color-mix(in srgb, var(--brand-1) var(--wash-1), transparent), transparent 66%), radial-gradient(40rem 24rem at 92% 110%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />

      <Shell className="relative py-20 lg:py-28">
        <Reveal>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>

        {headline && (
          <h2 className="mt-5 max-w-3xl font-display type-head">
            <LineReveal text={headline} className="brand-text whitespace-pre-line" />
          </h2>
        )}

        <dl className={`grid sm:grid-cols-3 ${headline ? "mt-12 lg:mt-16" : "mt-10 lg:mt-12"}`}>
          {stats.map((stat, i) => (
            <div
              key={stat.value}
              className={`relative py-9 sm:px-7 sm:py-0 sm:first:pl-0 sm:last:pr-0 ${
                i > 0
                  ? "before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-line sm:before:inset-x-auto sm:before:bottom-1 sm:before:left-0 sm:before:top-1 sm:before:h-auto sm:before:w-px"
                  : ""
              }`}
            >
              <dt className="sr-only">{stat.caption}</dt>
              <dd>
                <motion.div
                  initial={reduced ? false : { opacity: 0 }}
                  animate={play || reduced ? { opacity: 1 } : {}}
                  transition={{ duration: 0.5, delay: i * 0.12 }}
                  className="font-display text-[clamp(3rem,7vw,5rem)] font-extrabold leading-[1.05] tracking-[-0.055em]"
                  style={{ color: rampVar(stat.ramp) }}
                >
                  <RollingValue value={stat.value} play={play} reduced={reduced} />
                </motion.div>

                <motion.span
                  aria-hidden
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={play || reduced ? { scaleX: 1 } : {}}
                  transition={{ duration: 0.9, delay: 0.5 + i * 0.12, ease: EASE }}
                  className="mt-6 block h-px w-14 origin-left"
                  style={{ background: rampVar(stat.ramp) }}
                />

                <motion.p
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={play || reduced ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, delay: 0.62 + i * 0.12, ease: EASE }}
                  className="mt-5 max-w-md whitespace-pre-line text-sm leading-relaxed text-ink lg:text-[15px]"
                >
                  {stat.caption}
                </motion.p>
              </dd>

              {stat.source && (
                <motion.dd
                  initial={reduced ? false : { opacity: 0 }}
                  animate={play || reduced ? { opacity: 1 } : {}}
                  transition={{ duration: 0.8, delay: 0.8 + i * 0.12, ease: EASE }}
                  className="mt-4 max-w-md font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-faint"
                >
                  Source · <span className="whitespace-pre-line normal-case tracking-normal">{stat.source}</span>
                </motion.dd>
              )}
            </div>
          ))}
        </dl>
      </Shell>
    </section>
  );
}

/** local so the eyebrow can fade in without pulling the whole Reveal API */
function Reveal({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
