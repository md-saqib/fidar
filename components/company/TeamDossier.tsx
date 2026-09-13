"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { setScrollLocked } from "@/lib/lenis";
import { PEOPLE, type Person } from "./team-data";

const EASE = [0.16, 1, 0.3, 1] as const;

const LINKEDIN_PATH =
  "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0Z";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// viewport rect of the card portrait that opened the dossier, with the scroll it was taken at
export type Rect = { left: number; top: number; width: number; scrollY: number };

export default function TeamDossier({
  person,
  origin,
  onClose,
  onStep,
}: {
  person: Person | null;
  origin: Rect | null;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  const reduced = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = person !== null;
  const index = person ? PEOPLE.findIndex((p) => p.id === person.id) : -1;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "ArrowRight") onStep(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, onStep]);

  useEffect(() => {
    setScrollLocked(open, "team");
    return () => setScrollLocked(false, "team");
  }, [open]);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open, person?.id]);

  return (
    <AnimatePresence>
      {person && (
        <motion.div
          key="dossier"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.3 }}
        >
          <div aria-hidden onClick={onClose} className="absolute inset-0 bg-canvas/80 backdrop-blur-xl" />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${person.name}, ${person.role}`}
            // fade only: the portrait measures its landing spot on the first frame
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}
            className="relative flex max-h-[90svh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-line-2 bg-canvas-2 shadow-[0_40px_120px_-60px_rgba(0,0,0,0.6)]"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: "var(--brand-gradient)" }} />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full opacity-25 blur-3xl"
              style={{ background: "var(--brand-gradient)" }}
            />

            <div className="relative flex shrink-0 items-center gap-3 border-b border-line px-5 py-4 sm:px-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
                {String(index + 1).padStart(2, "0")}
                <span className="text-faint/60"> / {String(PEOPLE.length).padStart(2, "0")}</span>
              </span>

              <div className="ml-auto flex items-center gap-2">
                <StepButton label="Previous team member" onClick={() => onStep(-1)} rotate={-45} />
                <StepButton label="Next team member" onClick={() => onStep(1)} rotate={135} />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close profile"
                  className="ml-1 flex h-9 items-center gap-2.5 rounded-full border border-line-2 bg-canvas-2 pl-4 pr-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink/40"
                >
                  Close
                  <span aria-hidden className="relative block h-3 w-3">
                    <span className="absolute left-0 top-1/2 h-px w-3 rotate-45 bg-current" />
                    <span className="absolute left-0 top-1/2 h-px w-3 -rotate-45 bg-current" />
                  </span>
                </button>
              </div>
            </div>

            {/* Lenis swallows wheel events while stopped, so the panel opts out */}
            <div data-lenis-prevent className="relative min-h-0 flex-1 overflow-y-auto px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
              <div className="grid gap-8 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)] md:gap-10">
                <div>
                  <Portrait person={person} origin={origin} />
                </div>

                <div key={person.id} className="min-w-0">
                  <Line delay={0.04}>
                    <h3 className="font-display text-[clamp(1.6rem,3.6vw,2.4rem)] font-bold leading-tight tracking-[-0.035em]">
                      {person.name}
                    </h3>
                  </Line>

                  <Line delay={0.09}>
                    <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-3">
                      <p className="text-sm font-medium text-ink">{person.role}</p>
                      {person.linkedin && (
                        <a
                          href={person.linkedin}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={`${person.name} on LinkedIn`}
                          className="-my-1.5 flex h-8 w-8 shrink-0 items-center justify-center text-mute transition-colors hover:text-brand"
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-3.5 w-3.5">
                            <path d={LINKEDIN_PATH} />
                          </svg>
                        </a>
                      )}
                    </div>
                  </Line>

                  <Line delay={0.13}>
                    <p className="mt-4 text-sm leading-relaxed text-mute">{person.tagline}</p>
                  </Line>

                  <div className="hairline my-7 h-px w-full" />

                  <Line delay={0.17}>
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">Key expertise</p>
                  </Line>

                  <ul className="mt-5 space-y-4">
                    {person.expertise.map((item, i) => (
                      <motion.li
                        key={item.lead}
                        initial={reduced ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 0.21 + i * 0.07, ease: EASE }}
                        className="flex gap-3 text-sm leading-relaxed text-mute"
                      >
                        <span
                          aria-hidden
                          className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: "var(--brand-gradient)" }}
                        />
                        <span>
                          <strong className="font-semibold text-ink">{item.lead}</strong>
                          {item.body ? ` ${item.body}` : null}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="relative hidden shrink-0 items-center gap-2 border-t border-line px-8 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-faint md:flex">
              <Key>Esc</Key> close
              <span className="mx-1 text-faint/40">·</span>
              <Key>←</Key>
              <Key>→</Key> browse the Team
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// a hand-rolled FLIP in viewport space, since the dialog is fixed and the card is not
function Portrait({ person, origin }: { person: Person; origin: Rect | null }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || !origin || reduced) return;

    const to = el.getBoundingClientRect();
    if (!to.width) return;

    const drift = window.scrollY - origin.scrollY;
    x.set(origin.left - to.left);
    y.set(origin.top - drift - to.top);
    scale.set(origin.width / to.width);

    const opts = { duration: 0.6, ease: EASE };
    const runs = [animate(x, 0, opts), animate(y, 0, opts), animate(scale, 1, opts)];
    return () => runs.forEach((r) => r.stop());
  }, [origin, reduced, x, y, scale]);

  return (
    <motion.div
      ref={ref}
      style={{ x, y, scale, transformOrigin: "top left" }}
      className="relative aspect-square w-full max-w-[240px] overflow-hidden rounded-2xl bg-panel-2"
    >
      <img src={person.photo} alt={person.name} width={720} height={720} className="h-full w-full object-cover" />
    </motion.div>
  );
}

function Line({ children, delay }: { children: React.ReactNode; delay: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function StepButton({ label, onClick, rotate }: { label: string; onClick: () => void; rotate: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-line-2 text-mute transition-colors hover:border-ink/40 hover:text-ink"
    >
      <span
        aria-hidden
        className="block h-2 w-2 border-l border-t border-current"
        style={{ transform: `rotate(${rotate}deg) translate(1px, 1px)` }}
      />
    </button>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return <span className="rounded border border-line-2 px-1.5 py-0.5 text-[9px] text-mute">{children}</span>;
}
