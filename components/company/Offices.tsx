"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { OFFICES } from "@/lib/site";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const WHERE_WE_WORK = {
  eyebrow: "Where We Work",
  headline: "Built by fraud fighters, for fraud fighters.",
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;

function LocalTime({ tz }: { tz: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: tz,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, [tz]);

  return (
    <span className="font-mono text-xs tabular-nums text-mute">
      {now ?? "--:--"}
    </span>
  );
}

export default function Offices() {
  const reduced = useReducedMotion();
  const [hours, setHours] = useState<Record<string, number>>({});

  useEffect(() => {
    const read = () => {
      const next: Record<string, number> = {};
      for (const o of OFFICES) {
        next[o.city] = Number(
          new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            hour12: false,
            timeZone: o.tz,
          }).format(new Date()),
        );
      }
      setHours(next);
    };
    read();
    const id = setInterval(read, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <Reveal className="max-w-2xl">
          <Eyebrow>{WHERE_WE_WORK.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display type-head">
            <SplitText text={WHERE_WE_WORK.headline} />
          </h2>
        </Reveal>

        <div
          className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          style={{ perspective: "1400px" }}
        >
          {OFFICES.map((o, i) => {
            const h = hours[o.city];
            const open = h !== undefined && h >= 8 && h < 19;

            return (
              <motion.div
                key={o.city}
                initial={reduced ? false : { opacity: 0, y: 36, rotateX: -14 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
                style={{ transformStyle: "preserve-3d" }}
              >
                <DepthCard
                  glow={o.city === "Abu Dhabi" ? "var(--agent)" : "var(--human)"}
                  intensity={8}
                  lift={16}
                  className="h-full overflow-hidden rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2"
                >
                  <div data-depth="far" className="relative">
                    <span
                      aria-hidden
                      className="block h-px w-8 transition-all duration-500 group-hover:w-16"
                      style={{
                        background:
                          "linear-gradient(90deg, var(--human), var(--agent))",
                      }}
                    />
                    <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em]">
                      {o.city}
                    </h3>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                      {o.region}
                    </p>
                    {"address" in o && (
                      <p className="mt-3 text-[13px] leading-snug text-mute">{o.address}</p>
                    )}
                  </div>

                  <div
                    data-depth
                    className="relative mt-6 flex items-center gap-2.5 border-t border-line pt-4"
                  >
                    <span aria-hidden className="relative flex h-1.5 w-1.5">
                      {open && !reduced && (
                        <span className="absolute inset-0 animate-ping-soft rounded-full bg-verify" />
                      )}
                      <span
                        className={`relative h-1.5 w-1.5 rounded-full ${
                          open ? "bg-verify" : "bg-faint"
                        }`}
                      />
                    </span>
                    <LocalTime tz={o.tz} />
                    <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                      Local
                    </span>
                  </div>
                </DepthCard>
              </motion.div>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}
