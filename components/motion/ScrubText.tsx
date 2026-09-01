"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Fragment, useRef } from "react";

/**
 * A paragraph that brightens word by word as it is scrolled through.
 *
 * The reading position is the scroll position: words ahead of it sit at a low
 * opacity and resolve to full ink as they are reached. It turns a long block
 * of prose into something with a pace, which is the one thing a wall of body
 * copy cannot otherwise have.
 *
 * The text is a single `aria-label` on the wrapper and every word is hidden
 * from the accessibility tree, so a screen reader gets one clean sentence
 * rather than a stream of fragments — and a reduced-motion reader gets the
 * paragraph at full contrast with no scroll dependency at all.
 */
function Word({
  children,
  progress,
  start,
  end,
}: {
  children: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(progress, [start, end], [0.18, 1]);
  return (
    <motion.span aria-hidden style={{ opacity }} className="inline-block">
      {children}
    </motion.span>
  );
}

export default function ScrubText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    // starts once the paragraph is well into view and finishes before it
    // leaves, so the last word is lit while it can still be read
    offset: ["start 0.85", "end 0.45"],
  });

  const words = text.split(" ");

  if (reduced) {
    return (
      <p ref={ref} className={className}>
        {text}
      </p>
    );
  }

  return (
    <p ref={ref} aria-label={text} className={className}>
      {words.map((w, i) => {
        // each word gets its own slice, overlapping its neighbours so the
        // brightening reads as a sweep rather than as words switching on
        const start = i / words.length;
        const end = (i + 1.8) / words.length;
        return (
          <Fragment key={`${w}-${i}`}>
            <Word progress={scrollYProgress} start={start} end={end}>
              {w}
            </Word>
            {i < words.length - 1 ? " " : ""}
          </Fragment>
        );
      })}
    </p>
  );
}
