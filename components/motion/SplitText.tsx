"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";

/**
 * Word-by-word headline reveal, each word rising out of its own mask. The
 * visible text lives on one aria-label so screen readers get a clean sentence
 * instead of a stream of fragments.
 *
 * The masking span is padded and negatively margined so descenders (g, y, p)
 * and gradient fills are never clipped by the overflow used for the slide-up.
 */
export default function SplitText({
  text,
  className = "",
  wordClassName = "",
  delay = 0,
  stagger = 0.055,
  once = true,
}: {
  text: string;
  className?: string;
  /** applied per word — use for gradient fills, which break on a shared parent */
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
}) {
  const reduced = useReducedMotion();
  const words = text.split(" ");

  if (reduced) {
    return (
      <span className={className}>
        {/* The gap between words is a plain space sitting *between* the spans.
            Putting it inside one (or using a non-breaking space, as the
            animated branch below has to) leaves the line with no break
            opportunity, and a long headline then runs off the screen. */}
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className={wordClassName}>{w}</span>
            {i < words.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
    );
  }

  return (
    <motion.span
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.3 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      className={`inline-block ${className}`}
    >
      {words.map((w, i) => (
        // The mask must clip below the descenders, not through them. Tight
        // leading pulls the content box above the font's descent, so pad well
        // past it and pull the same amount back so layout is unchanged.
        <span
          key={i}
          aria-hidden
          className="inline-block overflow-hidden pb-[0.45em] mb-[-0.45em]"
        >
          <motion.span
            variants={{
              hidden: { y: "110%", opacity: 0 },
              show: {
                y: "0%",
                opacity: 1,
                transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className={`inline-block ${wordClassName}`}
          >
            {w}
            {/* non-breaking: a plain space is trimmed at an inline-block edge */}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/**
 * Reveals a whole line as one masked unit.
 *
 * Use this instead of <SplitText> wherever the line carries a gradient: the
 * per-word variant gives every word its own background box, so a
 * left-to-right wash restarts on each word instead of running across the
 * line. One mask keeps one continuous gradient.
 */
export function LineReveal({
  text,
  className = "",
  delay = 0,
  once = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  once?: boolean;
}) {
  const reduced = useReducedMotion();

  if (reduced) return <span className={className}>{text}</span>;

  return (
    // padded past the descent and pulled back, so the mask clips below the
    // descenders rather than through them and layout is unchanged
    <span className="inline-block overflow-hidden pb-[0.45em] mb-[-0.45em]">
      <motion.span
        initial={{ y: "110%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once, amount: 0.3 }}
        transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
        className={`inline-block ${className}`}
      >
        {text}
      </motion.span>
    </span>
  );
}
