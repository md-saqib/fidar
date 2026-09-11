"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { RollingValue } from "../veri5/ThreatStats";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "Is that a real customer?",
  headline: "Fraud is not inevitable. It's a design failure.",
  body: "Attackers no longer need to guess credentials. They buy them, synthesise them with AI, or bypass legacy authentication entirely — and passwords and OTPs are the breach surface they exploit.",
} as const;

const STATS = [
  {
    pre: "",
    value: "83%",
    caption: "of financial losses stem from identity fraud — most of it from compromised credentials and intercepted OTPs",
  },
  {
    pre: "Under",
    value: "60s",
    caption: "to bypass an SMS OTP, through SIM swaps, deepfakes and social engineering",
  },
  {
    pre: "Up to",
    value: "30%",
    caption: "of carts abandoned at checkout because of OTP friction",
  },
  {
    pre: "More than",
    value: "99%",
    caption: "of account takeover attempts are stopped by phishing-resistant MFA",
  },
] as const;

const rampVar = (i: number) => `var(--brand-${[1, 2, 4, 5][i]})`;

export default function DesignFailure() {
  const ref = useRef<HTMLDListElement>(null);
  const play = useInView(ref, { once: true, amount: 0.3 });
  const reduced = Boolean(useReducedMotion());

  return (
    <section className="relative overflow-hidden border-b border-line bg-canvas-2 py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(46rem 26rem at 0% 0%, color-mix(in srgb, var(--brand-1) var(--wash-2), transparent), transparent 66%), radial-gradient(40rem 24rem at 100% 100%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />

      <Shell className="relative">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
          <Reveal>
            <Eyebrow>{HEAD.eyebrow}</Eyebrow>
            <h2 className="mt-5 font-display type-head">
              <SplitText text={HEAD.headline} />
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-mute lg:text-lg">{HEAD.body}</p>
          </Reveal>

          <dl ref={ref} className="grid gap-3 sm:grid-cols-2 lg:gap-4">
            {STATS.map((s, i) => (
              <motion.div
                key={s.value}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={play || reduced ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
                className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas p-6 lg:p-7"
              >
                <dt className="sr-only">{`${s.pre} ${s.value} ${s.caption}`.trim()}</dt>
                <dd aria-hidden className="flex h-full flex-col">
                  <span className="h-4 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">{s.pre}</span>
                  <span
                    className="mt-2 font-display text-[clamp(3rem,6vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.055em]"
                    style={{ color: rampVar(i) }}
                  >
                    <RollingValue value={s.value} play={play} reduced={reduced} />
                  </span>
                  <motion.span
                    initial={reduced ? false : { scaleX: 0 }}
                    animate={play || reduced ? { scaleX: 1 } : undefined}
                    transition={{ duration: 0.9, delay: 0.5 + i * 0.1, ease: EASE }}
                    className="mt-5 block h-px w-12 origin-left"
                    style={{ background: rampVar(i) }}
                  />
                  <span className="mt-4 text-sm leading-relaxed text-mute">{s.caption}</span>
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </Shell>
    </section>
  );
}
