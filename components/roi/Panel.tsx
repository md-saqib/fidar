"use client";

import { motion, useReducedMotion } from "motion/react";
import { CAT_KEYS, costItems, money, pct, rate } from "./model";
import { Tween } from "./primitives";
import type { RoiModel } from "./useRoiModel";

const REVEAL_MS = 1600;

export default function Panel({ roi }: { roi: RoiModel }) {
  const { result, sharpened, actions } = roi;
  const reduced = useReducedMotion();
  const shares = CAT_KEYS.map((k) => ({ key: k, v: result.catTotals[k] })).filter((c) => c.v > 0);

  return (
    <div className="on-stage relative overflow-hidden rounded-2xl border border-line shadow-[0_30px_70px_-40px_rgba(10,6,18,0.7)]">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(80% 50% at 100% 0%, color-mix(in srgb, var(--brand-3) 22%, transparent), transparent 70%), radial-gradient(70% 40% at 0% 100%, color-mix(in srgb, var(--brand-1) 18%, transparent), transparent 70%)",
        }}
      />

      <div className="relative flex items-center justify-between border-b border-line px-5 py-3.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Annual position</span>
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          <span className="relative flex h-1.5 w-1.5">
            {!reduced && <span className="animate-ping-soft absolute inset-0 rounded-full bg-verify" />}
            <span className="relative h-1.5 w-1.5 rounded-full bg-verify" />
          </span>
          Live
        </span>
      </div>

      <div className="relative px-5 pb-5 pt-5">
        <button
          type="button"
          onClick={actions.calculate}
          disabled={sharpened}
          className={`roi-noprint group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] transition-all duration-500 ${
            sharpened ? "border border-line bg-panel text-mute" : "btn-brand text-white"
          }`}
        >
          {!sharpened && !reduced && (
            <span aria-hidden className="animate-sheen absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          )}
          {sharpened ? (
            <span aria-hidden className="text-verify">✓</span>
          ) : (
            <svg aria-hidden viewBox="0 0 24 24" className="relative h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
            </svg>
          )}
          <span className="relative">{sharpened ? "Calculated" : "Calculate"}</span>
        </button>

        <dl className="mt-5 divide-y divide-line">
          <Line label="Current exposure" sub={`${rate(result.effPerCustomer)} per customer, per year`}>
            <Tween value={result.exposure} format={money} />
          </Line>
          <Line label="Fidar license" sub={`${rate(result.fee)} across ${Math.round(result.enrolled).toLocaleString("en-US")} enrolled customers`}>
            <Tween value={result.licence} format={money} />
          </Line>

          <div className={`relative transition-[filter,opacity] duration-700 ${sharpened ? "" : "select-none opacity-70 blur-[7px]"}`} aria-hidden={!sharpened}>
            <Line label="Return on investment" sub="Year one, at 100% fraud reduction on enrolled customers">
              {sharpened ? <Tween value={result.roi} format={pct} duration={REVEAL_MS} restart="on" /> : "0%"}
            </Line>
            <Line label="Cost of fraud recovered" sub="Net of the Fidar license" big>
              {sharpened ? <Tween value={result.net} format={money} duration={REVEAL_MS} restart="on" className="brand-text" /> : "$0"}
            </Line>
          </div>
        </dl>

        {!sharpened && (
          <p className="roi-noprint -mt-2 mb-1 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-(--brand-3)">
            Press calculate to reveal the saving
          </p>
        )}

        <div className="mt-5 border-t border-line pt-5">
          <div aria-hidden className="flex h-2.5 overflow-hidden rounded-full bg-panel-2">
            {shares.map((c) => (
              <motion.i
                key={c.key}
                layout
                className="block h-full"
                style={{ width: `${(c.v / result.total) * 100}%`, background: costItems[c.key].color }}
              />
            ))}
          </div>
          <ul className="mt-4 space-y-2">
            {shares.length === 0 && <li className="text-xs text-faint">No costs entered yet</li>}
            {shares.map((c) => (
              <li key={c.key} className="grid grid-cols-[0.625rem_1fr_auto_3rem] items-center gap-2.5 text-xs">
                <i aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: costItems[c.key].color }} />
                <span className="truncate text-mute">{costItems[c.key].name}</span>
                <span className="font-mono tabular-nums text-ink">{money(c.v)}</span>
                <span className="text-right font-mono tabular-nums text-faint">{((c.v / result.total) * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 border-t border-line pt-4 text-[11px] leading-relaxed text-faint">
          Figures update as you edit any input. Nothing is sent anywhere — the model runs entirely in your browser.
        </p>
      </div>
    </div>
  );
}

function Line({ label, sub, big, children }: { label: string; sub: string; big?: boolean; children: React.ReactNode }) {
  return (
    <div className="py-3.5">
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{label}</dt>
      <dd className={`mt-1 font-display font-bold tabular-nums tracking-[-0.04em] text-ink ${big ? "text-[2.4rem] leading-none" : "text-2xl"}`}>{children}</dd>
      <dd className="mt-1 text-[11px] text-faint">{sub}</dd>
    </div>
  );
}
