"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

export default function ScrollRail({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.75", "end 0.55"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });
  const glowY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div
      ref={ref}
      className={`relative [--rail-gap:0rem] sm:[--rail-gap:2.5rem] lg:[--rail-gap:4rem] ${className}`}
    >
      <div
        aria-hidden
        className="absolute left-0 top-0 hidden h-full w-px bg-line sm:block"
      >
        <motion.span
          style={{
            scaleY,
            background:
              "linear-gradient(180deg, var(--human), var(--agent))",
          }}
          className="absolute inset-0 block origin-top"
        />
        {/* the bead riding the head of the drawn line */}
        <motion.span
          style={{ top: glowY }}
          className="absolute -left-[3px] h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-agent shadow-[0_0_14px_2px_var(--agent)]"
        />
      </div>
      {children}
    </div>
  );
}
