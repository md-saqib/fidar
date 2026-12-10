"use client";

import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { useTheme } from "@/lib/useTheme";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import Pinned, { useStageSeek } from "../motion/Pinned";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "From discovery to enforcement",
  headline: "The PQC journey, in one console.",
} as const;

const STEPS = [
  {
    num: "01",
    title: "Discover",
    body: "Sensors on ESXi, KVM, Hyper-V or Azure capture every handshake without sending a packet.",
    status: "Passive · 0 packets sent",
  },
  {
    num: "02",
    title: "Inventory",
    body: "Every algorithm, certificate, key and library, with owner, criticality and location.",
    status: "Owner · criticality · location",
  },
  {
    num: "03",
    title: "Assess",
    body: "Quantum exposure ranked by how long the data must stay secret.",
    status: "Exposure ranked",
  },
  {
    num: "04",
    title: "Protect",
    body: "Policy blocks vulnerable services at the gateway or endpoint, with a governed exception workflow.",
    status: "1 service blocked by rule",
  },
  {
    num: "05",
    title: "Prove",
    body: "Readiness trend, CBOM and regulator-ready reports.",
    status: "✓ CBOM · report ready",
  },
] as const;

const READINESS = {
  ready: { label: "PQC ready", color: "var(--verify)" },
  vulnerable: { label: "Vulnerable", color: "var(--warn)" },
  legacy: { label: "Legacy", color: "var(--danger)" },
} as const;

const ROWS = [
  { service: "portal.bank.example:443", kex: "X25519MLKEM768", cert: "ECDSA P-256", ready: "ready", action: "—", tone: "var(--faint)" },
  { service: "ldaps://dc1:636", kex: "ECDHE P-256", cert: "RSA 2048", ready: "vulnerable", action: "P2 · plan this year", tone: "var(--warn)" },
  { service: "vpn-hq (IKEv2)", kex: "MODP-1024", cert: "RSA 1024", ready: "legacy", action: "P1 · blocked by rule", tone: "var(--danger)" },
] as const;

const COLUMNS = ["Service", "Key exchange", "Certificate", "Readiness", "Action"] as const;

// one template for the header and the rows, so the columns line up once the table opens out at xl
const GRID = "xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,0.95fr)_minmax(0,1.4fr)]";

const READY_SHARE = 43;

export default function PqcJourney() {
  const pinned = usePinnedMotion();
  const dark = useTheme() === "dark";

  return (
    <section data-dark-stage={dark ? "" : undefined} className="stage-surface relative border-b border-line">
      {pinned ? <Pinned length="300vh">{(progress) => <Scrubbed progress={progress} />}</Pinned> : <Played />}
    </section>
  );
}

function Scrubbed({ progress }: { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, STEPS.length);
  const seek = useStageSeek(STEPS.length);
  return <Stage active={active} compact onPick={seek} />;
}

/** below the pin gate the journey steps through once on its own when it arrives */
function Played() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (reduced) {
      setActive(STEPS.length - 1);
      return;
    }
    if (!inView || picked || active >= STEPS.length - 1) return;
    const id = window.setTimeout(() => setActive((a) => a + 1), active === 0 ? 2000 : 1600);
    return () => window.clearTimeout(id);
  }, [inView, reduced, picked, active]);

  return (
    <div ref={ref}>
      <Stage
        active={active}
        compact={false}
        onPick={(i) => {
          setPicked(true);
          setActive(i);
        }}
      />
    </div>
  );
}

function Stage({ active, compact, onPick }: { active: number; compact: boolean; onPick: (i: number) => void }) {
  return (
    <div className="relative w-full overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(50rem 30rem at 85% 20%, color-mix(in srgb, var(--brand-2) var(--wash-2), transparent), transparent 66%)",
        }}
      />

      <Shell className={`relative grid items-center gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16 ${compact ? "py-[clamp(3rem,7svh,5rem)]" : "py-20"}`}>
        <div>
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
          <h2
            className="mt-5 font-display leading-[1.06] tracking-[-0.04em]"
            style={{ fontSize: compact ? "clamp(1.6rem, min(2.8vw, 5svh), 2.5rem)" : "var(--text-head)" }}
          >
            <SplitText text={HEAD.headline} />
          </h2>

          <ol className={`space-y-1 ${compact ? "mt-[clamp(1.5rem,4svh,2.5rem)]" : "mt-10"}`}>
            {STEPS.map((s, i) => {
              const on = i === active;
              const past = i < active;
              return (
                <li key={s.title} className="relative border-t border-line py-3 first:border-t-0">
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => onPick(i)}
                    className="group flex w-full cursor-pointer items-baseline gap-4 text-left"
                  >
                    <span
                      className={`w-8 shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                        on ? "text-brand" : past ? "text-mute" : "text-faint"
                      }`}
                    >
                      {s.num}
                    </span>
                    <span
                      className={`font-display text-base font-bold tracking-[-0.02em] transition-colors duration-500 ${
                        on || past ? "text-ink" : "text-faint group-hover:text-ink"
                      }`}
                    >
                      {s.title}
                    </span>
                  </button>
                  {/* only the pinned stage has the scroll room to open one step at a time */}
                  <motion.p
                    initial={false}
                    animate={{ height: on || !compact ? "auto" : 0, opacity: on || !compact ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="overflow-hidden pl-12 text-sm leading-relaxed text-mute"
                  >
                    <span className="block pt-1.5">{s.body}</span>
                  </motion.p>
                </li>
              );
            })}
          </ol>
        </div>

        <Console active={active} />
      </Shell>
    </div>
  );
}

