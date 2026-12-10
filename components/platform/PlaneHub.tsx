"use client";

import {
  AnimatePresence,
  easeInOut,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PRODUCTS } from "@/lib/site";
import CoreRing, { portDir, RIM } from "./CoreRing";

const EASE = [0.16, 1, 0.3, 1] as const;
const DWELL = 4.8;
const COMET = 0.22;

// one event per plane, sealed at the core and handed to the other three
const EVENTS = [
  "Customer sign-in verified",
  "Leaver access revoked",
  "App session re-verified",
  "Agent payment call approved",
] as const;

const PLACE = [
  "lg:col-start-1 lg:row-start-1 lg:self-start",
  "lg:col-start-1 lg:row-start-2 lg:self-end",
  "lg:col-start-3 lg:row-start-1 lg:self-start lg:justify-self-end",
  "lg:col-start-3 lg:row-start-2 lg:self-end lg:justify-self-end",
];

type Beat = "send" | "seal" | "share" | "synced";
type Thread = { d: string; ax: number; ay: number; px: number; py: number };

const beatAt = (p: number): Beat =>
  p < 0.42 ? "send" : p < 0.52 ? "seal" : p < 0.86 ? "share" : "synced";

const tint = (i: number) => `var(--brand-${i + 1})`;
const proofOf = (n: number) => (Math.imul(n + 7, 2654435761) >>> 0).toString(16).padStart(8, "0");

