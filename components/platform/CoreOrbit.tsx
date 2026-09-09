"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef } from "react";
import { usePinnedMotion, usePointerFine } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import DepthCard from "../motion/DepthCard";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import { Eyebrow, Shell } from "../ui";

const CORE = {
  eyebrow: "The Core",
  headline: "Algorithm-agile by design.",
  body: "Cryptographic standards evolve. Fidar's core was built to evolve with them — so as post-quantum and next-generation algorithms mature, your trust fabric updates rather than requiring a rebuild.",
  cards: [
    {
      title: "Cryptographic identity",
      body: "Non-forgeable identity primitives replace usernames, static credentials and shared secrets as the root of trust.",
    },
    {
      title: "Algorithm agility",
      body: "Swap or add cryptographic algorithms as standards evolve, without re-architecting the platform.",
    },
    {
      title: "One shared fabric",
      body: "Human and agent identity run on the same core — one audit trail, one policy language, one place to look.",
    },
  ],
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;
const RING_COLORS = ["var(--human)", "var(--agent)", "var(--verify)"];

/**
 * The core, drawn as a body with one ring per property in orbit around it.
 *
 * The figure is laid back on the X axis and leans toward the pointer, so the
 * orbits read as rings around a sphere rather than as flat circles. Rings are
 * turned by a CSS animation rather than a motion value: it runs on the
 * compositor and keeps going while the main thread is busy with the rest of
 * the page.
 *
 * `active` docks the rings one at a time — a ring that has not been reached
 * yet is drawn faint and slightly oversized, so the figure visibly completes
 * as the three properties are read.
 */
function Orbits({ active }: { active: number }) {
  const fine = usePointerFine();
  const reduced = useReducedMotion();
  const track = fine && !reduced;

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 60, damping: 18 });
  const sry = useSpring(ry, { stiffness: 60, damping: 18 });

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!track) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - (r.left + r.width / 2)) / r.width;
      const py = (e.clientY - (r.top + r.height / 2)) / r.height;
      // clamped: the figure leans, it does not follow the pointer off-axis
      rx.set(Math.max(-1, Math.min(1, py)) * -14);
      ry.set(Math.max(-1, Math.min(1, px)) * 18);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [track, rx, ry]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="relative mx-auto aspect-square w-full max-w-[28rem]"
      style={{ perspective: "1000px" }}
    >
      <motion.div
        style={{
          rotateX: track ? srx : 0,
          rotateY: track ? sry : 0,
          transformStyle: "preserve-3d",
        }}
        className="absolute inset-0"
      >
        {RING_COLORS.map((color, i) => {
          const docked = i <= active;
          return (
            <motion.div
              key={i}
              animate={{ scale: docked ? 1 : 1.18, opacity: docked ? 1 : 0.25 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="absolute rounded-full"
              style={{
                inset: `${i * 16}%`,
                // each ring is tipped differently so they intersect instead of
                // nesting — that intersection is what makes it read as 3D
                transform: `rotateX(${68 - i * 16}deg) rotateZ(${i * 30}deg)`,
                transformStyle: "preserve-3d",
              }}
            >
              <div
                className={`absolute inset-0 rounded-full border ${
                  reduced ? "" : i % 2 ? "animate-orbit-rev" : "animate-orbit"
                }`}
                style={{
                  borderColor: `color-mix(in srgb, ${color} ${docked ? 55 : 25}%, transparent)`,
                  animationDuration: `${26 + i * 6}s`,
                }}
              >
                <span
                  className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    background: color,
                    boxShadow: docked ? `0 0 16px 2px ${color}` : "none",
                  }}
                />
              </div>
            </motion.div>
          );
        })}

        {/* the core itself */}
        <div className="absolute inset-[42%] rounded-full bg-canvas-2" />
        <div
          className="absolute inset-[42%] rounded-full blur-[2px]"
          style={{
            background:
              "conic-gradient(from 0deg, var(--human), var(--agent), var(--verify), var(--human))",
          }}
        />
        <div className="absolute inset-[45.5%] rounded-full bg-canvas" />
        {!reduced && (
          <span className="absolute inset-[42%] animate-ping-soft rounded-full border border-human" />
        )}
      </motion.div>
    </div>
  );
}

/**
 * The pinned core stage: the figure holds while its three properties are read
 * one at a time, each docking a ring as it arrives.
 */
function CoreStage({ progress }: { progress: MotionValue<number> }) {
  const active = useStageIndex(progress, CORE.cards.length);
  const card = CORE.cards[active];

  return (
    <Shell className="w-full">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <Eyebrow>{CORE.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-md font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
            {CORE.headline}
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-mute">{CORE.body}</p>

          <div className="mt-9 flex gap-1.5" aria-hidden>
            {CORE.cards.map((c, i) => (
              <div key={c.title} className="h-0.5 flex-1 overflow-hidden bg-line">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: i <= active ? 1 : 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="h-full origin-left"
                  style={{ background: RING_COLORS[i] }}
                />
              </div>
            ))}
          </div>

          {/* reserved box — the three bodies differ in length */}
          <div className="relative mt-8 h-[9.5rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -22 }}
                transition={{ duration: 0.42, ease: EASE }}
                className="absolute inset-0"
              >
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.18em]"
                  style={{ color: RING_COLORS[active] }}
                >
                  Property {active + 1} of {CORE.cards.length}
                </span>
                <h3 className="mt-3 font-display text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-none tracking-[-0.035em]">
                  {card.title}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-mute lg:text-base">
                  {card.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <Orbits active={active} />
      </div>
    </Shell>
  );
}

/** Below the pin gate: the figure once, then the three properties as cards. */
function CoreList() {
  return (
    <Shell className="py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <Reveal>
            <Eyebrow>{CORE.eyebrow}</Eyebrow>
            <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
              {CORE.headline}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-mute lg:text-base">
              {CORE.body}
            </p>
          </Reveal>

          <div className="mt-10 grid gap-3">
            {CORE.cards.map((c, i) => (
              <Reveal key={c.title} amount={0.3}>
                <DepthCard
                  intensity={4}
                  lift={10}
                  glow={RING_COLORS[i]}
                  className="rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2"
                >
                  <div data-depth>
                    <h3 className="font-display text-lg font-bold tracking-[-0.02em]">
                      {c.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-mute">{c.body}</p>
                  </div>
                </DepthCard>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <Orbits active={RING_COLORS.length - 1} />
        </div>
      </div>
    </Shell>
  );
}

export default function CoreOrbit() {
  const pinned = usePinnedMotion();

  if (!pinned) {
    return (
      <div className="border-b border-line">
        <CoreList />
      </div>
    );
  }

  return (
    <Pinned length="360vh" className="border-b border-line">
      {(progress) => <CoreStage progress={progress} />}
    </Pinned>
  );
}
