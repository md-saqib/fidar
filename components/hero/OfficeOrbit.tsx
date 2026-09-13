"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { OFFICES } from "@/lib/site";
import Logo from "../Logo";
import useCycle from "./useCycle";

const EASE = [0.16, 1, 0.3, 1] as const;

// corners of the orbit, as % of the square: top-left, top-right, bottom-right, bottom-left
const SEATS = [
  { x: 14, y: 18 },
  { x: 86, y: 22 },
  { x: 84, y: 80 },
  { x: 16, y: 76 },
];

const RAMP = ["var(--brand-1)", "var(--brand-2)", "var(--brand-4)", "var(--brand-5)"];

function useClocks() {
  const [times, setTimes] = useState<string[] | null>(null);

  useEffect(() => {
    const fmts = OFFICES.map(
      (o) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: o.tz }),
    );
    const tick = () => setTimes(fmts.map((f) => f.format(new Date())));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return times;
}

export default function OfficeOrbit() {
  const { ref, index: active, reduced } = useCycle<HTMLDivElement>(OFFICES.length, 2200);
  const times = useClocks();

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Fidar offices in ${OFFICES.map((o) => o.city).join(", ")}`}
      className="relative mx-auto aspect-square w-full max-w-[32rem]"
    >
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <circle cx="50" cy="50" r="46" stroke="var(--line)" strokeWidth="0.25" />
        <g className={reduced ? undefined : "animate-orbit"} style={{ transformOrigin: "50px 50px", animationDuration: "60s" }}>
          <circle cx="50" cy="50" r="36" stroke="var(--line-2)" strokeWidth="0.3" strokeDasharray="0.6 2.4" strokeLinecap="round" />
          <circle cx="50" cy="14" r="0.9" fill="var(--brand-3)" />
        </g>
        <circle cx="50" cy="50" r="24" stroke="var(--line)" strokeWidth="0.25" />

        {SEATS.map((s, i) => (
          <g key={i}>
            <line x1="50" y1="50" x2={s.x} y2={s.y} stroke="var(--line)" strokeWidth="0.25" />
            <line
              x1="50"
              y1="50"
              x2={s.x}
              y2={s.y}
              stroke={RAMP[i]}
              strokeWidth="0.5"
              strokeDasharray="1 2"
              className={reduced ? undefined : "animate-flow"}
              style={{ opacity: i === active ? 1 : 0, transition: "opacity 0.6s" }}
            />
          </g>
        ))}
      </svg>

      <div className="absolute left-1/2 top-1/2 flex aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 items-center justify-center">
        <span
          aria-hidden
          className="mark-pulse absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, color-mix(in srgb, var(--brand-3) calc(24% * var(--bloom) + 10%), transparent), transparent 72%)",
          }}
        />
        <span className="relative flex aspect-square w-[78%] items-center justify-center rounded-full border border-line bg-canvas-2/90 backdrop-blur">
          <Logo className="h-auto w-[62%]" />
        </span>
      </div>

      {OFFICES.map((o, i) => {
        const on = i === active;
        const seat = SEATS[i];
        const right = seat.x > 50;
        return (
          <motion.div
            key={o.city}
            initial={reduced ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.6 + i * 0.1, ease: EASE }}
            className="absolute"
            style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
          >
            <span
              aria-hidden
              className="absolute left-0 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-canvas transition-transform duration-500"
              style={{ borderColor: RAMP[i], transform: `translate(-50%, -50%) scale(${on ? 1.4 : 1})` }}
            />
            <div
              className={`absolute top-3 w-max rounded-2xl border bg-canvas-2/90 px-3.5 py-2.5 backdrop-blur transition-[border-color,box-shadow] duration-500 ${
                right ? "right-0 translate-x-1/3" : "left-0 -translate-x-1/3"
              }`}
              style={{
                borderColor: on ? RAMP[i] : "var(--line)",
                boxShadow: on ? `0 16px 36px -22px ${RAMP[i]}` : undefined,
              }}
            >
              <div className="flex items-baseline gap-3">
                <span className="font-display text-sm font-bold tracking-[-0.02em] text-ink">{o.city}</span>
                <span className="font-mono text-[11px] tabular-nums" style={{ color: on ? RAMP[i] : "var(--mute)" }}>
                  {times?.[i] ?? "--:--"}
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{o.region}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