export default function PlaneHub({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const hubRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inView = useInView(hubRef, { margin: "120px" });

  const phase = useMotionValue(0);
  const phaseRef = useRef(0);
  const modeRef = useRef(0);
  const activeRef = useRef(0);
  const heldRef = useRef<number | null>(null);
  const beatRef = useRef<Beat>("send");

  const [active, setActive] = useState(0);
  const [beat, setBeat] = useState<Beat>("send");
  const [seq, setSeq] = useState(0);
  const [threads, setThreads] = useState<{ w: number; h: number; list: Thread[] } | null>(null);

  useEffect(() => {
    if (!reduced) return;
    phaseRef.current = 0.88;
    phase.set(0.88);
  }, [reduced, phase]);

  useMotionValueEvent(phase, "change", (p) => {
    const b = beatAt(p);
    if (b === beatRef.current) return;
    beatRef.current = b;
    setBeat(b);
  });

  const hand = (i: number) => {
    activeRef.current = i;
    modeRef.current = i;
    setActive(i);
    setSeq((s) => s + 1);
  };

  useAnimationFrame((_, delta) => {
    if (reduced || !inView) return;
    let p = phaseRef.current + Math.min(delta, 64) / 1000 / DWELL;
    if (p >= 1) {
      p = 0;
      hand(heldRef.current ?? (activeRef.current + 1) % PRODUCTS.length);
    }
    phaseRef.current = p;
    phase.set(p);
  });

  // a card under the pointer takes the core, and keeps it until the pointer leaves
  const take = (i: number) => {
    heldRef.current = i;
    if (activeRef.current === i) return;
    hand(i);
    if (reduced) return;
    phaseRef.current = 0;
    phase.set(0);
  };
  const release = () => {
    heldRef.current = null;
  };

  // offsets rather than rects, so the entrance transforms never skew the threads
  useEffect(() => {
    const hub = hubRef.current;
    const core = coreRef.current;
    if (!hub || !core) return;

    const measure = () => {
      const s = core.offsetWidth / 2;
      const cx = core.offsetLeft + s;
      const cy = core.offsetTop + core.offsetHeight / 2;
      const list = cardRefs.current.map((el, i) => {
        const [dx, dy] = portDir(i);
        const ax = el ? el.offsetLeft + (dx < 0 ? el.offsetWidth : 0) : 0;
        const ay = el ? el.offsetTop + el.offsetHeight / 2 : 0;
        const px = cx + dx * s * RIM;
        const py = cy - dy * s * RIM;
        const reach = Math.abs(px - ax);
        const d = `M${ax} ${ay} C${ax - Math.sign(dx) * reach * 0.55} ${ay}, ${px + dx * reach * 0.45} ${py - dy * reach * 0.45}, ${px} ${py}`;
        return { d, ax, ay, px, py };
      });
      setThreads({ w: hub.clientWidth, h: hub.clientHeight, list });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hub);
    cardRefs.current.forEach((el) => el && ro.observe(el));
    document.fonts?.ready?.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);

  const inbound = useTransform(phase, [0.05, 0.42], [-COMET, 1], { ease: easeInOut });
  const outbound = useTransform(phase, [0.52, 0.86], [1, -COMET], { ease: easeInOut });

  const proof = proofOf(seq);
  const plane = PRODUCTS[active];

  const coreStatus = {
    send: `Inbound · ${plane.label}`,
    seal: "Sealing",
    share: "Sharing · 3 planes",
    synced: "4 / 4 in sync",
  }[beat];

  return (
    <div className={className}>
      <div
        ref={hubRef}
        className="relative grid gap-3 sm:grid-cols-2 lg:min-h-(--hub) lg:grid-cols-[minmax(0,1fr)_var(--core)_minmax(0,1fr)] lg:grid-rows-[auto_auto] lg:gap-x-0 lg:gap-y-6"
      >
        {threads && (
          <svg
            aria-hidden
            viewBox={`0 0 ${threads.w} ${threads.h}`}
            className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
          >
            <defs>
              {threads.list.map((t, i) => (
                <linearGradient
                  key={i}
                  id={`${uid}-t${i}`}
                  gradientUnits="userSpaceOnUse"
                  x1={t.ax}
                  y1={t.ay}
                  x2={t.px}
                  y2={t.py}
                >
                  <stop offset="0%" stopColor={tint(i)} />
                  <stop offset="100%" stopColor="var(--brand-3)" />
                </linearGradient>
              ))}
            </defs>

            {threads.list.map((t, i) => (
              <ThreadPath
                key={i}
                thread={t}
                index={i}
                stroke={`url(#${uid}-t${i})`}
                on={i === active}
                shared={beat === "share" || beat === "synced"}
                offset={i === active ? inbound : outbound}
                reduced={Boolean(reduced)}
              />
            ))}
          </svg>
        )}

        <motion.div
          ref={coreRef}
          initial={reduced ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
          className="relative mx-auto mb-2 aspect-square w-[min(100%,21rem)] sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mb-0 lg:w-(--core) lg:self-center"
        >
          <CoreRing
            phaseRef={phaseRef}
            modeRef={modeRef}
            className="h-full w-full"
            status={
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={beat + seq}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="block whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.18em]"
                  style={{ color: beat === "synced" ? "var(--verify)" : "var(--faint)" }}
                >
                  {coreStatus}
                </motion.span>
              </AnimatePresence>
            }
          />
        </motion.div>

        {PRODUCTS.map((p, i) => (
          <motion.div
            key={p.label}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 + i * 0.08, ease: EASE }}
            className={`relative w-full lg:w-[min(18.5rem,84%)] ${PLACE[i]}`}
          >
            <PlaneCard
              index={i}
              on={i === active}
              beat={beat}
              proof={proof}
              onTake={() => take(i)}
              onRelease={release}
            />
          </motion.div>
        ))}
      </div>

      {/* the same cycle in words: one event, sealed once, trusted everywhere */}
      <div className="mt-6 flex flex-col items-center gap-2 border-t border-line pt-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] lg:flex-row lg:justify-between lg:text-left">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={seq}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="flex items-center gap-2.5"
          >
            <span aria-hidden className="relative h-1.5 w-1.5 rounded-full" style={{ background: tint(active) }}>
              {!reduced && (
                <span className="animate-ping-soft absolute inset-0 rounded-full" style={{ background: tint(active) }} />
              )}
            </span>
            <span style={{ color: tint(active) }}>{plane.label}</span>
            <span className="text-ink">{EVENTS[active]}</span>
          </motion.p>
        </AnimatePresence>
        <p className="text-mute">
          Sealed once by the Fidar core <span className="text-faint">→</span> trusted by all four planes
        </p>
        <p className="hidden text-faint lg:block">
          proof <span className="tabular-nums normal-case text-ink">{proof}</span>
        </p>
      </div>
    </div>
  );
}

function ThreadPath({
  thread,
  index,
  stroke,
  on,
  shared,
  offset,
  reduced,
}: {
  thread: Thread;
  index: number;
  stroke: string;
  on: boolean;
  shared: boolean;
  offset: MotionValue<number>;
  reduced: boolean;
}) {
  const color = tint(index);
  const cometRef = useRef<SVGPathElement>(null);

  // a normalised dash slid along the path; the gap is long enough that only one dash is ever on it
  useEffect(() => {
    const el = cometRef.current;
    if (!el) return;
    const paint = (v: number) => {
      el.style.strokeDashoffset = String(-v);
    };
    paint(offset.get());
    return offset.on("change", paint);
  }, [offset]);

  return (
    <g>
      <path d={thread.d} fill="none" stroke="var(--line-2)" strokeWidth="1" strokeDasharray="2 5" />
      <motion.path
        d={thread.d}
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
        initial={reduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: on ? 0.95 : shared ? 0.5 : 0.22 }}
        transition={{
          pathLength: { duration: 1.2, delay: 0.8 + index * 0.1, ease: EASE },
          opacity: { duration: 0.6 },
        }}
      />
      {!reduced && (
        <path
          ref={cometRef}
          d={thread.d}
          pathLength={1}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={`${COMET} 2`}
          style={{ strokeDashoffset: COMET, filter: `drop-shadow(0 0 5px ${color})` }}
        />
      )}
      <circle cx={thread.ax} cy={thread.ay} r="7" fill="none" stroke={color} strokeOpacity={on ? 0.6 : 0.25} />
      <circle cx={thread.ax} cy={thread.ay} r="3" fill={color} />
    </g>
  );
}

