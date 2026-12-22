"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import ShaderCanvas from "../motion/ShaderCanvas";
import { GATE } from "./gateShaders";

const EASE = [0.16, 1, 0.3, 1] as const;
const DWELL = 4.5;

const SIGNALS = [
  { key: "Identity", sub: "SSO + MFA" },
  { key: "Posture", sub: "Patch · AV · disk" },
  { key: "Location", sub: "Network · geo" },
  { key: "Time", sub: "Access window" },
] as const;

const SOURCES = [
  { label: "Employee", y: 25 },
  { label: "Vendor", y: 50 },
  { label: "Contractor", y: 75 },
] as const;

// lanes line up with laneY() in the shader; more sensitive applications need more signals
const LANES = [
  { label: "SaaS", y: 23, needs: [0] },
  { label: "Legacy", y: 41, needs: [0, 1] },
  { label: "RDP · SSH", y: 59, needs: [0, 1, 2] },
  { label: "OT", y: 77, needs: [0, 1, 2, 3] },
] as const;

const SCENARIO: { signals: boolean[]; note: string }[] = [
  { signals: [true, true, true, true], note: "Every signal verified · all four lanes open" },
  { signals: [true, false, true, true], note: "Patch posture failed · sessions beyond SaaS closed" },
  { signals: [true, true, true, true], note: "Device remediated · access restored, no ticket raised" },
  { signals: [true, true, false, true], note: "Unrecognised network · RDP, SSH and OT held" },
  { signals: [true, true, true, false], note: "Outside the maintenance window · OT held" },
  { signals: [false, true, true, true], note: "Identity unverified · nothing reaches an application" },
];

type Decision = { id: number; source: string; lane: string; ok: boolean; reason: string };

