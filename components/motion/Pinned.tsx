"use client";

import { motion, useScroll, type MotionValue } from "motion/react";
import { createContext, useCallback, useContext, useRef, type RefObject } from "react";
import { scrollToY } from "@/lib/lenis";
import { usePinnedMotion } from "@/lib/useMediaQuery";

const PinnedContext = createContext<RefObject<HTMLElement | null> | null>(null);

export default function Pinned({
  children,
  length = "300vh",
  from = "(min-width: 1024px)",
  className = "",
  stageClassName = "",
}: {
  children: (progress: MotionValue<number>) => React.ReactNode;
  length?: string;
  /** the media query above which the section actually pins */
  from?: string;
  className?: string;
  stageClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = usePinnedMotion(from);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <PinnedContext.Provider value={ref}>
      <section
        ref={ref}
        style={pinned ? { height: length } : undefined}
        className={`relative ${className}`}
      >
        {/* the stage clips here, so callers never need overflow on the section */}
        <div
          className={
            pinned
              ? `sticky top-0 flex h-svh w-full items-center overflow-hidden ${stageClassName}`
              : stageClassName
          }
        >
          {children(scrollYProgress)}
        </div>
      </section>
    </PinnedContext.Provider>
  );
}

// scrolls the enclosing Pinned section to the middle of stage i, so clicks and scroll stay in sync
export function useStageSeek(count: number) {
  const ref = useContext(PinnedContext);
  return useCallback(
    (i: number) => {
      const el = ref?.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const scrollable = el.offsetHeight - window.innerHeight;
      scrollToY(top + ((i + 0.5) / count) * scrollable);
    },
    [ref, count],
  );
}

/** Re-exported so set-pieces don't each import motion just for a styled div. */
export const Layer = motion.div;