function PlaneCard({
  index,
  on,
  beat,
  proof,
  onTake,
  onRelease,
}: {
  index: number;
  on: boolean;
  beat: Beat;
  proof: string;
  onTake: () => void;
  onRelease: () => void;
}) {
  const p = PRODUCTS[index];
  const color = tint(index);
  const left = index < 2;

  const status = on
    ? beat === "send"
      ? { text: EVENTS[index], tone: color, live: true }
      : beat === "seal"
        ? { text: "Sealing at the core", tone: "var(--brand)", live: true }
        : { text: `Sealed · ${proof}`, tone: "var(--verify)", live: false }
    : beat === "share"
      ? { text: "Receiving proof", tone: color, live: true }
      : beat === "synced"
        ? { text: "Proof received", tone: "var(--verify)", live: false }
        : { text: p.reach, tone: "var(--faint)", live: false };

  return (
    <Link
      href={p.href}
      onPointerEnter={onTake}
      onPointerLeave={onRelease}
      onFocus={onTake}
      onBlur={onRelease}
      className="group relative block overflow-hidden rounded-2xl border bg-canvas/75 p-4 backdrop-blur-md transition-[border-color,box-shadow] duration-500 lg:p-5"
      style={{
        borderColor: on ? `color-mix(in srgb, ${color} 55%, var(--line))` : "var(--line)",
        boxShadow: on ? `0 18px 48px -26px ${color}` : "none",
      }}
    >
      {/* the plane's own colour, washing in from the side that faces the core */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: on ? 1 : 0,
          background: `radial-gradient(120% 100% at ${left ? "100%" : "0%"} 50%, color-mix(in srgb, ${color} 16%, transparent), transparent 70%)`,
        }}
      />

      <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
        <span>
          0{index + 1} · {p.plane}
        </span>
        <span aria-hidden className="text-ink transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </div>

      <h3 className="relative mt-2.5 font-display text-[1.625rem] font-bold leading-none tracking-[-0.035em] lg:text-[1.75rem]">
        <span className={on ? "brand-text" : "text-ink"}>{p.label}</span>
      </h3>
      {/* every summary shares one cell, so side-by-side cards all take the tallest one's height */}
      <p className="relative mt-2 grid text-[12.5px] leading-snug text-mute">
        {PRODUCTS.map((q, j) => (
          <span
            key={q.label}
            aria-hidden={j === index ? undefined : true}
            className={`[grid-area:1/1] ${j === index ? "" : "invisible hidden sm:block"}`}
          >
            {q.summary}
          </span>
        ))}
      </p>

      <div className="relative mt-3.5 flex items-center gap-1.5 border-t border-line pt-3 font-mono text-[9.5px] uppercase tracking-[0.14em]">
        <span aria-hidden className="relative h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: status.tone }}>
          {status.live && (
            <span className="animate-ping-soft absolute inset-0 rounded-full" style={{ background: status.tone }} />
          )}
        </span>
        <span className="truncate transition-colors duration-300" style={{ color: status.tone }}>
          {status.text}
        </span>
      </div>
    </Link>
  );
}
