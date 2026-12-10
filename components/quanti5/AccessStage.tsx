"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import useMediaQuery from "@/lib/useMediaQuery";

const EASE = [0.16, 1, 0.3, 1] as const;
const TICK = 1500;
const DWELL = 5600;
const RESUME = 9000;
const FLIGHT = 0.75;

const CHECKS = ["Identity", "Posture", "Location", "Time", "Crypto"] as const;
const SOURCES = ["Employee", "Vendor", "Contractor", "Service"] as const;

const STATUS = {
  ready: { label: "PQC ready", color: "var(--verify)" },
  vulnerable: { label: "Vulnerable", color: "var(--warn)" },
  blocked: { label: "TLS 1.0 · blocked", color: "var(--danger)" },
} as const;

// a more sensitive service needs more of the checks; OT on TLS 1.0 is refused by rule whatever they say
const LANES = [
  { label: "SaaS", status: "ready", needs: [0], apps: ["Payments API", "CRM", "Mail"], weight: 0.34 },
  { label: "Legacy", status: "vulnerable", needs: [0, 1, 4], apps: ["HR portal", "ERP", "Claims system"], weight: 0.26 },
  { label: "RDP · SSH", status: "vulnerable", needs: [0, 1, 2, 3, 4], apps: ["db-prod-01", "Jump host", "build-07"], weight: 0.24 },
  { label: "OT", status: "blocked", needs: [0, 1, 2, 3, 4], apps: ["SCADA HMI", "PLC gateway"], weight: 0.16 },
] as const;

const SCENARIOS = [
  [true, true, true, true, true],
  [true, false, true, true, true],
  [true, true, true, true, true],
  [true, true, true, true, false],
  [true, true, false, true, true],
  [false, true, true, true, true],
];

type Decision = { id: number; src: number; lane: number; app: string; ok: boolean; word: string; reason: string };
type Geo = { src: string[]; dst: string[]; gateL: number; inY: number[] };

const FIRST: Decision = { id: 0, src: 2, lane: 0, app: "Payments API", ok: true, word: "Allowed", reason: "ML-KEM hybrid" };

