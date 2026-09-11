"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import ShaderCanvas from "../motion/ShaderCanvas";
import { IDENTITY } from "./shaders";

const EASE = [0.16, 1, 0.3, 1] as const;
const DWELL = 6;

type Status = "new" | "on" | "revoked" | "off";

const PHASES = [
  { label: "Joiner", role: "Finance analyst", badge: "PROVISIONED", event: "Joined Finance · 4 entitlements provisioned by role" },
  { label: "Mover", role: "Treasury analyst", badge: "RE-SCOPED", event: "Moved to Treasury · 2 granted, 2 withdrawn automatically" },
  { label: "Leaver", role: "Offboarded", badge: "REVOKED", event: "Leaver event · all access withdrawn, evidence recorded" },
] as const;

// each entitlement's state and its reason, per lifecycle phase
const GRANTS: { app: string; x: number; y: number; phases: [Status, string][] }[] = [
  { app: "SSO · Email", x: 15, y: 29, phases: [["new", "Role · Finance analyst"], ["on", "Role · baseline workforce"], ["revoked", "Leaver event · same minute"]] },
  { app: "ERP · Read", x: 50, y: 9, phases: [["new", "Role · Finance analyst"], ["on", "Role · Treasury analyst"], ["revoked", "Leaver event · same minute"]] },
  { app: "Payments · Approve", x: 85, y: 29, phases: [["new", "Approved · Finance manager"], ["revoked", "SoD conflict · Treasury sign"], ["off", "No longer held"]] },
  { app: "Treasury · Sign", x: 85, y: 71, phases: [["off", "Not part of the role"], ["new", "Approved · CFO · 90-day review"], ["revoked", "Leaver event · same minute"]] },
  { app: "Core banking · Read", x: 50, y: 91, phases: [["off", "Not part of the role"], ["new", "Role · Treasury analyst"], ["revoked", "Leaver event · same minute"]] },
  { app: "Vendor portal", x: 15, y: 71, phases: [["new", "Time-bound · 30 days"], ["revoked", "Time-bound access expired"], ["off", "No longer held"]] },
];

const STATUS_LABEL: Record<Status, string> = { new: "Granted", on: "Active", revoked: "Revoked", off: "No access" };
const STATUS_COLOR: Record<Status, string> = { new: "var(--verify)", on: "var(--mute)", revoked: "var(--danger)", off: "var(--faint)" };

