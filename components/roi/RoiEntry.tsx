"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";
import { CAT_KEYS, REGIONS, costItems, money } from "./model";
import { Tween } from "./primitives";
import RoiCalculator from "./RoiCalculator";
import useRoiModel from "./useRoiModel";

const EASE = [0.16, 1, 0.3, 1] as const;
const HASH = "#roi-calculator";

const POINTS = [
  "17 cost drivers across fraud, operations, friction and cards",
  "Regional benchmarks for 13 markets — or your own figures",
  "Personalise for a client, then save it as a PDF",
];

const LOG_MIN = 5;
const LOG_MAX = Math.log10(50_000_000);
const toSlider = (n: number) => Math.round(((Math.log10(Math.max(100_000, n)) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 1000);
const fromSlider = (v: number) => Math.round(10 ** (LOG_MIN + (v / 1000) * (LOG_MAX - LOG_MIN)) / 10_000) * 10_000;

const CalcIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
  </svg>
);

export default function RoiEntry() {
  const roi = useRoiModel();
  const { model, result, actions } = roi;
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.15 });
  const [past, setPast] = useState(false);

  const openCalc = useCallback(() => {
    setOpen(true);
    history.replaceState(null, "", HASH);
  }, []);

  const closeCalc = useCallback(() => {
    setOpen(false);
    if (location.hash === HASH) history.replaceState(null, "", location.pathname + location.search);
  }, []);

  useEffect(() => {
    const sync = () => setOpen(location.hash === HASH);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (el) setPast(el.getBoundingClientRect().top < window.innerHeight * 0.4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const customers = result.customers;
  const shares = CAT_KEYS.map((k) => ({ key: k, v: result.catTotals[k] })).filter((c) => c.v > 0);

  return (
    <>
      <section ref={sectionRef} id="roi" className="relative overflow-hidden border-b border-line py-20 lg:py-28">
        <Shell>
          <div className="relative isolate overflow-hidden rounded-[2rem] p-px">
            <span
              aria-hidden
              className={`absolute left-1/2 top-1/2 -z-10 aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2 ${reduced ? "" : "animate-orbit"}`}
              style={{
                animationDuration: "10s",
                background:
                  "conic-gradient(from 0deg, transparent 0deg, var(--brand-1) 60deg, var(--brand-3) 120deg, var(--brand-5) 170deg, transparent 230deg)",
              }}
            />
            <span aria-hidden className="absolute inset-0 -z-20 bg-line" />

            <div className="relative overflow-hidden rounded-[calc(2rem-1px)] bg-canvas-2">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(40rem 26rem at 0% 0%, color-mix(in srgb, var(--brand-2) calc(var(--wash-1) * 0.8), transparent), transparent 70%), radial-gradient(34rem 24rem at 100% 100%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 70%)",
                }}
              />

              <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:p-14">
                <div className="flex flex-col">
                  <Reveal>
                    <div className="flex flex-wrap items-center gap-3">
                      <Eyebrow>Cost of fraud model</Eyebrow>
                      <span className="rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white" style={{ background: "var(--brand-gradient)" }}>
                        ROI calculator
                      </span>
                    </div>
                    <h2 className="mt-5 font-display type-head">
                      <span className="block">
                        <SplitText text="What is fraud really costing you?" />
                      </span>
                      <span className="block">
                        <LineReveal text="Put a number on it." delay={0.25} className="brand-text" />
                      </span>
                    </h2>
                    <p className="mt-5 max-w-lg text-base leading-relaxed text-mute lg:text-lg">
                      Model your institution’s annual fraud cost exposure, and what a passwordless deployment recovers.
                    </p>
                  </Reveal>

                  <ul className="mt-7 space-y-3">
                    {POINTS.map((p, i) => (
                      <motion.li
                        key={p}
                        initial={reduced ? false : { opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.8 }}
                        transition={{ duration: 0.5, delay: 0.2 + i * 0.1, ease: EASE }}
                        className="flex items-start gap-3 text-sm text-ink"
                      >
                        <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] text-white" style={{ background: `var(--brand-${[1, 3, 5][i]})` }}>
                          ✓
                        </span>
                        {p}
                      </motion.li>
                    ))}
                  </ul>

                  <Reveal delay={200} className="mt-9 lg:mt-auto lg:pt-9">
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={openCalc}
                        className="btn-brand group relative inline-flex items-center gap-3 overflow-hidden rounded-xl px-7 py-4 text-sm font-medium"
                      >
                        {!reduced && <span aria-hidden className="animate-sheen absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />}
                        <CalcIcon className="relative h-4 w-4" />
                        <span className="relative">Open the ROI calculator</span>
                        <span aria-hidden className="relative transition-transform duration-300 group-hover:translate-x-1">
                          →
                        </span>
                      </button>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">Runs in your browser · nothing is sent</span>
                    </div>
                  </Reveal>
                </div>

                <Reveal mode="scale" delay={120}>
                  <div className="on-stage relative overflow-hidden rounded-3xl border border-line shadow-[0_40px_90px_-50px_rgba(10,6,18,0.8)]">
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(70% 50% at 100% 0%, color-mix(in srgb, var(--brand-3) 24%, transparent), transparent 70%), radial-gradient(60% 40% at 0% 100%, color-mix(in srgb, var(--brand-1) 20%, transparent), transparent 70%)",
                      }}
                    />

                    <div className="relative flex items-center justify-between border-b border-line px-5 py-3.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Quick estimate</span>
                      <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                        <span className="relative flex h-1.5 w-1.5">
                          {!reduced && <span className="animate-ping-soft absolute inset-0 rounded-full bg-verify" />}
                          <span className="relative h-1.5 w-1.5 rounded-full bg-verify" />
                        </span>
                        Live
                      </span>
                    </div>

                    <div className="relative space-y-6 p-5 sm:p-6">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="roi-quick-region" className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                            Region
                          </label>
                          <select
                            id="roi-quick-region"
                            value={model.region}
                            onChange={(e) => actions.setRegion(e.target.value)}
                            className="mt-2 w-full appearance-none rounded-xl border border-line bg-panel px-3.5 py-2.5 text-sm text-ink outline-none focus:border-(--brand-3)"
                          >
                            {REGIONS.map((g) => (
                              <optgroup key={g.group} label={g.group}>
                                {g.options.map((o) => (
                                  <option key={o.value} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                        <div>
                          <div className="flex items-baseline justify-between">
                            <label htmlFor="roi-quick-customers" className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                              Digital customers
                            </label>
                            <span className="font-mono text-xs tabular-nums text-ink">{customers.toLocaleString("en-US")}</span>
                          </div>
                          <input
                            id="roi-quick-customers"
                            type="range"
                            min={0}
                            max={1000}
                            value={toSlider(customers)}
                            onChange={(e) => actions.setCustomers(String(fromSlider(parseFloat(e.target.value))))}
                            className="roi-range mt-4 w-full"
                            style={{
                              background: `linear-gradient(90deg, var(--brand-1), var(--brand-3) ${toSlider(customers) / 10}%, var(--line-2) ${toSlider(customers) / 10}%)`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Estimated annual exposure</p>
                        <p className="mt-2 font-display text-[clamp(2.75rem,5vw,4.25rem)] font-bold leading-none tabular-nums tracking-[-0.055em] text-ink">
                          <Tween value={result.exposure} format={money} />
                        </p>
                        <div aria-hidden className="mt-4 flex h-2 overflow-hidden rounded-full bg-panel-2">
                          {shares.map((c) => (
                            <motion.i key={c.key} layout className="block h-full" style={{ width: `${(c.v / result.total) * 100}%`, background: costItems[c.key].color }} />
                          ))}
                        </div>
                        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                          {shares.map((c) => (
                            <li key={c.key} className="flex items-center gap-1.5 text-[11px] text-mute">
                              <i aria-hidden className="h-2 w-2 rounded-[2px]" style={{ background: costItems[c.key].color }} />
                              {costItems[c.key].name}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={openCalc}
                        className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-panel px-4 py-3.5 text-left transition-colors hover:border-line-2"
                      >
                        <span>
                          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-faint">Fidar recovers</span>
                          <span className="brand-text block select-none font-display text-2xl font-bold tabular-nums tracking-[-0.04em] blur-[6px]" aria-hidden>
                            {money(Math.max(0, result.net))}
                          </span>
                          <span className="sr-only">Open the calculator to reveal the saving</span>
                        </span>
                        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
                          <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="5" y="11" width="14" height="10" rx="2" />
                            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                          </svg>
                          Reveal
                          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                            →
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </Shell>
      </section>

      <AnimatePresence>
        {past && !inView && !open && (
          <motion.button
            type="button"
            onClick={openCalc}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-line bg-canvas-2/90 py-2 pl-2 pr-4 shadow-[0_20px_50px_-20px_rgba(13,11,26,0.45)] backdrop-blur-xl"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ background: "var(--brand-gradient)" }}>
              {!reduced && <span aria-hidden className="animate-ping-soft absolute inset-0 rounded-lg" style={{ background: "var(--brand-gradient)" }} />}
              <CalcIcon className="relative h-4 w-4" />
            </span>
            <span className="text-left">
              <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-faint">ROI calculator</span>
              <span className="block text-sm font-medium text-ink">
                {money(result.exposure)} <span className="text-faint">exposure</span>
              </span>
            </span>
            <span aria-hidden className="text-ink transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <RoiCalculator roi={roi} open={open} onClose={closeCalc} />
    </>
  );
}
