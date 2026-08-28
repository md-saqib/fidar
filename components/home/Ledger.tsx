"use client";

import { motion, useMotionValueEvent, type MotionValue } from "motion/react";
import { useState } from "react";
import { LEDGER } from "@/content/home";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * A stable 12-character digest for an entry.
 *
 * FNV-1a, then one mixing round to fill out the second word. It is not
 * cryptography and is not pretending to be — it exists so each principle
 * carries a fixed, plausible-looking identifier. Deterministic by
 * construction, which matters: a random value would differ between the server
 * render and the client and blow up hydration.
 */
function digest(input: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const a = h.toString(16).padStart(8, "0");
  const g = (Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0).toString(16).padStart(8, "0");
  return (a + g).slice(0, 12);
}

const ENTRIES = LEDGER.entries.map((e) => ({ ...e, hash: digest(e.title) }));

/**
 * One signed record. `state` is what the scroll is driving:
 * "pending" → "signing" → "signed".
 */
function Entry({
  entry,
  state,
}: {
  entry: (typeof ENTRIES)[number];
  state: "pending" | "signing" | "signed";
}) {
  const settled = state !== "pending";

  return (
    <motion.li
      animate={{ opacity: settled ? 1 : 0.24 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="relative grid grid-cols-[auto_1fr_auto] items-center gap-x-4 px-5 py-3.5 lg:gap-x-6 lg:px-7 lg:py-4"
    >
      {/* the accent bar marking the record currently being written */}
      <motion.span
        aria-hidden
        animate={{ scaleY: state === "signing" ? 1 : 0 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="absolute inset-y-0 left-0 w-[2px] origin-center"
        style={{ background: "linear-gradient(180deg, var(--human), var(--agent))" }}
      />

      <span className="font-mono text-[11px] text-faint">{entry.num}</span>

      <div className="min-w-0">
        <h3 className="font-display text-[15px] font-bold leading-snug tracking-[-0.015em] lg:text-base">
          {entry.title}
        </h3>
        <p className="mt-1 truncate text-xs text-mute lg:text-[13px]">{entry.body}</p>
      </div>

      <div className="flex items-center gap-3">
        <code className="hidden font-mono text-[10px] text-faint sm:block">{entry.hash}</code>
        {/* the tick draws itself the moment the record settles */}
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors duration-500 ${
            settled ? "border-verify" : "border-line"
          }`}
        >
          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" aria-hidden>
            <motion.path
              d="M2 6.2 4.7 9 10 3.4"
              stroke="var(--verify)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: settled ? 1 : 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            />
          </svg>
        </span>
        <span className="sr-only">{settled ? "Signed" : "Pending"}</span>
      </div>
    </motion.li>
  );
}

function LedgerStage({ progress }: { progress: MotionValue<number> }) {
  // -1 so the ledger starts genuinely empty rather than with the first record
  // already written before the section has been scrolled at all
  const [signed, setSigned] = useState(-1);

  useMotionValueEvent(progress, "change", (p) => {
    setSigned(Math.min(ENTRIES.length - 1, Math.floor(p * (ENTRIES.length + 0.5)) - 1));
  });

  const count = Math.max(0, signed + 1);
  const complete = count === ENTRIES.length;

  return (
    <Shell className="w-full">
      <div className="mx-auto max-w-4xl">
        <Reveal className="text-center">
          <Eyebrow className="justify-center">{LEDGER.eyebrow}</Eyebrow>
          <h2 className="mx-auto mt-5 max-w-2xl font-display font-bold leading-[1.08] tracking-[-0.03em] text-(length:--text-head)">
            {LEDGER.headline}
          </h2>
        </Reveal>

        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-canvas-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-3 lg:px-7">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Fidar principles · immutable record
            </span>
            <span className="font-mono text-[10px] tabular-nums text-faint">
              {count}/{ENTRIES.length} signed
            </span>
          </div>

          <ol className="divide-y divide-line">
            {ENTRIES.map((e, i) => (
              <Entry
                key={e.num}
                entry={e}
                state={i < signed ? "signed" : i === signed ? "signing" : "pending"}
              />
            ))}
          </ol>

          <div className="flex items-center justify-between border-t border-line px-5 py-3.5 lg:px-7">
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                complete ? "text-verify" : "text-faint"
              }`}
            >
              {complete ? "Chain intact · verified" : "Writing record…"}
            </span>
            <motion.span
              animate={{ opacity: complete ? 1 : 0.3 }}
              transition={{ duration: 0.5 }}
              className="font-mono text-[11px] uppercase tracking-[0.24em]"
            >
              {LEDGER.sign}
            </motion.span>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/** Below the pin gate every record is simply already signed and visible. */
function LedgerList() {
  return (
    <Shell className="py-20">
      <div className="mx-auto max-w-4xl">
        <Reveal className="text-center">
          <Eyebrow className="justify-center">{LEDGER.eyebrow}</Eyebrow>
          <h2 className="mx-auto mt-5 max-w-2xl font-display font-bold leading-[1.08] tracking-[-0.03em] text-(length:--text-head)">
            {LEDGER.headline}
          </h2>
        </Reveal>

        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-canvas-2">
          <ol className="divide-y divide-line">
            {ENTRIES.map((e) => (
              <Reveal key={e.num} amount={0.5}>
                <Entry entry={e} state="signed" />
              </Reveal>
            ))}
          </ol>
          <div className="flex items-center justify-between border-t border-line px-5 py-3.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-verify">
              Chain intact · verified
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em]">
              {LEDGER.sign}
            </span>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/**
 * The manifesto, staged as a tamper-evident ledger.
 *
 * The company's whole argument is that a claim should be provable rather than
 * asserted — so the section proves its own claims as you scroll, signing one
 * principle at a time until the chain closes. It replaces a block of fading
 * text that said the same words and demonstrated none of them.
 */
export default function Ledger() {
  const pinned = usePinnedMotion();

  if (!pinned) {
    return (
      <div className="border-y border-line">
        <LedgerList />
      </div>
    );
  }

  return (
    <Pinned length="400vh" className="border-y border-line">
      {(progress) => <LedgerStage progress={progress} />}
    </Pinned>
  );
}
