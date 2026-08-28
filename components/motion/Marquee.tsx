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

/**
 * An infinite marquee that reacts to scroll: it speeds up with scroll
 * velocity, reverses when you scroll back up, and skews slightly into the
 * direction of travel.
 *
 * The children are rendered four times and the row is wrapped over a -25%..0%
 * window, so the strip is always covered no matter how wide the viewport gets
 * relative to one copy.
 */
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
  // scroll velocity is in px/s and runs to the thousands; map it into a
  // sane multiplier rather than letting it fling the row off-screen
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
    // scrolling up drags the row the other way, which is what sells it as
    // being carried by the page rather than looping on its own timer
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
