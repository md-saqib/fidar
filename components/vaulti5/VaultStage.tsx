"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import useMediaQuery from "@/lib/useMediaQuery";

const EASE = [0.16, 1, 0.3, 1] as const;
const TICK = 2200;
const RESUME = 9000;
const AT_GATE = 0.45;
const AT_SERVER = 0.95;

const ITEMS = [
  { label: "Payment gateway", user: "svc-payments" },
  { label: "Core database", user: "db-admin" },
  { label: "Cloud console", user: "platform-ops" },
  { label: "Branch router", user: "net-admin" },
] as const;

const MEMBERS = ["Manager", "Payments", "Operations", "Contractor"] as const;
const LEAVER = 3;

const cipher = (seed: number) => {
  let h = Math.imul(seed + 101, 0x9e3779b1) >>> 0;
  let out = "";
  for (let i = 0; i < 12; i++) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
    out += ((h >>> 8) % 16).toString(16);
    if (i % 4 === 3 && i < 11) out += " ";
  }
  return out;
};

function Flash({ id, delay, className = "rounded-xl" }: { id: string; delay: number; className?: string }) {
  return (
    <motion.span
      key={id}
      aria-hidden
      initial={{ opacity: 0, scale: 1 }}
      animate={{ opacity: [0, 0.9, 0], scale: [1, 1, 1.08] }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      className={`pointer-events-none absolute -inset-px border ${className}`}
      style={{ borderColor: "var(--brand)" }}
    />
  );
}

export default function VaultStage({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  // what is drawn must match the server's first render; the preference applies once hydrated
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: "80px" });

  const [tick, setTick] = useState(0);
  const [members, setMembers] = useState<boolean[]>(() => MEMBERS.map(() => true));
  const [version, setVersion] = useState(7);
  const [removed, setRemoved] = useState<string | null>(null);
  const tickRef = useRef(0);
  const membersRef = useRef(members);
  const heldUntil = useRef(0);
  const noticeUntil = useRef(0);

  // only a removal rekeys the vault; granting access does not
  const setMember = (i: number, on: boolean) => {
    if (membersRef.current[i] === on) return;
    membersRef.current = membersRef.current.map((m, j) => (j === i ? on : m));
    setMembers(membersRef.current);
    setRemoved(on ? null : MEMBERS[i]);
    if (on) return;
    setVersion((v) => v + 1);
    noticeUntil.current = Date.now() + TICK - 200;
  };

  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => {
      tickRef.current += 1;
      setTick(tickRef.current);
      if (Date.now() >= noticeUntil.current) setRemoved(null);
      if (Date.now() < heldUntil.current) return;
      const beat = tickRef.current % 8;
      if (beat === 3) setMember(LEAVER, false);
      if (beat === 7) setMember(LEAVER, true);
    }, TICK);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  const toggle = (i: number) => {
    heldUntil.current = Date.now() + RESUME;
    setMember(i, !members[i]);
  };

  const n = ITEMS.length;
  const active = tick % n;
  const status = removed ? `${removed} removed · vault rekeyed` : `Sealing · ${ITEMS[active].label}`;

  return (
    <div ref={rootRef} className={`@container ${className}`}>
      <div className="relative rounded-3xl border border-line bg-canvas-2 p-4 shadow-[0_30px_80px_-40px_rgba(13,11,26,0.35)] @md:p-5 @xl:p-7">
        <div aria-hidden className="flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.16em] text-faint @xl:text-[10px]">
          <span className="flex min-w-0 items-center gap-2">
            <span className="relative h-1.5 w-1.5 shrink-0 rounded-full bg-verify">
              {!still && <span className="animate-ping-soft absolute inset-0 rounded-full bg-verify" />}
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={status}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25, ease: EASE }}
                className={`truncate ${removed ? "text-ink" : ""}`}
              >
                {status}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="hidden shrink-0 @md:inline">AES-256 · a key per item</span>
        </div>

        <div
          aria-hidden
          className="mt-4 grid grid-cols-[minmax(0,1fr)_3.75rem_minmax(0,1fr)] gap-x-3 @md:grid-cols-[minmax(0,1fr)_4.75rem_minmax(0,1fr)] @md:gap-x-4 @xl:mt-5 @xl:grid-cols-[minmax(0,1fr)_5.75rem_minmax(0,1fr)] @xl:gap-x-6"
        >
          <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-mute @xl:text-[10px]">On the device</span>
          <span />
          <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-mute @xl:text-[10px]">On the server</span>

          <div className="mt-3 grid gap-2 @xl:gap-2.5">
            {ITEMS.map((item, i) => (
              <motion.div
                key={item.label}
                initial={reduced ? false : { opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.35 + i * 0.07, ease: EASE }}
                className="relative rounded-xl border bg-canvas px-2.5 py-2.5 font-mono transition-colors duration-500 @md:px-3 @xl:px-4 @xl:py-3"
                style={{ borderColor: i === active ? "color-mix(in srgb, var(--brand) 45%, var(--line))" : "var(--line)" }}
              >
                <span className="block truncate text-[8.5px] uppercase tracking-[0.1em] text-ink @md:text-[9.5px] @xl:text-[11px]">{item.label}</span>
                <span className="mt-1 block truncate text-[8.5px] text-faint @md:text-[9.5px] @xl:text-[10.5px]">{item.user}</span>
                <span
                  className="absolute left-full top-1/2 h-px w-3 transition-colors duration-500 @md:w-4 @xl:w-6"
                  style={{ background: i === active ? "var(--brand)" : "var(--line-2)" }}
                />
                {i === active && !still && <Flash id={`d${tick}`} delay={0} />}
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={reduced ? false : { opacity: 0, scaleY: 0.86 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
            className="relative mt-3 flex flex-col items-center justify-center gap-3 rounded-2xl border"
            style={{
              borderColor: "color-mix(in srgb, var(--brand) 42%, transparent)",
              background:
                "linear-gradient(180deg, color-mix(in srgb, var(--brand-2) 16%, transparent), color-mix(in srgb, var(--brand-5) 16%, transparent))",
            }}
          >
            {!still && <Flash id={`g${tick}`} delay={AT_GATE} className="rounded-2xl" />}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-canvas-2 shadow-[0_10px_30px_-10px_rgba(13,11,26,0.6)] @xl:h-14 @xl:w-14">
              <motion.svg
                viewBox="0 0 48 48"
                className="h-[80%] w-[80%]"
                fill="none"
                stroke="currentColor"
                initial={false}
                animate={{ rotate: tick * 60 }}
                transition={{ type: "spring", stiffness: 110, damping: 14, delay: still ? 0 : AT_GATE }}
              >
                <circle cx="24" cy="24" r="20" strokeWidth="3" strokeDasharray="1.4 9.07" />
                <circle cx="24" cy="24" r="12" strokeWidth="2.4" />
                <path d="M24 5v14M40.5 33.5l-12.2-7M7.5 33.5l12.2-7" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="24" cy="24" r="3.4" fill="currentColor" stroke="none" />
              </motion.svg>
            </span>
            <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-ink @md:text-[10px] @xl:text-[11px]">Vaulti5</span>
          </motion.div>

          <div className="mt-3 grid gap-2 @xl:gap-2.5">
            {ITEMS.map((item, i) => {
              // the tick this row was last sealed on, so its ciphertext only changes when it is written again
              const sealed = tick - ((((tick - i) % n) + n) % n);
              const text = cipher(sealed);
              return (
                <motion.div
                  key={item.label}
                  initial={reduced ? false : { opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.45 + i * 0.07, ease: EASE }}
                  className="relative rounded-xl border border-line bg-canvas px-2.5 py-2.5 font-mono @md:px-3 @xl:px-4 @xl:py-3"
                >
                  <span className="block truncate text-[8.5px] uppercase tracking-[0.1em] text-faint @md:text-[9.5px] @xl:text-[11px]">Ciphertext</span>
                  <span className="mt-1 block overflow-hidden whitespace-nowrap text-[8.5px] text-ink @md:text-[9.5px] @xl:text-[10.5px]">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={text}
                        initial={{ opacity: 0, filter: "blur(4px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, filter: "blur(4px)" }}
                        transition={{ duration: 0.3, delay: still ? 0 : AT_SERVER, ease: EASE }}
                        className="inline-block"
                      >
                        {text}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span
                    className="absolute right-full top-1/2 h-px w-3 transition-colors duration-500 @md:w-4 @xl:w-6"
                    style={{ background: i === active ? "var(--brand)" : "var(--line-2)", transitionDelay: i === active && !still ? "600ms" : "0ms" }}
                  />
                  {i === active && !still && <Flash id={`s${tick}`} delay={AT_SERVER} />}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* who holds the vault key: it runs on its own, or remove someone yourself */}
        <div role="group" aria-label="Shared vault access" className="mt-4 grid grid-cols-2 gap-2 @md:grid-cols-4 @xl:mt-5">
          {MEMBERS.map((label, i) => {
            const on = members[i];
            return (
              <motion.button
                key={label}
                type="button"
                disabled={i === 0}
                aria-pressed={on}
                onClick={() => toggle(i)}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + i * 0.06, ease: EASE }}
                className="flex flex-col items-start gap-1 rounded-xl border px-2.5 py-2.5 text-left font-mono uppercase transition-colors duration-300 enabled:cursor-pointer enabled:hover:bg-panel @xl:px-4 @xl:py-3"
                style={{ borderColor: on ? "var(--line)" : "color-mix(in srgb, var(--danger) 50%, var(--line))" }}
              >
                <span className={`text-[8.5px] tracking-[0.12em] transition-colors duration-300 @xl:text-[10px] ${on ? "text-ink" : "text-faint line-through"}`}>
                  {label}
                </span>
                <span
                  className="text-[8px] tracking-[0.12em] transition-colors duration-300 @xl:text-[9px]"
                  style={{ color: on ? "var(--verify)" : "var(--danger)" }}
                >
                  {on ? "Has access" : "Removed"}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div
          aria-hidden
          className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.16em] text-faint @xl:mt-5 @xl:text-[10px]"
        >
          <span>
            Vault key{" "}
            <motion.span key={version} initial={{ color: "var(--brand)" }} animate={{ color: "var(--ink)" }} transition={{ duration: 1.6 }} className="tabular-nums">
              v{version}
            </motion.span>
          </span>
          <span>Plaintext on the server: none</span>
        </div>
      </div>
    </div>
  );
}
