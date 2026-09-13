"use client";

import { motion, useReducedMotion } from "motion/react";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const SHIFTS = [
  {
    num: "01",
    label: "Identity",
    title: "Who acts",
    steps: ["Employees and customers logging in", "Machines, APIs and workloads", "Agents delegating to other agents"],
    takeaway: "Every actor needs a verifiable identity and owner.",
    color: "var(--brand-1)",
  },
  {
    num: "02",
    label: "Authority",
    title: "How authority flows",
    steps: ["One login, one role", "Sessions, tokens and standing keys", "Authority passing across delegation chains"],
    takeaway: "Permissions must remain bounded and traceable to their source.",
    color: "var(--brand-3)",
  },
  {
    num: "03",
    label: "Resilience",
    title: "What attacks look like",
    steps: ["Stolen passwords", "Deepfakes and synthetic identities", "Machine-speed attacks and future quantum threats"],
    takeaway: "Controls must operate at runtime. Cryptography must evolve.",
    color: "var(--brand-5)",
  },
];

export default function ThreeShifts() {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-line bg-canvas-2 py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(44rem 26rem at 100% 0%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 66%), radial-gradient(40rem 24rem at 0% 100%, color-mix(in srgb, var(--brand-1) var(--wash-2), transparent), transparent 64%)",
        }}
      />

      <Shell className="relative">
        <Reveal className="max-w-3xl">
          <Eyebrow>What is coming</Eyebrow>
          <h2 className="mt-5 font-display type-head">
            <SplitText text={"Three shifts are about to \noutgrow the foundations."} />
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">
            Each one changes an assumption that identity and security were built on.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-3 lg:grid-cols-3 lg:gap-4" style={{ perspective: "1400px" }}>
          {SHIFTS.map((s, si) => (
            <motion.div
              key={s.num}
              initial={reduced ? false : { opacity: 0, y: 40, rotateX: -12 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: si * 0.1, ease: EASE }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <DepthCard
                glow={s.color}
                intensity={4}
                lift={12}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas transition-colors duration-500 hover:border-line-2"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px"
                  style={{ background: `linear-gradient(90deg, transparent, ${s.color}, transparent)` }}
                />

                <div className="relative p-6 lg:p-7">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: s.color }}>
                    {s.num} / {s.label}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-bold tracking-[-0.035em] lg:text-[1.75rem]">{s.title}</h3>

                  <ol className="relative mt-8">
                    <span aria-hidden className="absolute bottom-3 left-[5px] top-3 w-px bg-line" />
                    <motion.span
                      aria-hidden
                      initial={reduced ? false : { scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ duration: 1.2, delay: 0.3 + si * 0.1, ease: EASE }}
                      className="absolute bottom-3 left-[5px] top-3 w-px origin-top"
                      style={{ background: `linear-gradient(180deg, var(--line-2), ${s.color})` }}
                    />

                    {s.steps.map((step, i) => {
                      const next = i === s.steps.length - 1;
                      return (
                        <motion.li
                          key={step}
                          initial={reduced ? false : { opacity: 0, x: -8 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.6 }}
                          transition={{ duration: 0.6, delay: 0.4 + si * 0.1 + i * 0.22, ease: EASE }}
                          className="relative flex gap-4 py-2.5 pl-7"
                        >
                          <span className="absolute left-0 top-[1.05rem] flex h-[11px] w-[11px] items-center justify-center">
                            {next && !reduced && (
                              <span className="animate-ping-soft absolute inset-0 rounded-full" style={{ background: s.color }} />
                            )}
                            <span
                              aria-hidden
                              className="relative h-[11px] w-[11px] rounded-full border"
                              style={{
                                borderColor: next ? s.color : "var(--line-2)",
                                background: next ? s.color : "var(--canvas)",
                              }}
                            />
                          </span>
                          <span
                            className={
                              next
                                ? "font-display text-lg font-medium leading-snug tracking-[-0.02em] text-ink"
                                : "text-[15px] leading-relaxed text-mute"
                            }
                          >
                            {step}
                          </span>
                        </motion.li>
                      );
                    })}
                  </ol>
                </div>

                <div className="relative mt-auto border-t border-line bg-panel px-6 py-5 lg:px-7">
                  <p className="text-sm leading-relaxed text-ink">{s.takeaway}</p>
                </div>
              </DepthCard>
            </motion.div>
          ))}
        </div>

        <Reveal delay={150} className="mt-4 lg:mt-5">
          <div className="relative overflow-hidden rounded-2xl border border-line bg-canvas px-6 py-7 lg:px-10 lg:py-9">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(60% 160% at 50% 100%, color-mix(in srgb, var(--brand-3) calc(12% * var(--bloom) + 5%), transparent), transparent 70%)",
              }}
            />
            <div className="relative flex flex-col items-center gap-5 text-center lg:flex-row lg:justify-center lg:gap-8">
              <ConnectedMark reduced={Boolean(reduced)} />
              <p className="font-display text-[clamp(1.25rem,2.2vw,1.9rem)] leading-snug tracking-[-0.03em] text-ink">
                As autonomy grows, <span className="brand-text font-medium">identity, authority and accountability</span> must
                stay connected.
              </p>
            </div>
          </div>
        </Reveal>
      </Shell>
    </section>
  );
}

function ConnectedMark({ reduced }: { reduced: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 64 28" className="h-7 w-16 shrink-0" fill="none">
      <path d="M8 14h48" stroke="var(--line-2)" strokeWidth="1.2" />
      <path
        d="M8 14h48"
        stroke="url(#why-connected)"
        strokeWidth="1.6"
        className={reduced ? undefined : "animate-flow"}
      />
      <defs>
        <linearGradient id="why-connected" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="56" y2="0">
          <stop offset="0%" stopColor="var(--brand-1)" />
          <stop offset="50%" stopColor="var(--brand-3)" />
          <stop offset="100%" stopColor="var(--brand-5)" />
        </linearGradient>
      </defs>
      {[8, 32, 56].map((cx, i) => (
        <circle key={cx} cx={cx} cy="14" r="4.5" fill="var(--canvas)" stroke={`var(--brand-${[1, 3, 5][i]})`} strokeWidth="1.6" />
      ))}
    </svg>
  );
}
