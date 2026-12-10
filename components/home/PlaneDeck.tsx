"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";
import PlaneFigure from "./planeFigures";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export type DeckPlane = {
  id: string;
  name: string;
  plane: string;
  audience: string;
  ramp: number;
};

const rampVar = (i: number) => `var(--brand-${i + 1})`;

/** four panels on one carousel, turned by scroll — DOM and SVG, so it themes itself */
export default function PlaneDeck({
  planes,
  focus,
  flow,
  active,
  onSelect,
  className = "",
}: {
  planes: readonly DeckPlane[];
  /** the live plane as a float, snapped — what the cards are arranged by */
  focus: MotionValue<number>;
  /** the same position read linearly — what the figures draw against */
  flow: MotionValue<number>;
  active: number;
  onSelect: (i: number) => void;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const tiltX = useSpring(py, { stiffness: 120, damping: 20 });
  const tiltY = useSpring(px, { stiffness: 120, damping: 20 });

  const onMove = (e: React.PointerEvent) => {
    const el = hostRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width - 0.5) * 16);
    py.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
  };

  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      ref={hostRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative ${className}`}
      style={{ perspective: "1700px" }}
    >
      <motion.div
        className="relative h-full w-full"
        style={{
          transformStyle: "preserve-3d",
          rotateX: tiltX,
          rotateY: tiltY,
        }}
      >
        {planes.map((plane, i) => (
          <DeckCard
            key={plane.id}
            plane={plane}
            index={i}
            focus={focus}
            flow={flow}
            live={i === active}
            onSelect={() => onSelect(i)}
          />
        ))}
      </motion.div>

      <CoreBar flow={flow} count={planes.length} />
    </div>
  );
}

function DeckCard({
  plane,
  index,
  focus,
  flow,
  live,
  onSelect,
}: {
  plane: DeckPlane;
  index: number;
  focus: MotionValue<number>;
  flow: MotionValue<number>;
  live: boolean;
  onSelect: () => void;
}) {
  /** 0 when this card is square to the front, ±1 for each neighbour away */
  const offset = useTransform(focus, (v) => v - index);

  const x = useTransform(offset, (o) => `${-o * 21}%`);
  const rotateY = useTransform(offset, (o) =>
    Math.max(-58, Math.min(58, -o * 32)),
  );
  const z = useTransform(offset, (o) => -Math.abs(o) * 280);
  const scale = useTransform(
    offset,
    (o) => 1 - Math.min(Math.abs(o), 3) * 0.13,
  );
  const opacity = useTransform(offset, (o) =>
    Math.max(0, 1 - Math.abs(o) * 0.66),
  );
  const zIndex = useTransform(offset, (o) => Math.round(50 - Math.abs(o) * 10));
  const glow = useTransform(offset, (o) => Math.max(0, 1 - Math.abs(o) * 1.6));

  // the figure runs on the linear read, so it keeps drawing across the whole dwell
  const phase = useTransform(flow, (v) => clamp01((v - index + 0.5) / 0.95));

  const accent = rampVar(plane.ramp);

  return (
    <div
      className="pointer-events-none absolute inset-0 grid place-items-center"
      style={{ transformStyle: "preserve-3d" }}
    >
      <motion.button
        type="button"
        onClick={onSelect}
        tabIndex={live ? 0 : -1}
        aria-label={`${plane.name} — ${plane.plane}`}
        style={{
          x,
          z,
          rotateY,
          scale,
          opacity,
          zIndex,
          transformStyle: "preserve-3d",
        }}
        whileHover={live ? undefined : { scale: 1.03 }}
        className="pointer-events-auto relative w-[min(100%,clamp(13rem,34svh,20rem))] rounded-[1.35rem] border border-line bg-canvas-2 p-6 text-left shadow-[0_30px_70px_-30px_rgba(0,0,0,0.55)]"
      >
        {/* the live card's own edge and light */}
        <motion.span
          aria-hidden
          style={{ opacity: glow }}
          className="pointer-events-none absolute -inset-px rounded-[1.35rem]"
        >
          <span
            className="absolute inset-0 rounded-[1.35rem]"
            style={{
              padding: 1,
              background: `linear-gradient(150deg, ${accent}, transparent 65%)`,
              WebkitMask:
                "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
            }}
          />
          <span
            className="absolute -inset-6 -z-10 rounded-[2rem] blur-2xl"
            style={{
              background: `radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, ${accent} calc(38% * var(--bloom)), transparent), transparent 70%)`,
            }}
          />
        </motion.span>

        <span className="relative flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em] text-faint">
          {String(index + 1).padStart(2, "0")}
          <span className="text-right uppercase" style={{ color: accent }}>
            {plane.audience}
          </span>
        </span>

        <span className="relative mt-5 block">
          <PlaneFigure
            id={plane.id}
            color={accent}
            live={live}
            phase={phase}
            className="h-auto w-full overflow-visible"
          />
        </span>

        <span className="relative mt-5 flex items-baseline justify-between gap-4">
          <span className="font-display text-lg font-bold tracking-[-0.03em] text-ink">
            {plane.name}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-mute">
            {plane.plane}
          </span>
        </span>
      </motion.button>
    </div>
  );
}

/** the one core all four run on, as a lit track under the deck */
function CoreBar({
  flow,
  count,
}: {
  flow: MotionValue<number>;
  count: number;
}) {
  const left = useTransform(
    flow,
    (v) => `${Math.max(0, Math.min(100, ((v + 0.5) / count) * 100))}%`,
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-6 bottom-0 h-px"
    >
      <div className="relative h-px w-full bg-line">
        <motion.span
          style={{ left }}
          className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        >
          <span
            className="absolute inset-0 rounded-full"
            style={{
              background: "var(--brand)",
              boxShadow:
                "0 0 16px 4px color-mix(in srgb, var(--brand) calc(60% * var(--bloom)), transparent)",
            }}
          />
        </motion.span>
      </div>
    </div>
  );
}