export default function GateStage({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: "160px" });
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState<boolean[] | null>(null);
  const [held, setHeld] = useState(false);
  const signals = manual ?? SCENARIO[step].signals;

  const open = useMemo(() => LANES.map((l) => l.needs.every((s) => signals[s])), [signals]);
  const modeRef = useRef(15);
  modeRef.current = open.reduce((m, o, j) => m + (o ? 1 << j : 0), 0);

  const [last, setLast] = useState<Decision | null>(null);
  const [tally, setTally] = useState({ allowed: 1204, denied: 87 });
  const openRef = useRef(open);
  const signalsRef = useRef(signals);
  openRef.current = open;
  signalsRef.current = signals;

  useEffect(() => {
    if (reduced || !inView) return;
    let n = 0;
    const id = window.setInterval(() => {
      const lane = Math.floor(Math.random() * LANES.length);
      const source = SOURCES[Math.floor(Math.random() * SOURCES.length)].label;
      const ok = openRef.current[lane];
      const missing = LANES[lane].needs.find((s) => !signalsRef.current[s]);
      const reason = ok ? "policy · allow" : `${SIGNALS[missing ?? 0].key} failed`;
      n += 1;
      setLast({ id: n, source, lane: LANES[lane].label, ok, reason });
      setTally((t) => (ok ? { ...t, allowed: t.allowed + 1 } : { ...t, denied: t.denied + 1 }));
    }, 1300);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  const toggle = (i: number) =>
    setManual((m) => {
      const next = [...(m ?? SCENARIO[step].signals)];
      next[i] = !next[i];
      return next;
    });

  const note = manual
    ? `Your policy · ${open.filter(Boolean).length} of 4 lanes open`
    : SCENARIO[step].note;

  return (
    <div
      ref={rootRef}
      className={`@container relative ${className}`}
      style={{ width: "min(100%, calc(var(--hero-room) - 6.75rem))" }}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <div className="relative aspect-square">
        <ShaderCanvas frag={GATE} modeRef={modeRef} className="absolute inset-0 h-full w-full" />

        <span className="pointer-events-none absolute left-1/2 top-[11.5%] -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.24em] text-ink">
          Ident<span className="brand-text">i5</span>
        </span>

        {/* the decision the gate just made */}
        <ol aria-live="polite" className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center gap-1">
          <AnimatePresence initial={false}>
            {last && (
              <motion.li
                key={last.id}
                initial={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 8, position: "absolute" }}
                transition={{ duration: 0.35, ease: EASE }}
                className="flex items-center gap-2 whitespace-nowrap rounded-full border bg-canvas/80 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] backdrop-blur-md"
                style={{ borderColor: `color-mix(in srgb, ${last.ok ? "var(--verify)" : "var(--danger)"} 45%, var(--line))` }}
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: last.ok ? "var(--verify)" : "var(--danger)" }} />
                <span className="text-ink">
                  {last.source} → {last.lane}
                </span>
                <span style={{ color: last.ok ? "var(--verify)" : "var(--danger)" }}>{last.ok ? "Allowed" : "Denied"}</span>
                <span className="hidden text-faint sm:inline">· {last.reason}</span>
              </motion.li>
            )}
          </AnimatePresence>
        </ol>

        {SOURCES.map((s) => (
          <span
            key={s.label}
            className="pointer-events-none absolute left-[11%] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-line bg-canvas/75 px-2 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink backdrop-blur-[3px] sm:px-2.5 sm:text-[9px]"
            style={{ top: `${s.y}%` }}
          >
            {s.label}
          </span>
        ))}

        {LANES.map((l, j) => (
          <motion.span
            key={l.label}
            initial={false}
            animate={{ opacity: open[j] ? 1 : 0.78 }}
            title={`Needs ${l.needs.map((s) => SIGNALS[s].key.toLowerCase()).join(" + ")}`}
            className="absolute left-[89%] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg border bg-canvas/75 px-2 py-1.5 text-center font-mono text-[8px] uppercase tracking-[0.12em] backdrop-blur-[3px] transition-colors duration-500 sm:px-2.5 sm:text-[9px]"
            style={{
              top: `${l.y}%`,
              borderColor: open[j] ? "color-mix(in srgb, var(--verify) 45%, var(--line))" : "color-mix(in srgb, var(--danger) 55%, var(--line))",
            }}
          >
            <span className="block text-ink">{l.label}</span>
            <span className="mt-0.5 block text-[7.5px] tracking-[0.16em]" style={{ color: open[j] ? "var(--verify)" : "var(--danger)" }}>
              {open[j] ? "Open" : "Held"}
            </span>
          </motion.span>
        ))}

        <span className="pointer-events-none absolute bottom-[3%] left-[4%] font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
          Allowed <span className="tabular-nums text-ink">{tally.allowed.toLocaleString("en-US")}</span>
        </span>
        <span className="pointer-events-none absolute bottom-[3%] right-[4%] font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
          Denied <span className="tabular-nums text-ink">{tally.denied.toLocaleString("en-US")}</span>
        </span>
      </div>

      {/* the signals the policy weighs — set them yourself, or let the scenarios run */}
      <div className="mt-3 grid grid-cols-2 gap-2 @xs:grid-cols-4">
        {SIGNALS.map((s, i) => {
          const on = signals[i];
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(i)}
              className="group flex flex-col-reverse items-start gap-1.5 rounded-xl border px-2.5 py-2 text-left transition-colors duration-300 hover:bg-panel @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-2 @xl:px-3 @xl:py-2.5"
              style={{ borderColor: on ? "var(--line-2)" : "color-mix(in srgb, var(--danger) 50%, var(--line))" }}
            >
              <span className="min-w-0">
                <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-ink @xl:text-[10px]">{s.key}</span>
                <span className="mt-0.5 hidden truncate text-[11px] text-faint @xl:block">{s.sub}</span>
              </span>
              <span
                aria-hidden
                className="relative h-4 w-7 shrink-0 rounded-full border transition-colors duration-300"
                style={{
                  background: on ? "color-mix(in srgb, var(--verify) 22%, transparent)" : "color-mix(in srgb, var(--danger) 14%, transparent)",
                  borderColor: on ? "color-mix(in srgb, var(--verify) 60%, transparent)" : "color-mix(in srgb, var(--danger) 60%, transparent)",
                }}
              >
                <motion.span
                  initial={false}
                  animate={{ x: on ? 12 : 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  className="absolute top-px h-3 w-3 rounded-full"
                  style={{ background: on ? "var(--verify)" : "var(--danger)" }}
                />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={note}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="text-center font-mono text-[10px] uppercase tracking-[0.14em] text-mute"
          >
            {note}
          </motion.p>
        </AnimatePresence>
        {manual ? (
          <button
            type="button"
            onClick={() => setManual(null)}
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Replay scenarios
          </button>
        ) : (
          !reduced && (
            <span aria-hidden className="relative block h-px w-16 overflow-hidden bg-line">
              <span
                key={step}
                className="animate-fill-x absolute inset-0"
                style={
                  {
                    background: "var(--brand-gradient)",
                    "--fill-duration": `${DWELL}s`,
                    animationPlayState: held || !inView ? "paused" : "running",
                  } as React.CSSProperties
                }
                onAnimationEnd={() => setStep((s) => (s + 1) % SCENARIO.length)}
              />
            </span>
          )
        )}
      </div>
    </div>
  );
}
