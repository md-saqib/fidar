"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

/**
 * A vertical rule that draws itself as its section scrolls past.
 *
 * Used wherever the page is making a sequential argument — the manifesto, the
 * compliance roadmap — because a line that fills as you read is what turns a
 * list of cards into a progression.
 *
 * The rail sits at the container's left edge and the rows are indented past
 * it, so it never needs a column of its own in the layout. Both halves of that
 * — the indent and the markers' negative offset — read `--rail-gap`, which is
 * declared here once: a row's marker is positioned inside the *padded* list,
 * so it has to be pulled back by exactly the indent to land on the rail, and
 * hard-coding that number in two files is how the two drift apart.
 */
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
    // start drawing when the section's top reaches three quarters down the
    // viewport, finish when its bottom clears the middle — so the line is
    // full at the moment the last row is read, not after it has left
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
      // the gutter is 0 below `sm`, where the rail is hidden and the rows run
      // full width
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
