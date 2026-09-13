"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import useCycle from "./useCycle";

const EASE = [0.16, 1, 0.3, 1] as const;

const CONTROLS = [
  { label: "Device-bound identity", detail: "User · device · app bound" },
  { label: "Interaction signed", detail: "Signature over the request" },
  { label: "Domain-bound authentication", detail: "Genuine origin confirmed" },
  { label: "Device integrity", detail: "No root, jailbreak or malware" },
  { label: "Algorithm-agile core", detail: "PQC-ready suite negotiated" },
];

// one pass: each control checked in turn, then the seal holds for two beats
const STEPS = CONTROLS.length + 2;

const hash = (seed: number) => {
  let h = 0x811c9dc5 ^ seed;
  let out = "";
  for (let i = 0; i < 8; i++) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
    out += (h % 16).toString(16);
  }
  return out;
};

export default function VerifyConsole() {
  const { ref, index, reduced } = useCycle<HTMLDivElement>(STEPS, 1100, STEPS - 1);
  const sealed = index >= CONTROLS.length;
  const done = Math.min(index, CONTROLS.length);
  const proof = useMemo(() => hash(sealed ? 7 : index), [sealed, index]);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[32rem]">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-10 -z-10 rounded-full blur-3xl transition-opacity duration-700"
        style={{
          opacity: sealed ? 1 : 0.5,
          background: "radial-gradient(closest-side, color-mix(in srgb, var(--verify) 22%, transparent), transparent)",
        }}
      />

      <div className="relative overflow-hidden rounded-3xl border border-line bg-canvas-2 shadow-[0_30px_80px_-40px_rgba(13,11,26,0.35)]">
        {!reduced && (
          <span
            aria-hidden
            className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-16 opacity-60"
            style={{
              background: "linear-gradient(180deg, transparent, color-mix(in srgb, var(--brand-3) 12%, transparent), transparent)",
            }}
          />
        )}

        <div className="relative flex items-center justify-between border-b border-line px-5 py-3.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Interaction · verify</span>
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
            <span className="relative flex h-1.5 w-1.5">
              {!reduced && <span className="animate-ping-soft absolute inset-0 rounded-full bg-verify" />}
              <span className="relative h-1.5 w-1.5 rounded-full bg-verify" />
            </span>
            Live
          </span>
        </div>

        <ul className="relative divide-y divide-line">
          {CONTROLS.map((c, i) => {
            const state = i < done ? "ok" : i === index ? "run" : "wait";
            return (
              <motion.li
                key={c.label}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + i * 0.07, ease: EASE }}
                className="flex items-center gap-4 px-5 py-3.5"
              >
                <span className="relative flex h-6 w-6 shrink-0 items-center justify-center">
                  {state === "run" && (
                    <span
                      aria-hidden
                      className="animate-orbit absolute inset-0 rounded-full border-2 border-line border-t-(--brand-3)"
                      style={{ animationDuration: "0.9s" }}
                    />
                  )}
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] transition-colors duration-300"
                    style={{
                      background: state === "ok" ? "var(--verify)" : "transparent",
                      color: state === "ok" ? "#fff" : "var(--faint)",
                      border: state === "wait" ? "1px solid var(--line-2)" : undefined,
                    }}
                  >
                    {state === "ok" ? "✓" : ""}
                  </span>
                </span>

                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-medium transition-colors duration-300 ${state === "wait" ? "text-mute" : "text-ink"}`}>
                    {c.label}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                    {c.detail}
                  </span>
                </span>

                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] transition-colors duration-300"
                  style={{ color: state === "ok" ? "var(--verify)" : state === "run" ? "var(--brand-3)" : "var(--faint)" }}
                >
                  {state === "ok" ? "Verified" : state === "run" ? "Checking" : "Queued"}
                </span>
              </motion.li>
            );
          })}
        </ul>

        <div className="relative border-t border-line bg-panel px-5 py-4">
          <div aria-hidden className="h-1 overflow-hidden rounded-full bg-line">
            <span
              className="block h-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `scaleX(${done / CONTROLS.length})`, background: "var(--brand-gradient)" }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className={sealed ? "text-verify" : "text-faint"}>{sealed ? "✓ Sealed · non-repudiable" : `${done} / ${CONTROLS.length} controls`}</span>
            <span className="text-faint">
              Proof <span className="text-ink tabular-nums">{proof}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
