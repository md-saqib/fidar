"use client";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect } from "react";
import TrustLattice from "./TrustLattice";

const TAU = Math.PI * 2;
/** a quarter turn in, so the first claim opens at the near point rather than the side */
const START = TAU * 0.25;
const PERIOD = 26;

/**
 * The claims ride a ring around the volume: whichever one is crossing the near
 * side is the one lit, so the four take the front in turn while it re-shapes.
 */
export default function ClaimOrbit({
  claims,
  className = "",
}: {
  claims: readonly string[];
  className?: string;
}) {
  const reduced = useReducedMotion();
  const angle = useMotionValue(START);

  useEffect(() => {
    if (reduced) return;
    const controls = animate(angle, START + TAU, {
      duration: PERIOD,
      ease: "linear",
      repeat: Infinity,
    });
    return () => controls.stop();
  }, [reduced, angle]);

  return (
    <div
      className={`relative [--orbit-rx:29%] [--orbit-ry:16%] ${className}`}
    >
      {/* the far arc passes behind the volume, the near arc in front of it */}
      <Ring className="z-0 [clip-path:inset(0_0_50%_0)]" />

      <div className="relative z-11 mx-auto w-[88%]">
        <TrustLattice className="w-full" />
      </div>

      <Ring className="z-20 [clip-path:inset(50%_0_0_0)]" />

      <ul className="pointer-events-none absolute inset-0 hidden lg:block">
        {claims.map((claim, i) => (
          <Claim key={claim} label={claim} angle={angle} offset={(i / claims.length) * TAU} />
        ))}
      </ul>

      {/* below the ring's breakpoint the same claims read as a plain list */}
      <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:hidden">
        {claims.map((claim) => (
          <li
            key={claim}
            className="rounded-full border border-line px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mute"
          >
            {claim}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Ring({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute left-1/2 top-1/2 hidden rounded-[50%] border border-line lg:block ${className}`}
      style={{
        width: "calc(var(--orbit-rx) * 2)",
        height: "calc(var(--orbit-ry) * 2)",
        translate: "-50% -50%",
      }}
    />
  );
}

function Claim({
  label,
  angle,
  offset,
}: {
  label: string;
  angle: MotionValue<number>;
  offset: number;
}) {
  const theta = useTransform(angle, (a) => a + offset);
  /** 1 as the claim crosses the near side, 0 while it is behind the volume */
  const near = useTransform(theta, (t) => (Math.sin(t) + 1) / 2);

  const left = useTransform(
    theta,
    (t) => `calc(50% + var(--orbit-rx) * ${Math.cos(t).toFixed(4)})`,
  );
  const top = useTransform(
    theta,
    (t) => `calc(50% + var(--orbit-ry) * ${Math.sin(t).toFixed(4)})`,
  );
  const zIndex = useTransform(near, (n) => Math.round(n * 22));

  const scale = useTransform(near, [0, 1], [0.82, 1.05]);
  const opacity = useTransform(near, [0, 0.4, 1], [0.3, 0.62, 1]);
  const softness = useTransform(near, [0, 0.62], [1.7, 0]);
  const filter = useMotionTemplate`blur(${softness}px)`;

  // only the claim at the front takes the brand; the rest stay quiet
  const lit = useTransform(near, [0.62, 1], [0, 100]);
  const color = useMotionTemplate`color-mix(in srgb, var(--brand) ${lit}%, var(--faint))`;
  const borderColor = useMotionTemplate`color-mix(in srgb, var(--brand) ${lit}%, var(--line))`;

  return (
    <motion.li style={{ left, top, zIndex }} className="absolute [translate:-50%_-50%]">
      <motion.span
        style={{ scale, opacity, filter, color, borderColor }}
        className="block whitespace-nowrap rounded-full border border-line bg-canvas/75 px-3.5 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-faint backdrop-blur-[2px] xl:text-[10px]"
      >
        {label}
      </motion.span>
    </motion.li>
  );
}