export default function AccessOrbit({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [held, setHeld] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);

  // the shader reads these every frame: how resolved the identity is, and which phase it is in
  const coherence = useMotionValue(0.15);
  const mode = useMotionValue(0);
  const coherenceRef = useRef(0.15);
  const modeRef = useRef(0);
  useMotionValueEvent(coherence, "change", (v) => (coherenceRef.current = v));
  useMotionValueEvent(mode, "change", (v) => (modeRef.current = v));

  useEffect(() => {
    if (reduced) {
      coherence.set(phase === 2 ? 0.2 : 1);
      mode.set(phase);
      return;
    }
    const target = [[0.15, 1], [1, 0.5, 1], [1, 0.1]][phase];
    const c = animate(coherence, target, { duration: phase === 1 ? 1.8 : 1.6, ease: "easeInOut" });
    // leaving the leaver, the whorl re-forms rather than spinning back through the mover
    if (phase === 0) mode.set(0);
    const m = animate(mode, phase, { duration: 1.2, ease: EASE });
    return () => {
      c.stop();
      m.stop();
    };
  }, [phase, reduced, coherence, mode]);

  // the ring leans toward the pointer
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 80, damping: 18 });
  const sy = useSpring(py, { stiffness: 80, damping: 18 });
  const tiltX = useTransform(sy, (v) => v * -6);
  const tiltY = useTransform(sx, (v) => v * 6);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  const current = PHASES[phase];
  const shown = focus === null ? null : GRANTS[focus];

  return (
    <div
      className={`relative ${className}`}
      style={{ width: "min(100%, calc(var(--hero-room) - 5.5rem))" }}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => {
        setHeld(false);
        setFocus(null);
        px.set(0);
        py.set(0);
      }}
      onPointerMove={onMove}
    >
      <motion.div className="relative aspect-square" style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1200 }}>
        <ShaderCanvas frag={IDENTITY} progressRef={coherenceRef} modeRef={modeRef} className="absolute inset-0 h-full w-full" />

        <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block">
          <defs>
            <linearGradient id="access-ramp" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--brand-1)" />
              <stop offset="100%" stopColor="var(--brand-5)" />
            </linearGradient>
          </defs>
          {GRANTS.map((g, i) => {
            const [status] = g.phases[phase];
            const live = status === "new" || status === "on";
            const d = `M50 50 L${g.x} ${g.y}`;
            return (
              <g key={g.app}>
                <path d={d} stroke="var(--line)" strokeWidth="0.25" strokeDasharray="0.6 1.2" />
                <motion.path
                  d={d}
                  stroke={status === "revoked" ? "var(--danger)" : "url(#access-ramp)"}
                  strokeWidth={focus === i ? 0.7 : 0.4}
                  strokeLinecap="round"
                  initial={false}
                  animate={{ pathLength: live ? 1 : 0, opacity: live ? 1 : 0 }}
                  transition={{ duration: live ? 0.9 : 1.2, delay: live ? 0.15 + i * 0.07 : 0, ease: EASE }}
                />
                {live && !reduced && (
                  <motion.circle
                    r="0.7"
                    fill="var(--brand)"
                    initial={{ cx: 50, cy: 50, opacity: 0 }}
                    animate={{ cx: [50, g.x], cy: [50, g.y], opacity: [0, 1, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 0.6 + i * 0.35, delay: 1 + i * 0.2, ease: "easeInOut" }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* the identity the whole ring belongs to */}
        <div className="absolute left-1/2 top-1/2 z-10 w-[min(11.5rem,34%)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-canvas/80 px-4 py-3.5 text-center backdrop-blur-md">
          <span
            aria-hidden
            className="mx-auto grid h-9 w-9 place-items-center rounded-full text-white"
            style={{ background: phase === 2 ? "var(--line-2)" : "var(--brand-gradient)" }}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor">
              <circle cx="8" cy="5.5" r="3" />
              <path d="M2.5 14.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5z" />
            </svg>
          </span>
          <p className="mt-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-ink">EMP-20417</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-faint">{current.role}</p>
              <p
                className="mt-2 inline-block rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.16em]"
                style={{
                  color: phase === 2 ? "var(--danger)" : "var(--verify)",
                  borderColor: `color-mix(in srgb, ${phase === 2 ? "var(--danger)" : "var(--verify)"} 45%, transparent)`,
                }}
              >
                {current.badge}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* the entitlements in orbit — hover one to see why it exists */}
        <ul className="absolute inset-0 hidden lg:block">
          {GRANTS.map((g, i) => {
            const [status] = g.phases[phase];
            const color = STATUS_COLOR[status];
            return (
              <motion.li
                key={g.app}
                className="absolute z-20 [translate:-50%_-50%]"
                style={{ left: `${g.x}%`, top: `${g.y}%` }}
                animate={reduced ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
              >
                <motion.button
                  type="button"
                  onPointerEnter={() => setFocus(i)}
                  onFocus={() => setFocus(i)}
                  onBlur={() => setFocus(null)}
                  initial={false}
                  animate={{ opacity: status === "off" ? 0.42 : 1, scale: focus === i ? 1.06 : 1 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="block cursor-default whitespace-nowrap rounded-xl border bg-canvas/80 px-3 py-2 text-left backdrop-blur-[3px] outline-none transition-colors duration-500"
                  style={{ borderColor: status === "off" ? "var(--line)" : `color-mix(in srgb, ${color} 55%, var(--line))` }}
                  aria-describedby={focus === i ? "access-why" : undefined}
                >
                  <span className="block font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink">{g.app}</span>
                  <span className="mt-1 flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em]" style={{ color }}>
                    <span aria-hidden className="relative inline-block h-1.5 w-1.5 rounded-full" style={{ background: color }}>
                      {status === "new" && !reduced && (
                        <span className="animate-ping-soft absolute inset-0 rounded-full" style={{ background: color }} />
                      )}
                    </span>
                    {STATUS_LABEL[status]}
                  </span>
                </motion.button>
              </motion.li>
            );
          })}
        </ul>

        {/* the answer to "why" for whichever entitlement is under the pointer */}
        <AnimatePresence mode="wait">
          {shown ? (
            <motion.div
              key="why"
              id="access-why"
              role="status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="pointer-events-none absolute left-1/2 top-[79%] z-30 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-line-2 bg-canvas/90 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink backdrop-blur-md lg:block"
            >
              <span className="text-faint">Why · </span>
              {shown.phases[phase][1]}
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute left-1/2 top-[79%] z-30 hidden -translate-x-1/2 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.16em] text-faint lg:block"
            >
              Hover an entitlement to see why
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* below the ring's breakpoint the same entitlements read as a list */}
      <ul className="mt-5 grid grid-cols-2 gap-2 lg:hidden">
        {GRANTS.map((g) => {
          const [status, why] = g.phases[phase];
          return (
            <li key={g.app} className="rounded-xl border border-line px-3 py-2" style={{ opacity: status === "off" ? 0.5 : 1 }}>
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink">{g.app}</span>
              <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.14em]" style={{ color: STATUS_COLOR[status] }}>
                {STATUS_LABEL[status]}
              </span>
              <span className="mt-0.5 block text-[11px] text-faint">{why}</span>
            </li>
          );
        })}
      </ul>

      {/* the lifecycle, played on its own and taken over on click */}
      <div className="mt-4 flex flex-col items-center gap-2.5">
        <div role="tablist" aria-label="Lifecycle event" className="flex rounded-full border border-line bg-canvas-2/60 p-1 backdrop-blur-sm">
          {PHASES.map((p, i) => (
            <button
              key={p.label}
              type="button"
              role="tab"
              aria-selected={phase === i}
              onClick={() => setPhase(i)}
              className="relative overflow-hidden rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300"
              style={{ color: phase === i ? "var(--ink)" : "var(--faint)" }}
            >
              {phase === i && (
                <motion.span
                  layoutId="lifecycle-pill"
                  className="absolute inset-0 rounded-full border border-line-2 bg-panel-2"
                  transition={{ duration: 0.45, ease: EASE }}
                />
              )}
              <span className="relative">{p.label}</span>
              {phase === i && !reduced && (
                <span
                  key={phase}
                  aria-hidden
                  className="animate-fill-x absolute inset-x-3 bottom-1 h-px"
                  style={
                    {
                      background: "var(--brand-gradient)",
                      "--fill-duration": `${DWELL}s`,
                      animationPlayState: held ? "paused" : "running",
                    } as React.CSSProperties
                  }
                  onAnimationEnd={() => setPhase((v) => (v + 1) % PHASES.length)}
                />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="text-center font-mono text-[10px] uppercase tracking-[0.14em] text-mute"
          >
            {current.event}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
