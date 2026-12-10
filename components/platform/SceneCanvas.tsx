"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import ShaderCanvas from "../motion/ShaderCanvas";

export type Scene = {
  tag: string;
  readout: string;
  // a fixed readout, or a number that counts up while the scene is on
  value: string | number;
  frag?: string;
};

export default function SceneCanvas({
  scenes,
  active,
  render,
  className = "",
}: {
  scenes: readonly Scene[];
  active: number;
  render?: (index: number) => ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [flash, setFlash] = useState(0);
  const index = Math.min(Math.max(active, 0), scenes.length - 1);
  const scene = scenes[index];
  const target = typeof scene.value === "number" ? scene.value : null;

  const tally = useMotionValue(0);
  const [count, setCount] = useState(0);
  useMotionValueEvent(tally, "change", (v) => setCount(Math.round(v)));

  // the scene swap is covered by a channel-change flash rather than a cross-fade
  useEffect(() => setFlash((f) => f + 1), [index]);

  useEffect(() => {
    if (target === null) return;
    if (reduced) {
      setCount(target);
      return;
    }
    tally.set(0);
    const controls = animate(tally, target, {
      duration: 6,
      ease: [0.12, 0.7, 0.2, 1],
      repeat: Infinity,
      repeatType: "reverse",
      repeatDelay: 3,
    });
    return () => controls.stop();
  }, [reduced, tally, target]);

  const value = target === null ? scene.value : count.toLocaleString("en-US");

  return (
    <div className={`relative aspect-square ${className}`}>
      <div aria-hidden className="absolute inset-0 grid place-items-center opacity-15">
        <span className="col-start-1 row-start-1 block aspect-square w-[62%] rounded-full border border-line" />
        <span className="col-start-1 row-start-1 block aspect-square w-[38%] rounded-full border border-line" />
      </div>

      {render ? render(index) : scene.frag && <ShaderCanvas frag={scene.frag} className="absolute inset-0 h-full w-full" />}

      <motion.span
        key={flash}
        aria-hidden
        initial={reduced ? false : { opacity: 0.5 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(to bottom, color-mix(in srgb, var(--brand) 22%, transparent) 0 1px, transparent 1px 4px)",
        }}
      />

      <span className="pointer-events-none absolute left-4 top-4 font-mono text-[9.5px] uppercase tracking-[0.2em] text-ink">
        {String(index + 1).padStart(2, "0")}
        <span className="text-faint"> / {String(scenes.length).padStart(2, "0")} · </span>
        {scene.tag}
      </span>

      <span className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-baseline justify-between gap-3 font-mono text-[9.5px] uppercase tracking-[0.16em]">
        <span className="text-faint">{scene.readout}</span>
        <span className="tabular-nums text-ink">{value}</span>
      </span>
    </div>
  );
}
