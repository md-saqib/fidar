"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import Pinned from "../motion/Pinned";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "Post-quantum readiness",
  headline: "Data stolen today will be decrypted tomorrow.",
  lead: "RSA and ECC are mathematically vulnerable to quantum algorithms, and encrypted identity data is already being harvested to read later. Fidar's core is algorithm-agile, so the cryptography can move before the deadline does.",
} as const;

// where each event sits on the time axis, 0 → 1
const MARKS = { capture: 0.04, migrate: 0.36, qday: 0.64, after: 0.9 } as const;

const AXIS = [
  { at: MARKS.capture, label: "Today" },
  { at: MARKS.migrate, label: "Migrate" },
  { at: MARKS.qday, label: "Q-day" },
  { at: MARKS.after, label: "Later" },
] as const;

const STEPS = [
  {
    label: "Harvest",
    title: "Captured today",
    body: "Encrypted identity data, credentials and sessions are intercepted and stored. Nothing can read them — yet.",
  },
  {
    label: "Migrate",
    title: "Fidar moves first",
    body: "The algorithm-agile core evolves its cryptography toward post-quantum standards, without identity re-platforming.",
  },
  {
    label: "Q-day",
    title: "RSA and ECC fall",
    body: "Quantum algorithms break the maths classical identity rests on. Everything harvested under it opens.",
  },
  {
    label: "After",
    title: "Stolen stays worthless",
    body: "Device-bound identities with post-quantum signatures give attackers nothing actionable — then or now.",
  },
] as const;

const phaseOf = (v: number) => [MARKS.capture, MARKS.migrate, MARKS.qday, MARKS.after].filter((m) => v >= m).length;

export default function QuantumTimeline() {
  const pinned = usePinnedMotion();

  return (
    <section className="relative border-b border-line">
      {pinned ? (
        <Pinned length="340vh">{(progress) => <Scrubbed progress={progress} />}</Pinned>
      ) : (
        <Played />
      )}
    </section>
  );
}

function Scrubbed({ progress }: { progress: MotionValue<number> }) {
  // a little dwell at each end, so the first and last states can be read
  const t = useTransform(progress, [0.06, 0.86], [0, 1], { clamp: true });
  return <Stage t={t} compact />;
}

/** below the pin gate the timeline runs once on its own when it arrives */
function Played() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const t = useMotionValue(0);

  useEffect(() => {
    if (reduced) {
      t.set(1);
      return;
    }
    if (!inView) return;
    const run = animate(t, 1, { duration: 7, ease: "linear" });
    return () => run.stop();
  }, [inView, reduced, t]);

  return (
    <div ref={ref}>
      <Stage t={t} compact={false} />
    </div>
  );
}

function Stage({ t, compact }: { t: MotionValue<number>; compact: boolean }) {
  const [phase, setPhase] = useState(() => phaseOf(t.get()));
  useMotionValueEvent(t, "change", (v) => setPhase(phaseOf(v)));
  const step = Math.max(0, phase - 1);

  return (
    <div className="relative w-full overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50rem 30rem at 85% 20%, color-mix(in srgb, var(--brand-2) var(--wash-2), transparent), transparent 66%)",
        }}
      />

      <Shell
        className={`relative grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 ${
          compact ? "py-[clamp(3rem,7svh,5rem)]" : "py-20"
        }`}
      >
        <div>
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
          <h2
            className="mt-5 font-display leading-[1.06] tracking-[-0.04em]"
            style={{ fontSize: compact ? "clamp(1.6rem, min(2.8vw, 5svh), 2.5rem)" : "var(--text-head)" }}
          >
            <SplitText text={HEAD.headline} />
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-mute">{HEAD.lead}</p>

          <ol className={`space-y-1 ${compact ? "mt-[clamp(1.5rem,4svh,2.5rem)]" : "mt-10"}`}>
            {STEPS.map((s, i) => {
              const on = i === step;
              const past = i < step;
              return (
                <li key={s.label} className="relative border-t border-line py-3 first:border-t-0">
                  <div className="flex items-baseline gap-4">
                    <span
                      className="w-16 shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-500"
                      style={{ color: on ? "var(--brand)" : past ? "var(--mute)" : "var(--faint)" }}
                    >
                      {s.label}
                    </span>
                    <span
                      className="font-display text-base font-bold tracking-[-0.02em] transition-colors duration-500"
                      style={{ color: on || past ? "var(--ink)" : "var(--faint)" }}
                    >
                      {s.title}
                    </span>
                  </div>
                  {/* only the pinned stage has the scroll room to open one step at a time */}
                  <motion.p
                    initial={false}
                    animate={{ height: on || !compact ? "auto" : 0, opacity: on || !compact ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="overflow-hidden pl-20 text-sm leading-relaxed text-mute"
                  >
                    <span className="block pt-1.5">{s.body}</span>
                  </motion.p>
                </li>
              );
            })}
          </ol>
        </div>

        <Board t={t} phase={phase} />
      </Shell>
    </div>
  );
}

