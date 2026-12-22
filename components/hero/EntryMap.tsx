"use client";

import { motion } from "motion/react";
import { PRODUCTS } from "@/lib/site";
import useCycle from "./useCycle";

const EASE = [0.16, 1, 0.3, 1] as const;

const PROBLEMS = [
  { label: "Account takeover", product: "Veri5" },
  { label: "Digital banking authentication", product: "Veri5" },
  { label: "Identity governance", product: "Identi5" },
  { label: "Legacy application Zero Trust", product: "Identi5" },
  { label: "Post-quantum readiness", product: "Quanti5" },
  { label: "Shadow AI discovery", product: "Agenti5" },
  { label: "AI action governance", product: "Agenti5" },
];

const ROWS = PROBLEMS.length;

const rampOf = (product: string) => `var(--brand-${PRODUCTS.findIndex((p) => p.label === product) + 1})`;

export default function EntryMap() {
  const { ref, index: active, reduced } = useCycle<HTMLDivElement>(PROBLEMS.length, 1800);
  const lit = PROBLEMS[active].product;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Seven trust problems, each routed to the Fidar product that answers it, all on one architecture"
      className="relative mx-auto grid h-[26rem] w-full max-w-[36rem] grid-cols-[minmax(0,1.15fr)_3.5rem_minmax(0,0.85fr)] items-stretch sm:h-[28rem] sm:grid-cols-[minmax(0,1.15fr)_5rem_minmax(0,0.85fr)]"
    >
      <ul className="grid items-center" style={{ gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))` }}>
        {PROBLEMS.map((p, i) => {
          const on = i === active;
          const color = rampOf(p.product);
          return (
            <motion.li
              key={p.label}
              initial={reduced ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 + i * 0.07, ease: EASE }}
            >
              <span
                className="flex items-center gap-2.5 rounded-xl border bg-canvas-2/80 px-3 py-2.5 text-[12.5px] leading-tight backdrop-blur transition-[border-color,color,transform] duration-500 sm:px-3.5"
                style={{
                  borderColor: on ? color : "var(--line)",
                  color: on ? "var(--ink)" : "var(--mute)",
                  transform: on ? "translateX(4px)" : undefined,
                }}
              >
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 shrink-0 rounded-full transition-opacity duration-500"
                  style={{ background: color, opacity: on ? 1 : 0.45 }}
                />
                {p.label}
              </span>
            </motion.li>
          );
        })}
      </ul>

      <svg aria-hidden viewBox={`0 0 100 ${ROWS * 100}`} preserveAspectRatio="none" className="h-full w-full" fill="none">
        {PROBLEMS.map((p, i) => {
          const y = (i + 0.5) * 100;
          const d = `M 0 ${y} C 55 ${y}, 45 ${ROWS * 50}, 100 ${ROWS * 50}`;
          const on = i === active;
          return (
            <g key={p.label}>
              <path d={d} stroke="var(--line-2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <path
                d={d}
                stroke={rampOf(p.product)}
                strokeWidth="1.8"
                vectorEffect="non-scaling-stroke"
                className={reduced ? undefined : "animate-flow"}
                style={{ opacity: on ? 1 : 0, transition: "opacity 0.5s" }}
              />
            </g>
          );
        })}
      </svg>

      <div className="flex items-center">
        <div className="relative isolate w-full overflow-hidden rounded-3xl p-px">
          <span
            aria-hidden
            className={`absolute left-1/2 top-1/2 -z-10 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2 ${reduced ? "" : "animate-orbit"}`}
            style={{
              animationDuration: "8s",
              background:
                "conic-gradient(from 0deg, transparent 0deg, var(--brand-1) 70deg, var(--brand-3) 130deg, var(--brand-5) 180deg, transparent 240deg)",
            }}
          />
          <span aria-hidden className="absolute inset-0 -z-20 bg-line-2" />

          <div className="relative rounded-[calc(1.5rem-1px)] bg-canvas-2 px-4 py-5 sm:px-5 sm:py-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-faint">One architecture</p>
            <ul className="mt-4 space-y-1.5">
              {PRODUCTS.map((p, i) => {
                const on = p.label === lit;
                const color = `var(--brand-${i + 1})`;
                return (
                  <li
                    key={p.label}
                    className="relative flex items-center justify-between overflow-hidden rounded-lg px-2.5 py-2 transition-colors duration-500"
                    style={{ background: on ? `color-mix(in srgb, ${color} 14%, transparent)` : "transparent" }}
                  >
                    <span
                      className="font-display text-base font-bold tracking-[-0.03em] transition-colors duration-500 sm:text-lg"
                      style={{ color: on ? color : "var(--ink)" }}
                    >
                      {p.label}
                    </span>
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full transition-transform duration-500"
                      style={{ background: color, transform: on ? "scale(1.6)" : "scale(1)" }}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
