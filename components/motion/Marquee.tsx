"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { useRef } from "react";

export default function Marquee({
  children,
  baseVelocity = 3,
  className = "",
}: {
  children: React.ReactNode;
  /** percent of one copy's width per second, at rest */
  baseVelocity?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 4], {
    clamp: false,
  });
  const skew = useTransform(smoothVelocity, [-1500, 0, 1500], [3, 0, -3], {
    clamp: true,
  });

  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);

    const factor = velocityFactor.get();
    if (factor < 0) direction.current = -1;
    else if (factor > 0) direction.current = 1;

    moveBy += direction.current * moveBy * factor;
    baseX.set(baseX.get() + moveBy);
  });

  if (reduced) {
    return <div className={`flex gap-[3vw] ${className}`}>{children}</div>;
  }

  return (
    <div className="overflow-hidden">
      <motion.div style={{ x, skewX: skew }} className={`flex whitespace-nowrap ${className}`}>
        {/* four copies: enough that the wrap window is never uncovered */}
        {[0, 1, 2, 3].map((i) => (
          <div key={i} aria-hidden={i > 0} className="flex shrink-0 gap-[3vw] pr-[3vw]">
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
