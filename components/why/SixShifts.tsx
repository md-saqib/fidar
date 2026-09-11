"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "Six reasons",
  headline: "What changes when trust is built into the architecture.",
  lead: "Each reason is a shift away from an assumption the old model made quietly — and the reason most breaches still work.",
} as const;

const SHIFTS = [
  {
    title: "Cryptographic by design",
    from: "A static credential or network location",
    to: "Verifiable identity and cryptographic proof",
    body: "Trust begins with verifiable identity and cryptographic proof, not a static credential or network location.",
  },
  {
    title: "Human + customer + AI",
    from: "A separate stack for each audience",
    to: "One architecture for workforce, customers and agents",
    body: "A shared architecture spans workforce identities, customer trust, application access and autonomous agents.",
  },
  {
    title: "Runtime enforcement",
    from: "Checked once, at login",
    to: "Decided when access or action occurs",
    body: "Move beyond provisioning and login to decisions made when access or action actually occurs.",
  },
  {
    title: "Action-level accountability",
    from: "Who logged in",
    to: "Who acted, and under what authority",
    body: "Know not only who logged in, but who or what performed a consequential action and under what authority.",
  },
  {
    title: "Regulated-industry DNA",
    from: "Assurance added for the audit",
    to: "Built where assurance is mandatory",
    body: "Designed around environments where identity assurance, fraud, auditability and operational resilience matter.",
  },
  {
    title: "Algorithm agility",
    from: "Cryptography fixed at install",
    to: "Cryptography that evolves without re-platforming",
    body: "Build identity and authentication so cryptography can evolve toward post-quantum standards without re-platforming.",
  },
] as const;

const rampVar = (i: number) => `var(--brand-${Math.min(5, Math.round(1 + (i / (SHIFTS.length - 1)) * 4))})`;

function Row({ shift, i, reduced }: { shift: (typeof SHIFTS)[number]; i: number; reduced: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  // turns over as the row crosses the middle of the screen, not the moment it peeks in
  const seen = useInView(ref, { once: true, margin: "0px 0px -42% 0px" });
  const on = seen || reduced;

  return (
    <li ref={ref} className="relative grid gap-5 border-b border-line py-8 lg:grid-cols-[4rem_minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 lg:py-10">
      <span
        className="font-mono text-[11px] transition-colors duration-700"
        style={{ color: on ? rampVar(i) : "var(--faint)" }}
      >
        {String(i + 1).padStart(2, "0")}
      </span>

      <div>
        <h3 className="font-display text-xl font-bold tracking-[-0.03em] lg:text-2xl">{shift.title}</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-mute">{shift.body}</p>
      </div>

      <div className="relative">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">From</p>
        <p className="relative mt-2 inline-block text-base leading-snug lg:text-lg">
          <span className={`transition-colors duration-700 ${on ? "text-faint" : "text-mute"}`}>{shift.from}</span>
          <motion.span
            aria-hidden
            initial={reduced ? false : { scaleX: 0 }}
            animate={on ? { scaleX: 1 } : undefined}
            transition={{ duration: 0.6, ease: EASE }}
            className="absolute inset-x-0 top-[55%] h-px origin-left bg-danger"
          />
        </p>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">To</p>
        <motion.p
          initial={reduced ? false : { opacity: 0, x: -10 }}
          animate={on ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
          className="mt-2 font-display text-[clamp(1.25rem,2.1vw,1.75rem)] leading-[1.15] tracking-[-0.035em]"
        >
          <span className="brand-text">{shift.to}</span>
        </motion.p>
      </div>
    </li>
  );
}

export default function SixShifts() {
  const reduced = Boolean(useReducedMotion());

  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <Reveal className="max-w-3xl">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-display type-head">
            <SplitText text={HEAD.headline} />
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">{HEAD.lead}</p>
        </Reveal>

        <ol className="mt-12 border-t border-line">
          {SHIFTS.map((s, i) => (
            <Row key={s.title} shift={s} i={i} reduced={reduced} />
          ))}
        </ol>
      </Shell>
    </section>
  );
}