function Board({ t, phase }: { t: MotionValue<number>; phase: number }) {
  const cursor = useTransform(t, (v) => `${v * 100}%`);
  const broken = phase >= 3;

  return (
    <div className="relative rounded-[clamp(1.25rem,2.4vw,1.75rem)] border border-line bg-canvas-2 p-5 sm:p-7 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Harvest now, decrypt later</span>
        <span
          className="rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-500"
          style={{
            borderColor: broken ? "color-mix(in srgb, var(--danger) 45%, transparent)" : "var(--line-2)",
            color: broken ? "var(--danger)" : "var(--mute)",
          }}
        >
          {broken ? "Quantum-capable adversary" : "Classical adversary"}
        </span>
      </div>

      <div className="relative mt-8 pb-8">
        <Lane
          name="Classical identity"
          sub="RSA · ECC"
          t={t}
          track={`linear-gradient(90deg, var(--faint) 0%, var(--faint) ${MARKS.qday * 100}%, var(--danger) ${MARKS.qday * 100}%, var(--danger) 100%)`}
          status={
            broken
              ? { text: "Decrypted", color: "var(--danger)" }
              : { text: "Encrypted", color: "var(--mute)" }
          }
          nodes={[
            { at: MARKS.capture, kind: "lock", on: phase >= 1, tone: "var(--mute)" },
            { at: MARKS.qday, kind: "open", on: phase >= 3, tone: "var(--danger)" },
          ]}
        />

        <div className="h-8" />

        <Lane
          name="Fidar"
          sub="Algorithm-agile core"
          t={t}
          track={`linear-gradient(90deg, var(--faint) 0%, var(--faint) ${MARKS.migrate * 100}%, var(--brand-1) ${MARKS.migrate * 100}%, var(--brand-4) ${MARKS.qday * 100}%, var(--verify) ${MARKS.qday * 100}%, var(--verify) 100%)`}
          status={
            broken
              ? { text: "Still sealed", color: "var(--verify)" }
              : phase >= 2
                ? { text: "Re-keyed · post-quantum", color: "var(--brand)" }
                : { text: "Encrypted", color: "var(--mute)" }
          }
          nodes={[
            { at: MARKS.capture, kind: "lock", on: phase >= 1, tone: "var(--mute)" },
            { at: MARKS.migrate, kind: "swap", on: phase >= 2, tone: "var(--brand)" },
            { at: MARKS.qday, kind: "shield", on: phase >= 3, tone: "var(--verify)" },
          ]}
        />

        {/* the moving present, drawn across both lanes */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-8 top-9">
          <motion.span className="absolute inset-y-0 w-px bg-ink/30" style={{ left: cursor }}>
            <span className="absolute -left-[3px] -top-1 h-[7px] w-[7px] rounded-full bg-ink" />
          </motion.span>
        </div>

        <div aria-hidden className="absolute inset-x-0 bottom-0 h-5">
          {AXIS.map((a) => (
            <span
              key={a.label}
              className="absolute -translate-x-1/2 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.16em] text-faint sm:text-[10px]"
              style={{ left: `${a.at * 100}%` }}
            >
              {a.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

type Node = { at: number; kind: "lock" | "open" | "swap" | "shield"; on: boolean; tone: string };

function Lane({
  name,
  sub,
  t,
  track,
  status,
  nodes,
}: {
  name: string;
  sub: string;
  t: MotionValue<number>;
  track: string;
  status: { text: string; color: string };
  nodes: readonly Node[];
}) {
  const clip = useTransform(t, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="flex items-baseline gap-2.5">
          <span className="font-display text-base font-bold capitalize tracking-[-0.02em]">{name}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">{sub}</span>
        </span>
        <span
          aria-live="polite"
          className="font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-500"
          style={{ color: status.color }}
        >
          {status.text}
        </span>
      </div>

      <div className="relative mt-4 h-9">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
        <motion.span
          aria-hidden
          className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full"
          style={{ background: track, clipPath: clip }}
        />
        {nodes.map((n) => (
          <span
            key={n.at + n.kind}
            aria-hidden
            className="absolute top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-canvas-2 transition-colors duration-500"
            style={{ left: `${n.at * 100}%`, borderColor: n.on ? n.tone : "var(--line-2)", color: n.on ? n.tone : "var(--faint)" }}
          >
            <Glyph kind={n.kind} on={n.on} />
          </span>
        ))}
      </div>
    </div>
  );
}

function Glyph({ kind, on }: { kind: Node["kind"]; on: boolean }) {
  if (kind === "swap") {
    return (
      <motion.svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" animate={{ rotate: on ? 180 : 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <path d="M3 6h9l-2.5-2.5M13 10H4l2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
    );
  }
  if (kind === "shield") {
    return (
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
        <path d="M8 1.8 3 3.7v3.8c0 3.1 2.1 5.5 5 6.4 2.9-.9 5-3.3 5-6.4V3.7L8 1.8Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
        <motion.path
          d="m5.8 8 1.6 1.6 3-3.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: on ? 1 : 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      </svg>
    );
  }
  // the shackle lifts when the lock is broken
  const open = kind === "open" && on;
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
      <motion.path
        d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        initial={false}
        animate={{ y: open ? -2.2 : 0, rotate: open ? -18 : 0 }}
        style={{ originX: "70%", originY: "100%" }}
        transition={{ duration: 0.5, ease: EASE }}
      />
      <rect x="3.6" y="7" width="8.8" height="6.6" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