// the Fidar mark: eight points, the long ones on the axes
export const STAR = (() => {
  const at = (r: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(24 + Math.cos(a) * r).toFixed(2)} ${(24 + Math.sin(a) * r).toFixed(2)}`;
  };
  let d = `M${at(7, -22.5)}`;
  for (let i = 0; i < 8; i++) {
    const t = i * 45;
    const tip = i % 2 ? 15.6 : 16.4;
    d += ` Q${at(9.6, t - 7)} ${at(tip, t)} Q${at(9.6, t + 7)} ${at(7, t + 22.5)}`;
  }
  return `${d}Z`;
})();

function decide(id: number, signals: boolean[]): Decision {
  let roll = Math.random();
  let lane = 0;
  while (lane < LANES.length - 1 && roll > LANES[lane].weight) {
    roll -= LANES[lane].weight;
    lane += 1;
  }
  const l = LANES[lane];
  const base = { id, src: Math.floor(Math.random() * SOURCES.length), lane, app: l.apps[Math.floor(Math.random() * l.apps.length)] };
  if (l.status === "blocked") return { ...base, ok: false, word: "Denied", reason: "TLS 1.0 blocked" };
  const missing = l.needs.find((c) => !signals[c]);
  if (missing === undefined) return { ...base, ok: true, word: "Allowed", reason: "ML-KEM hybrid" };
  return missing === 4
    ? { ...base, ok: false, word: "Held", reason: "classical-only handshake" }
    : { ...base, ok: false, word: "Denied", reason: `${CHECKS[missing]} failed` };
}

function Rolling({ value }: { value: number }) {
  return (
    <span className="relative inline-flex overflow-hidden align-bottom tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {value.toLocaleString("en-US")}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Ping({ id, color, className = "rounded-xl", delay = 0 }: { id: number; color: string; className?: string; delay?: number }) {
  return (
    <AnimatePresence>
      <motion.span
        key={id}
        aria-hidden
        initial={{ opacity: 0, scale: 1 }}
        animate={{ opacity: [0, 0.9, 0], scale: [1, 1, 1.12] }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.9, delay, ease: EASE }}
        className={`pointer-events-none absolute -inset-px border ${className}`}
        style={{ borderColor: color }}
      />
    </AnimatePresence>
  );
}

function Run({ run, geo }: { run: Decision; geo: Geo }) {
  return (
    <>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-[3] h-2 w-2 rounded-full"
        style={{
          offsetPath: `path("${geo.src[run.src]}")`,
          offsetRotate: "0deg",
          background: "var(--brand-3)",
          boxShadow: "0 0 12px var(--brand-3)",
        }}
        initial={{ offsetDistance: "0%", opacity: 0 }}
        animate={{ offsetDistance: "100%", opacity: [0, 1, 1, 0.8] }}
        transition={{ duration: FLIGHT, ease: [0.45, 0, 0.2, 1] }}
      />
      {run.ok ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-[3] h-2 w-2 rounded-full"
          style={{ offsetPath: `path("${geo.dst[run.lane]}")`, offsetRotate: "0deg", background: "var(--brand)", boxShadow: "0 0 12px var(--brand)" }}
          initial={{ offsetDistance: "0%", opacity: 0 }}
          animate={{ offsetDistance: "100%", opacity: [0, 1, 1, 0] }}
          transition={{ duration: FLIGHT, delay: FLIGHT + 0.25, ease: [0.45, 0, 0.2, 1] }}
        >
          {/* past the door every session rides inside a hybrid ML-KEM shell */}
          <span className="absolute -inset-[5px] rounded-full border" style={{ borderColor: "color-mix(in srgb, var(--brand) 70%, transparent)" }} />
        </motion.span>
      ) : (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute z-[3] h-7 w-7 rounded-full border-2"
          style={{ left: geo.gateL - 14, top: geo.inY[run.src] - 14, borderColor: "var(--danger)" }}
          initial={{ opacity: 0, scale: 0.2 }}
          animate={{ opacity: [0, 1, 0], scale: [0.2, 1, 1.5] }}
          transition={{ duration: 0.6, delay: FLIGHT - 0.05, ease: "easeOut" }}
        />
      )}
    </>
  );
}

export default function AccessStage({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  // what is drawn must match the server's first render; the preference applies once hydrated
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const rootRef = useRef<HTMLDivElement>(null);
  const lanesRef = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const srcRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dstRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inView = useInView(rootRef, { margin: "80px" });

  const [step, setStep] = useState(0);
  const [manual, setManual] = useState<boolean[] | null>(null);
  const [hovered, setHovered] = useState(false);
  const [last, setLast] = useState<Decision>(FIRST);
  const [runs, setRuns] = useState<Decision[]>([]);
  const [tally, setTally] = useState({ allowed: 1204, denied: 87 });
  const [geo, setGeo] = useState<Geo | null>(null);

  const signals = manual ?? SCENARIOS[step];
  const signalsRef = useRef(signals);
  signalsRef.current = signals;
  const open = LANES.map((l) => l.status !== "blocked" && l.needs.every((c) => signals[c]));

  // offsets rather than rects, so the entrance transforms never skew the routes
  useEffect(() => {
    const lanes = lanesRef.current;
    const gate = gateRef.current;
    if (!lanes || !gate) return;
    const measure = () => {
      const gl = gate.offsetLeft;
      const gr = gl + gate.offsetWidth;
      const gy = gate.offsetTop + gate.offsetHeight / 2;
      const spread = Math.min(16, gate.offsetHeight / 14);
      const inY = SOURCES.map((_, i) => gy + (i - 1.5) * spread);
      const curve = (sx: number, sy: number, ex: number, ey: number) => {
        const mx = (sx + ex) / 2;
        return `M${sx.toFixed(1)} ${sy.toFixed(1)} C${mx.toFixed(1)} ${sy.toFixed(1)}, ${mx.toFixed(1)} ${ey.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
      };
      const src = srcRefs.current.map((el, i) =>
        el ? curve(el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight / 2, gl, inY[i]) : "",
      );
      const dst = dstRefs.current.map((el, j) =>
        el ? curve(gr, gy + (j - 1.5) * spread, el.offsetLeft, el.offsetTop + el.offsetHeight / 2) : "",
      );
      setGeo({ src, dst, gateL: gl, inY });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(lanes);
    document.fonts?.ready?.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !inView || hovered || manual) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % SCENARIOS.length), DWELL);
    return () => window.clearInterval(id);
  }, [reduced, inView, hovered, manual]);

  useEffect(() => {
    if (reduced || !inView) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      const d = decide(Date.now() + n, signalsRef.current);
      setLast(d);
      setRuns((r) => [...r.slice(-2), d]);
      setTally((t) => (d.ok ? { ...t, allowed: t.allowed + 1 } : { ...t, denied: t.denied + 1 }));
    }, TICK);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  useEffect(() => {
    if (!manual) return;
    const id = window.setTimeout(() => setManual(null), RESUME);
    return () => window.clearTimeout(id);
  }, [manual]);

  const toggle = (i: number) => setManual(signals.map((s, j) => (j === i ? !s : s)));

  const tone = last.ok ? "var(--verify)" : "var(--danger)";
  const spin = runs.length ? runs[runs.length - 1].id : 0;
  const turns = useRef(0);
  const lastSpin = useRef(spin);
  if (spin !== lastSpin.current) {
    lastSpin.current = spin;
    turns.current += 1;
  }

  return (
    <div
      ref={rootRef}
      className={`@container ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="relative rounded-3xl border border-line bg-canvas-2 p-4 shadow-[0_30px_80px_-40px_rgba(13,11,26,0.35)] @md:p-5 @xl:p-7">
        {/* the decision the door just made */}
        <div className="flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.16em] text-faint @xl:text-[10px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={last.id}
              initial={{ opacity: 0, y: -6, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="flex min-w-0 items-center gap-2"
            >
              <span aria-hidden className="relative h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: tone }}>
                {!still && <span className="animate-ping-soft absolute inset-0 rounded-full" style={{ background: tone }} />}
              </span>
              <span className="truncate">
                {SOURCES[last.src]} → {last.app}
              </span>
            </motion.span>
          </AnimatePresence>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={last.id}
              initial={{ opacity: 0, y: -6, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.3, delay: 0.05, ease: EASE }}
              className="shrink-0 text-right"
            >
              <span style={{ color: tone }}>{last.word}</span>
              <span className="hidden @md:inline"> · {last.reason}</span>
            </motion.span>
          </AnimatePresence>
        </div>

        <div
          ref={lanesRef}
          className="relative mt-4 grid grid-cols-[minmax(0,1fr)_3.75rem_minmax(0,1fr)] gap-2 @md:grid-cols-[minmax(0,1fr)_4.75rem_minmax(0,1fr)] @md:gap-3 @xl:mt-5 @xl:grid-cols-[minmax(0,1fr)_5.75rem_minmax(0,1fr)] @xl:gap-4"
        >
          <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
            {geo &&
              geo.src.map((d, i) => (
                <motion.path
                  key={`s${i}`}
                  d={d}
                  stroke="var(--line-2)"
                  strokeWidth={1}
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.7 + i * 0.06, ease: EASE }}
                />
              ))}
            {geo &&
              geo.dst.map((d, j) => (
                <motion.path
                  key={`d${j}`}
                  d={d}
                  strokeWidth={1}
                  style={{ stroke: open[j] ? "var(--line-2)" : "color-mix(in srgb, var(--danger) 45%, transparent)", transition: "stroke .5s" }}
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.95 + j * 0.06, ease: EASE }}
                />
              ))}
            {/* the live route, lit as the session takes it */}
            {geo && !still && (
              <AnimatePresence>
                <motion.path
                  key={`ls${last.id}`}
                  d={geo.src[last.src]}
                  stroke="var(--brand)"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 1 }}
                  animate={{ pathLength: 1, opacity: [1, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ pathLength: { duration: FLIGHT, ease: [0.45, 0, 0.2, 1] }, opacity: { duration: FLIGHT + 0.7, times: [0, 0.7, 1] } }}
                />
                {last.ok && (
                  <motion.path
                    key={`ld${last.id}`}
                    d={geo.dst[last.lane]}
                    stroke="var(--brand)"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 1 }}
                    animate={{ pathLength: 1, opacity: [1, 1, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{
                      pathLength: { duration: FLIGHT, delay: FLIGHT + 0.25, ease: [0.45, 0, 0.2, 1] },
                      opacity: { duration: FLIGHT + 0.7, delay: FLIGHT + 0.25, times: [0, 0.7, 1] },
                    }}
                  />
                )}
              </AnimatePresence>
            )}
          </svg>

          <div className="flex flex-col justify-center gap-2 py-6 @xl:gap-2.5 @xl:py-8">
            {SOURCES.map((label, i) => (
              <motion.div
                key={label}
                ref={(el) => {
                  srcRefs.current[i] = el;
                }}
                initial={reduced ? false : { opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.35 + i * 0.07, ease: EASE }}
                className="relative rounded-xl border bg-canvas px-2.5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink transition-colors duration-500 @md:px-3 @md:text-[9.5px] @xl:px-4 @xl:py-3 @xl:text-[11px]"
                style={{ borderColor: last.src === i ? "color-mix(in srgb, var(--brand) 45%, var(--line))" : "var(--line)" }}
              >
                {label}
                {last.src === i && !still && <Ping id={last.id} color="var(--brand)" />}
              </motion.div>
            ))}
          </div>

          {/* the door, with the Fidar mark at its heart */}
          <motion.div
            ref={gateRef}
            initial={reduced ? false : { opacity: 0, scaleY: 0.86 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
            className="relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border"
            style={{
              borderColor: "color-mix(in srgb, var(--brand) 42%, transparent)",
              background:
                "linear-gradient(180deg, color-mix(in srgb, var(--brand-2) 16%, transparent), color-mix(in srgb, var(--brand-5) 16%, transparent))",
            }}
          >
            <span
              aria-hidden
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage: "radial-gradient(circle, color-mix(in srgb, var(--brand) 42%, transparent) 1px, transparent 1.6px)",
                backgroundSize: "10px 10px",
                maskImage: "linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent)",
              }}
            />
            {!still && (
              <motion.span
                aria-hidden
                className="absolute inset-x-0 h-12"
                style={{ background: "linear-gradient(180deg, transparent, color-mix(in srgb, var(--brand) 24%, transparent), transparent)" }}
                initial={{ top: "-15%" }}
                animate={{ top: ["-15%", "100%"] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
              />
            )}

            <span className="relative">
              {!still && (
                <AnimatePresence>
                  <motion.span
                    key={last.id}
                    aria-hidden
                    initial={{ opacity: 0.9, scale: 1 }}
                    animate={{ opacity: 0, scale: 1.55 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, delay: FLIGHT - 0.1, ease: "easeOut" }}
                    className="absolute inset-0 rounded-[11px] border-2"
                    style={{ borderColor: tone }}
                  />
                </AnimatePresence>
              )}
              <span className="relative grid h-10 w-10 place-items-center rounded-[10px] bg-ink text-canvas-2 shadow-[0_10px_30px_-10px_rgba(13,11,26,0.6)] @xl:h-12 @xl:w-12 @xl:rounded-[12px]">
                <motion.svg
                  viewBox="0 0 48 48"
                  aria-hidden
                  className="h-[78%] w-[78%]"
                  animate={{ rotate: turns.current * 45 }}
                  transition={{ type: "spring", stiffness: 120, damping: 14 }}
                >
                  <path d={STAR} fill="currentColor" />
                </motion.svg>
              </span>
            </span>
            <span className="relative font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-ink @md:text-[10px] @xl:text-[11px]">
              Quanti5
            </span>
          </motion.div>

          <div className="flex flex-col justify-center gap-2 py-6 @xl:gap-2.5 @xl:py-8">
            {LANES.map((l, j) => {
              const st = STATUS[l.status];
              const arrived = last.ok && last.lane === j;
              return (
                <motion.div
                  key={l.label}
                  ref={(el) => {
                    dstRefs.current[j] = el;
                  }}
                  initial={reduced ? false : { opacity: 0, x: 14 }}
                  animate={{ opacity: open[j] || l.status === "blocked" ? 1 : 0.55, x: 0 }}
                  transition={{ opacity: { duration: 0.5 }, x: { duration: 0.6, delay: 0.45 + j * 0.07, ease: EASE } }}
                  title={l.status === "blocked" ? "Blocked by rule · TLS 1.0 is not quantum-safe" : `Needs ${l.needs.map((c) => CHECKS[c].toLowerCase()).join(" + ")}`}
                  className="relative flex flex-col items-start gap-1 rounded-xl border bg-canvas px-2.5 py-2 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink transition-colors duration-500 @md:px-3 @md:text-[9.5px] @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-2 @xl:px-4 @xl:py-3 @xl:text-[11px]"
                  style={{
                    borderColor: arrived
                      ? "color-mix(in srgb, var(--brand) 45%, var(--line))"
                      : !open[j] && l.status !== "blocked"
                        ? "color-mix(in srgb, var(--danger) 40%, var(--line))"
                        : "var(--line)",
                  }}
                >
                  <span className="whitespace-nowrap">{l.label}</span>
                  <span
                    className="relative whitespace-nowrap rounded-md px-1.5 py-0.5 text-[7px] font-semibold tracking-[0.12em] @md:text-[8px] @xl:px-2 @xl:text-[9.5px]"
                    style={{ background: `color-mix(in srgb, ${st.color} 13%, transparent)`, color: st.color }}
                  >
                    {st.label}
                  </span>
                  {arrived && !still && <Ping id={last.id} color="var(--brand)" delay={FLIGHT * 2 + 0.15} />}
                </motion.div>
              );
            })}
          </div>

          {geo && !still && runs.map((r) => <Run key={r.id} run={r} geo={geo} />)}
        </div>

        {/* the checks the door weighs: they run on their own, or set them yourself */}
        <div className="mt-4 grid grid-cols-3 gap-2 @md:grid-cols-5 @xl:mt-5">
          {CHECKS.map((label, i) => {
            const on = signals[i];
            const crypto = i === 4;
            const weighed = LANES[last.lane].needs.includes(i as 0) && last.lane !== 3;
            return (
              <motion.button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(i)}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + i * 0.06, ease: EASE }}
                className="relative flex flex-col items-start gap-2 rounded-xl border px-2.5 py-2.5 text-left transition-colors duration-300 hover:bg-panel @xl:gap-3 @xl:px-4 @xl:py-3"
                style={{
                  borderColor: !on
                    ? "color-mix(in srgb, var(--danger) 50%, var(--line))"
                    : crypto
                      ? "color-mix(in srgb, var(--brand) 45%, var(--line))"
                      : "var(--line)",
                  background: crypto ? "color-mix(in srgb, var(--brand) 5%, transparent)" : undefined,
                }}
              >
                <span
                  aria-hidden
                  className="relative h-[18px] w-8 rounded-full transition-colors duration-300 @xl:h-5 @xl:w-9"
                  style={{ background: on ? "var(--verify)" : "color-mix(in srgb, var(--danger) 75%, transparent)" }}
                >
                  <motion.span
                    initial={false}
                    animate={{ left: on ? "calc(100% - 16px)" : "2px" }}
                    transition={{ type: "spring", stiffness: 500, damping: 32 }}
                    className="absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white @xl:h-4 @xl:w-4"
                  />
                  {weighed && !still && (
                    <Ping id={last.id} color={on ? "var(--verify)" : "var(--danger)"} className="-inset-[3px] rounded-full" delay={FLIGHT - 0.2 + i * 0.07} />
                  )}
                </span>
                <span className={`font-mono text-[8.5px] uppercase tracking-[0.14em] @xl:text-[10px] ${crypto ? "text-ink" : "text-mute"}`}>{label}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.16em] text-faint @xl:mt-5 @xl:text-[10px]">
          <span>
            Allowed <Rolling value={tally.allowed} /> · Denied <Rolling value={tally.denied} />
          </span>
          <span>Services PQC-ready 43%</span>
        </div>
      </div>
    </div>
  );
}
