"use client";

import { motion } from "motion/react";
import { PRODUCTS } from "@/lib/site";
import useCycle from "./useCycle";

const EASE = [0.16, 1, 0.3, 1] as const;

const DWELL = 2600;

export default function DemoAgenda() {
  const { ref, index: active, reduced } = useCycle<HTMLDivElement>(PRODUCTS.length, DWELL);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[30rem]">
      <div className="relative isolate overflow-hidden rounded-3xl p-px">
        <span
          aria-hidden
          className={`absolute left-1/2 top-1/2 -z-10 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 ${reduced ? "" : "animate-orbit"}`}
          style={{
            animationDuration: "9s",
            background:
              "conic-gradient(from 0deg, transparent 0deg, var(--brand-1) 70deg, var(--brand-3) 130deg, var(--brand-5) 180deg, transparent 240deg)",
          }}
        />
        <span aria-hidden className="absolute inset-0 -z-20 bg-line-2" />

        <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-canvas-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Your walkthrough</span>
            <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
              Tailored to your stack
            </span>
          </div>

          <ol className="divide-y divide-line">
            {PRODUCTS.map((p, i) => {
              const on = i === active;
              const color = `var(--brand-${i + 1})`;
              return (
                <motion.li
                  key={p.label}
                  initial={reduced ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.55 + i * 0.08, ease: EASE }}
                  className="relative px-5 py-4 transition-colors duration-500"
                  style={{ background: on ? `color-mix(in srgb, ${color} 7%, transparent)` : undefined }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-3 left-0 w-[3px] rounded-full transition-opacity duration-500"
                    style={{ background: color, opacity: on ? 1 : 0 }}
                  />

                  <div className="flex items-center gap-4">
                    <span className="w-5 font-mono text-[11px] tabular-nums text-faint">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className="font-display text-lg font-bold tracking-[-0.03em] transition-colors duration-500"
                      style={{ color: on ? color : "var(--ink)" }}
                    >
                      {p.label}
                    </span>
                    <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{p.plane}</span>
                  </div>

                  <div
                    className="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}
                  >
                    <div className="overflow-hidden">
                      <p className="pl-9 pt-2 text-sm text-mute">{p.note}</p>
                      <div aria-hidden className="ml-9 mt-3 h-[2px] overflow-hidden rounded-full bg-line">
                        {on && (
                          <motion.span
                            key={active}
                            initial={{ scaleX: reduced ? 1 : 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: DWELL / 1000, ease: "linear" }}
                            className="block h-full origin-left"
                            style={{ background: color }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
