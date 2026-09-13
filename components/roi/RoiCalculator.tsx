"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { setScrollLocked } from "@/lib/lenis";
import Logo from "../Logo";
import ThemeToggle from "../ThemeToggle";
import { ClientCompare, ClientDialog, useClient } from "./ClientCompare";
import { Channels, Method, WorkshopCta } from "./Extras";
import Inputs from "./Inputs";
import Ledger from "./Ledger";
import { money, pct } from "./model";
import Panel from "./Panel";
import { Tween } from "./primitives";
import type { RoiModel } from "./useRoiModel";

const EASE = [0.16, 1, 0.3, 1] as const;

const FACTS = [
  { value: "17", label: "Cost drivers" },
  { value: "13", label: "Regions" },
  { value: "2024–25", label: "Published sources" },
];

export default function RoiCalculator({ roi, open, onClose }: { roi: RoiModel; open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const reduced = useReducedMotion();
  const { client, apply, clear, has } = useClient();
  const [dialog, setDialog] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { actions, result, sharpened } = roi;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    setScrollLocked(true, "roi");
    document.body.classList.add("roi-open");
    requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      setScrollLocked(false, "roi");
      document.body.classList.remove("roi-open");
      opener?.focus?.();
    };
  }, [open]);

  // a printed copy must never come out blurred or with folders shut
  useEffect(() => {
    if (!open) return;
    const before = () => {
      actions.expandForPrint();
      actions.calculate();
    };
    window.addEventListener("beforeprint", before);
    return () => window.removeEventListener("beforeprint", before);
  }, [open, actions]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !dialog) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dialog, onClose]);

  const print = useCallback(() => {
    actions.expandForPrint();
    actions.calculate();
    window.setTimeout(() => window.print(), 80);
  }, [actions]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="roi"
          id="roi-root"
          role="dialog"
          aria-modal="true"
          aria-label="Veri5 cost of fraud and ROI calculator"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="roi-root fixed inset-0 z-[70] overflow-y-auto overflow-x-hidden overscroll-contain bg-canvas text-ink"
        >
          <header className="roi-bar sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-xl">
            <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-3 px-4 py-3 lg:px-10">
              <div className="flex min-w-0 items-center gap-3">
                <Logo className="h-5 w-auto" />
                <span aria-hidden className="h-5 w-px bg-line-2" />
                <span className="hidden truncate font-mono text-[10px] uppercase tracking-[0.2em] text-mute sm:inline">Cost of fraud model</span>
                <span className="rounded-md px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white" style={{ background: "var(--brand-gradient)" }}>
                  Veri5
                </span>
              </div>

              <div className="roi-noprint flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDialog(true)}
                  aria-haspopup="dialog"
                  className="flex h-[38px] items-center gap-2 rounded-xl border border-line bg-canvas/40 px-3 text-sm text-mute transition-colors hover:border-line-2 hover:text-ink"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 21h18M6 21V7l6-4 6 4v14M10 9h.01M14 9h.01M10 13h.01M14 13h.01M10 17h.01M14 17h.01" />
                  </svg>
                  <span className="hidden max-w-[10rem] truncate sm:inline">{client.name ? client.name.slice(0, 16) : "Client"}</span>
                </button>
                <button
                  type="button"
                  onClick={print}
                  className="flex h-[38px] items-center gap-2 rounded-xl border border-line bg-canvas/40 px-3 text-sm text-mute transition-colors hover:border-line-2 hover:text-ink"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
                    <path d="M6 14h12v7H6z" />
                  </svg>
                  <span className="hidden sm:inline">Save as PDF</span>
                </button>
                <ThemeToggle />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close calculator"
                  className="flex h-[38px] items-center gap-2 rounded-xl bg-ink px-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
                >
                  <span className="hidden sm:inline">Close</span>
                  <span aria-hidden className="text-base leading-none">×</span>
                </button>
              </div>
            </div>
          </header>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[48rem]"
            style={{
              background:
                "radial-gradient(60% 55% at 22% 30%, color-mix(in srgb, var(--brand-2) var(--wash-1), transparent), transparent 72%), radial-gradient(50% 50% at 88% 45%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 72%)",
              maskImage: "linear-gradient(to bottom, black 55%, transparent)",
              WebkitMaskImage: "linear-gradient(to bottom, black 55%, transparent)",
            }}
          />

          <motion.div
            initial={reduced ? false : { y: 24 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative mx-auto max-w-[88rem] px-4 pb-32 lg:px-10 lg:pb-20"
          >
            <section className="relative grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-12 lg:py-14">
              <div>
                <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--brand-gradient)" }} />
                  Veri5 · ROI calculator
                </p>
                <h1 className="mt-4 font-display type-display">
                  Total cost of <span className="brand-text">fraud</span>
                </h1>

                <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Your estimated annual exposure</p>
                <p className="mt-2 font-display text-[clamp(3.25rem,8vw,6.5rem)] font-bold leading-[0.95] tabular-nums tracking-[-0.06em]">
                  <Tween value={result.exposure} format={money} duration={1200} restart="boot" />
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {sharpened && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas-2 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
                      <span aria-hidden className="text-verify">✓</span>
                      {pct(result.roi)} ROI · {money(result.net)} recovered
                    </span>
                  )}
                  {FACTS.map((f) => (
                    <span key={f.label} className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas-2/70 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                      <span className="text-ink">{f.value}</span> {f.label}
                    </span>
                  ))}
                </div>
              </div>

              {has ? (
                <ClientCompare roi={roi} client={client} />
              ) : (
                <button
                  type="button"
                  onClick={() => setDialog(true)}
                  className="roi-noprint group relative overflow-hidden rounded-3xl border border-dashed border-line-2 bg-canvas-2/70 p-6 text-left transition-colors hover:border-(--brand-3)"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ background: "var(--brand-gradient)" }}>
                    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 21h18M6 21V7l6-4 6 4v14M10 9h.01M14 9h.01M10 13h.01M14 13h.01M10 17h.01M14 17h.01" />
                    </svg>
                  </span>
                  <p className="mt-5 font-display text-xl font-bold tracking-[-0.03em]">Presenting to a client?</p>
                  <p className="mt-2 text-sm leading-relaxed text-mute">
                    Add their name and logo to turn this into a side-by-side fraud position — with a live ticker of what fraud costs them, and what Fidar
                    recovers.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-ink">
                    Personalise the model
                    <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </button>
              )}
            </section>

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
              <div className="space-y-5">
                <Inputs roi={roi} />
                <Ledger roi={roi} />
              </div>
              <aside className="lg:sticky lg:top-24">
                <Panel roi={roi} />
              </aside>
            </div>

            <div className="mt-16 space-y-12">
              <Channels />
              <WorkshopCta />
              <Method />
            </div>
          </motion.div>

          <div className="roi-noprint fixed inset-x-3 bottom-3 z-30 lg:hidden">
            <button
              type="button"
              onClick={actions.calculate}
              className="on-stage flex w-full items-center justify-between gap-4 rounded-2xl border border-line px-4 py-3 text-left shadow-2xl"
            >
              {sharpened ? (
                <>
                  <span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Return on investment</span>
                    <span className="font-display text-lg font-bold tabular-nums text-ink">{pct(result.roi)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Cost of fraud recovered</span>
                    <span className="brand-text font-display text-lg font-bold tabular-nums">{money(result.net)}</span>
                  </span>
                </>
              ) : (
                <>
                  <span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Current exposure</span>
                    <span className="font-display text-lg font-bold tabular-nums text-ink">{money(result.exposure)}</span>
                  </span>
                  <span className="btn-brand rounded-xl px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em]">Calculate</span>
                </>
              )}
            </button>
          </div>

          <ClientDialog
            open={dialog}
            client={client}
            onClose={() => setDialog(false)}
            onApply={(c) => {
              apply(c);
              setDialog(false);
            }}
            onClear={() => {
              clear();
              setDialog(false);
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
