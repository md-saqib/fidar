"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

const WORD = "font-display font-bold whitespace-nowrap tracking-[-0.055em]";

export default function AiPowered() {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number | null>(null);

  // the probe is set at 100px; scale from it so the words run exactly edge to edge of the grid
  useEffect(() => {
    const wrap = wrapRef.current;
    const probe = probeRef.current;
    if (!wrap || !probe) return;

    const fit = () => {
      const w = probe.getBoundingClientRect().width;
      if (w) setSize((wrap.clientWidth / w) * 100 * 0.995);
    };

    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="mt-14 lg:mt-20">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-faint"
      >
        <span className="relative flex h-1.5 w-1.5">
          {!reduced && <span className="animate-ping-soft absolute inset-0 rounded-full bg-(--brand-3)" />}
          <span className="relative h-1.5 w-1.5 rounded-full bg-(--brand-3)" />
        </span>
        <span>Six signals, scored as one</span>
        <span aria-hidden className="h-px flex-1 bg-line" />
        <span>In real time</span>
      </motion.div>

      <div ref={wrapRef} className="relative mt-3">
        <span ref={probeRef} aria-hidden className={`invisible absolute left-0 top-0 ${WORD}`} style={{ fontSize: 100 }}>
          Powered by AI
        </span>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.1, ease: EASE }}
          className={`select-none pb-[0.08em] leading-none ${WORD}`}
          style={{ fontSize: size ? `${size}px` : "14.5vw" }}
        >
          <span className="text-ink/[0.07]">Powered by </span>
          <span
            className={`bg-clip-text text-transparent opacity-50 ${reduced ? "" : "animate-ramp"}`}
            style={{
              backgroundImage:
                "linear-gradient(90deg, var(--brand-1), var(--brand-3), var(--brand-5), var(--brand-3), var(--brand-1))",
              animationDuration: "9s",
            }}
          >
            AI
          </span>
        </motion.p>
      </div>
    </div>
  );
}
