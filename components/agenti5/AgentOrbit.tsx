"use client";

import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import ShaderCanvas from "../motion/ShaderCanvas";
import { CORE } from "./shaders";

const EASE = [0.16, 1, 0.3, 1] as const;
const TAU = Math.PI * 2;
const ORBIT = TAU / 46;
const SWEEP = TAU / 6.5;

type Agent = { id: string; owner?: string; purpose: string; authority: string; budget: number; shadow?: boolean };

// the shadow agents sit between the registered ones, so the sweep finds them one at a time
const AGENTS: Agent[] = [
  { id: "SalesAgent", owner: "Revenue operations", purpose: "Pipeline hygiene", authority: "CRM read · email draft", budget: 42 },
  { id: "AP-Recon-07", owner: "Finance operations", purpose: "Invoice reconciliation", authority: "ERP read · payment propose", budget: 72 },
  { id: "HR-Copilot", owner: "People team", purpose: "Policy questions", authority: "HR wiki read", budget: 31 },
  { id: "MCP-Relay", purpose: "Tool relay", authority: "12 MCP tools · unreviewed", budget: 88, shadow: true },
  { id: "OpsAgent", owner: "IT operations", purpose: "Incident triage", authority: "Tickets · runbooks", budget: 58 },
  { id: "Browser-Ext", purpose: "Browser copilot", authority: "Every open tab", budget: 64, shadow: true },
  { id: "Research-02", owner: "Strategy office", purpose: "Market research", authority: "Web search · docs read", budget: 47 },
  { id: "Script-Bot", purpose: "Scheduled scraper", authority: "Shared service account", budget: 91, shadow: true },
];

const SHADOWS = AGENTS.flatMap((a, i) => (a.shadow ? [i] : []));

const FEED = [
  { agent: 0, action: "CRM · read", verdict: "Allow", tone: "ok" },
  { agent: 4, action: "Export PII", verdict: "Block · DLP", tone: "bad" },
  { agent: 1, action: "Payment API", verdict: "Approved · human", tone: "ok" },
  { agent: 2, action: "Salary table", verdict: "Block · least privilege", tone: "bad" },
  { agent: 6, action: "Web search", verdict: "Allow", tone: "ok" },
  { agent: 3, action: "Shell tool", verdict: "Escalate", tone: "warn" },
  { agent: 0, action: "Injected link", verdict: "Block · injection", tone: "bad" },
] as const;

const TONE = { ok: "var(--verify)", bad: "var(--danger)", warn: "var(--brand)" } as const;

const hex = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("");

type Row = { key: number; item: (typeof FEED)[number]; proof: string };