function Console({ active }: { active: number }) {
  const reduced = useReducedMotion();
  const inventoried = active >= 1;
  const assessed = active >= 2;
  const enforced = active >= 3;
  const proven = active >= 4;

  const share = useMotionValue(0);
  useEffect(() => {
    const to = assessed ? READY_SHARE : 0;
    if (reduced) {
      share.set(to);
      return;
    }
    const run = animate(share, to, { duration: 1.2, ease: EASE });
    return () => run.stop();
  }, [assessed, reduced, share]);
  const shareText = useTransform(share, (v) => (v < 0.5 ? "—" : `${Math.round(v)}%`));
  const fill = useTransform(share, (v) => v / 100);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-canvas-2 shadow-[0_30px_80px_-40px_rgba(13,11,26,0.35)]">
      {!reduced && (
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: inventoried ? 0 : 0.6 }}
          transition={{ duration: 0.6 }}
          className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-16"
          style={{
            background: "linear-gradient(180deg, transparent, color-mix(in srgb, var(--brand-3) 12%, transparent), transparent)",
          }}
        />
      )}

      <div className="relative flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <span className="min-w-0 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Cryptographic inventory · Example</span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          <span className="relative flex h-1.5 w-1.5">
            {!reduced && <span className="animate-ping-soft absolute inset-0 rounded-full bg-verify" />}
            <span className="relative h-1.5 w-1.5 rounded-full bg-verify" />
          </span>
          Live
        </span>
      </div>

      <div
        aria-hidden
        className={`relative hidden gap-x-3 border-b border-line px-5 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-faint xl:grid ${GRID}`}
      >
        {COLUMNS.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>

      <ul className="relative divide-y divide-line">
        {ROWS.map((r, i) => {
          const ready = READINESS[r.ready];
          const blocked = enforced && r.ready === "legacy";
          return (
            <motion.li
              key={r.service}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.25, ease: EASE }}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 px-5 py-3.5 transition-colors duration-500 ${GRID}`}
              style={{ background: blocked ? "color-mix(in srgb, var(--danger) 6%, transparent)" : "transparent" }}
            >
              <span className="min-w-0 truncate text-[13px] font-medium text-ink">{r.service}</span>

              <Slot on={assessed} className="col-start-2 row-start-1 justify-self-end xl:col-start-4 xl:justify-self-start">
                <span
                  className="inline-flex rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em]"
                  style={{ color: ready.color, borderColor: `color-mix(in srgb, ${ready.color} 45%, transparent)` }}
                >
                  <span className="sr-only">Readiness </span>
                  {ready.label}
                </span>
              </Slot>

              {/* below xl the detail drops to a second line; at xl each part takes its own column */}
              <span className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 xl:contents">
                <Slot on={inventoried} className="xl:col-start-2 xl:row-start-1">
                  <span className="font-mono text-[11px] text-mute">
                    <span className="sr-only">Key exchange </span>
                    {r.kex}
                  </span>
                </Slot>
                <Slot on={inventoried} className="xl:col-start-3 xl:row-start-1">
                  <span className="font-mono text-[11px] text-mute">
                    <span className="sr-only">Certificate </span>
                    {r.cert}
                  </span>
                </Slot>
                <Slot on={enforced} className="ml-auto xl:col-start-5 xl:row-start-1 xl:ml-0">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: r.tone }}>
                    <span className="sr-only">Action </span>
                    {r.action}
                  </span>
                </Slot>
              </span>
            </motion.li>
          );
        })}
      </ul>

      <div className="relative border-t border-line bg-panel px-5 py-4">
        <div aria-hidden className="h-1 overflow-hidden rounded-full bg-line">
          <motion.span className="block h-full origin-left rounded-full" style={{ scaleX: fill, background: "var(--brand-gradient)" }} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em]">
          <span className="text-faint">
            Readiness <motion.span className="tabular-nums text-ink">{shareText}</motion.span>
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3, ease: EASE }}
              className={proven ? "text-verify" : "text-faint"}
            >
              {STEPS[active].status}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** a cell that waits as a placeholder bar until its step arrives */
function Slot({ on, className = "", children }: { on: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span className={`grid items-center ${className}`}>
      <motion.span
        aria-hidden
        initial={false}
        animate={{ opacity: on ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        className="col-start-1 row-start-1 h-1.5 w-14 rounded-full bg-line"
      />
      <motion.span
        aria-hidden={!on}
        initial={false}
        animate={{ opacity: on ? 1 : 0, y: on ? 0 : 4 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="col-start-1 row-start-1"
      >
        {children}
      </motion.span>
    </span>
  );
}