export default function AgentOrbit({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const base = useMotionValue(0.35);
  const baseRef = useRef(0.35);
  const sweepRef = useRef(0);
  const phaseRef = useRef(0);
  const sinceRef = useRef<number[]>(AGENTS.map(() => 0));
  const hovering = useRef(false);
  const pace = useRef(1);
  const boost = useRef(0);
  const seq = useRef(0);

  const [found, setFound] = useState<number[]>([]);
  const [focus, setFocus] = useState<number | null>(null);
  const [featured, setFeatured] = useState(1);
  const [acting, setActing] = useState<number | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const foundRef = useRef(found);
  foundRef.current = found;

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const dt = Math.min(delta, 64) / 1000;
    pace.current += ((hovering.current ? 0.12 : 1) - pace.current) * Math.min(1, dt * 4);
    const b = (baseRef.current + ORBIT * pace.current * dt) % TAU;
    baseRef.current = b;
    base.set(b);

    const speed = boost.current > 0 ? SWEEP * 4 : SWEEP;
    boost.current = Math.max(0, boost.current - speed * dt);
    const sweep = sweepRef.current + speed * dt;
    sweepRef.current = sweep % TAU;
    phaseRef.current = sweepRef.current / TAU;

    // an agent is found the frame the sweep crosses it
    const hits: number[] = [];
    for (const i of SHADOWS) {
      const theta = b + (i / AGENTS.length) * TAU;
      const since = (((sweep - theta) % TAU) + TAU) % TAU;
      if (since < sinceRef.current[i] - 1 && !foundRef.current.includes(i)) hits.push(i);
      sinceRef.current[i] = since;
    }
    if (hits.length) setFound((f) => [...f, ...hits]);
  });

  // once every shadow is identified, new unregistered agents turn up a little later
  useEffect(() => {
    if (reduced || found.length < SHADOWS.length) return;
    const id = window.setTimeout(() => setFound([]), 7000);
    return () => window.clearTimeout(id);
  }, [found, reduced]);

  useEffect(() => {
    if (focus !== null) return;
    const id = window.setInterval(() => setFeatured((f) => (f + 1) % AGENTS.length), 3200);
    return () => window.clearInterval(id);
  }, [focus]);

  useEffect(() => {
    const push = () => {
      const n = seq.current++;
      const item = FEED[n % FEED.length];
      setRows((r) => [{ key: n, item, proof: `${hex(6)}…${hex(4)}` }, ...r].slice(0, 3));
      setActing(item.agent);
    };
    push();
    if (reduced) {
      push();
      push();
      return;
    }
    const id = window.setInterval(push, 2300);
    return () => window.clearInterval(id);
  }, [reduced]);

  const discover = () => {
    if (reduced) {
      setFound(SHADOWS);
      return;
    }
    setFound([]);
    sinceRef.current = AGENTS.map(() => 0);
    boost.current = TAU;
  };

  const shown = focus ?? featured;
  const unknown = SHADOWS.filter((i) => !found.includes(i)).length;

  return (
    <div
      className={`relative ${className}`}
      style={{ width: "min(100%, calc((var(--hero-room) - 14rem) * 1.6))" }}
      onPointerEnter={() => (hovering.current = true)}
      onPointerLeave={() => {
        hovering.current = false;
        setFocus(null);
      }}
    >
      {/* discovery status, and the control that forces a fresh sweep */}
      <div className="mb-1 flex items-center justify-between gap-3">
        <div>
          <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-faint">Discovery</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={unknown}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em]"
              style={{ color: unknown ? "var(--danger)" : "var(--verify)" }}
            >
              {unknown ? `${unknown} unregistered agent${unknown > 1 ? "s" : ""}` : `All ${AGENTS.length} agents identified`}
            </motion.span>
          </AnimatePresence>
        </div>
        <button
          type="button"
          onClick={discover}
          className="group inline-flex items-center gap-2 rounded-full border border-line-2 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink/50"
        >
          <span aria-hidden className="relative h-1.5 w-1.5 rounded-full bg-brand">
            <span className="animate-ping-soft absolute inset-0 rounded-full bg-brand" />
          </span>
          Run discovery
        </button>
      </div>

      <div className="relative aspect-[16/10]">
        <ShaderCanvas frag={CORE} progressRef={phaseRef} modeRef={baseRef} className="absolute inset-0 z-10 h-full w-full" />

        <span className="pointer-events-none absolute bottom-[2%] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap font-mono text-[8.5px] uppercase tracking-[0.24em] text-faint">
          Trust gateway · identity · policy · audit
        </span>

        <ul className="absolute inset-0">
          {AGENTS.map((a, i) => (
            <AgentChip
              key={a.id}
              agent={a}
              index={i}
              base={base}
              state={a.shadow ? (found.includes(i) ? "restricted" : "unknown") : "trusted"}
              lit={shown === i}
              acting={acting === i}
              reduced={Boolean(reduced)}
              onFocus={() => setFocus(i)}
            />
          ))}
        </ul>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <IdentityCard agent={AGENTS[shown]} state={AGENTS[shown].shadow ? (found.includes(shown) ? "restricted" : "unknown") : "trusted"} />

        {/* the runtime feed: every action decided, and every decision signed */}
        <ol aria-live="polite" className="@container space-y-1.5">
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((row) => {
              const agent = AGENTS[row.item.agent];
              const tone = TONE[row.item.tone];
              return (
                <motion.li
                  key={row.key}
                  layout
                  initial={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="rounded-xl border border-line bg-canvas-2/50 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] backdrop-blur-sm"
                >
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: tone }} />
                    <span className="shrink-0 text-ink">{agent.id}</span>
                    <span className="min-w-0 flex-1 truncate text-mute">{row.item.action}</span>
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-3 pl-4 text-[8.5px]">
                    <span className="truncate" style={{ color: tone }}>
                      {row.item.verdict}
                    </span>
                    <span className="hidden shrink-0 normal-case tracking-[0.06em] text-faint @xs:inline">sig {row.proof}</span>
                  </span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      </div>
    </div>
  );
}

type ChipState = "trusted" | "unknown" | "restricted";

function AgentChip({
  agent,
  index,
  base,
  state,
  lit,
  acting,
  reduced,
  onFocus,
}: {
  agent: Agent;
  index: number;
  base: MotionValue<number>;
  state: ChipState;
  lit: boolean;
  acting: boolean;
  reduced: boolean;
  onFocus: () => void;
}) {
  const theta = useTransform(base, (b) => b + (index / AGENTS.length) * TAU);
  const near = useTransform(theta, (t) => (Math.sin(t) + 1) / 2);
  const left = useTransform(theta, (t) => `${50 + 40 * Math.cos(t)}%`);
  const top = useTransform(theta, (t) => `${50 + 26 * Math.sin(t)}%`);
  const zIndex = useTransform(near, (n) => (n > 0.42 ? 20 + Math.round(n * 10) : 1 + Math.round(n * 8)));
  const scale = useTransform(near, [0, 1], [0.8, 1.06]);
  const opacity = useTransform(near, [0, 0.5, 1], [0.45, 0.8, 1]);
  const soft = useTransform(near, [0, 0.45], [1.4, 0]);
  const filter = useMotionTemplate`blur(${soft}px)`;

  const color = state === "unknown" ? "var(--danger)" : state === "restricted" ? "var(--brand)" : "var(--verify)";

  return (
    <motion.li style={{ left, top, zIndex }} className="absolute [translate:-50%_-50%]">
      <motion.button
        type="button"
        onPointerEnter={onFocus}
        onFocus={onFocus}
        style={{ scale, opacity, filter }}
        className="relative block cursor-default whitespace-nowrap rounded-full border bg-canvas/80 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em] backdrop-blur-[3px] outline-none transition-[border-color,box-shadow] duration-500 sm:px-3 sm:py-1.5 sm:text-[9px]"
        animate={state === "restricted" && !reduced ? { rotateY: [180, 0] } : undefined}
        transition={{ duration: 0.6, ease: EASE }}
        aria-label={state === "unknown" ? "Unregistered agent" : agent.id}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full border transition-colors duration-500"
          style={{
            borderColor: lit ? color : `color-mix(in srgb, ${color} 45%, var(--line))`,
            borderStyle: state === "unknown" ? "dashed" : "solid",
            boxShadow: lit ? `0 0 0 4px color-mix(in srgb, ${color} 14%, transparent)` : "none",
          }}
        />
        <span className="relative flex items-center gap-1.5">
          <span aria-hidden className="relative h-1.5 w-1.5 rounded-full" style={{ background: color }}>
            {acting && !reduced && <span className="animate-ping-soft absolute inset-0 rounded-full" style={{ background: color }} />}
          </span>
          <span style={{ color: state === "unknown" ? "var(--danger)" : "var(--ink)" }}>{state === "unknown" ? "Unknown" : agent.id}</span>
        </span>
      </motion.button>
    </motion.li>
  );
}

function IdentityCard({ agent, state }: { agent: Agent; state: ChipState }) {
  const unknown = state === "unknown";
  const tone = unknown ? "var(--danger)" : state === "restricted" ? "var(--brand)" : "var(--verify)";
  const rows: [string, string][] = unknown
    ? [
        ["Owner", "None on record"],
        ["Purpose", "Unknown"],
        ["Authority", "Unreviewed"],
      ]
    : [
        ["Owner", agent.owner ?? "Pending assignment"],
        ["Purpose", agent.purpose],
        ["Authority", agent.authority],
      ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-canvas/80 px-4 py-3 backdrop-blur-md">
      <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-faint">Agent identity</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={agent.id + state}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="truncate font-display text-[15px] font-bold tracking-[-0.02em] text-ink">{unknown ? "Unknown agent" : agent.id}</span>
            <span
              className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em]"
              style={{ color: tone, borderColor: `color-mix(in srgb, ${tone} 45%, transparent)` }}
            >
              {unknown ? "Shadow" : state === "restricted" ? "Restricted" : "Trusted"}
            </span>
          </div>

          <dl className="mt-2 space-y-1">
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-3 font-mono text-[9px] uppercase tracking-[0.1em]">
                <dt className="w-16 shrink-0 text-faint">{k}</dt>
                <dd className="min-w-0 truncate" style={{ color: unknown ? "var(--danger)" : "var(--mute)" }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-2.5">
            <div className="flex justify-between font-mono text-[8.5px] uppercase tracking-[0.14em] text-faint">
              <span>Token budget</span>
              <span className="tabular-nums text-ink">{unknown ? "Unmetered" : `${agent.budget}%`}</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
              <motion.span
                className="block h-full origin-left rounded-full"
                style={{ background: unknown ? "var(--danger)" : "var(--brand-gradient)" }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: unknown ? 1 : agent.budget / 100 }}
                transition={{ duration: 0.8, ease: EASE }}
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
