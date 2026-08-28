"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * How the reveal is triggered.
 *
 * "mount" plays as soon as the component renders — the only safe choice for
 * anything above the fold. "view" waits for the element to scroll in.
 */
export type Trigger = "mount" | "view";

/**
 * Word-by-word headline reveal, each word rising out of its own mask. The
 * visible text lives on one aria-label so screen readers get a clean sentence
 * instead of a stream of fragments.
 *
 * The masking span is padded and negatively margined so descenders (g, y, p)
 * and gradient fills are never clipped by the overflow used for the slide-up.
 *
 * The trigger lives on the *outer* span, never on the masked inner ones: an
 * inner span starts translated fully outside its own clipping parent, so an
 * IntersectionObserver on it would report it as never visible and the reveal
 * would deadlock, leaving the text permanently invisible.
 */
export default function SplitText({
  text,
  className = "",
  wordClassName = "",
  delay = 0,
  stagger = 0.055,
  once = true,
  trigger = "view",
}: {
  text: string;
  className?: string;
  /** applied per word — use for gradient fills, which break on a shared parent */
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  trigger?: Trigger;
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

  const play =
    trigger === "mount"
      ? { animate: "show" as const }
      : { whileInView: "show" as const, viewport: { once, amount: 0.3 } };

  return (
    <motion.span
      aria-label={text}
      initial="hidden"
      {...play}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      className={`inline-block ${className}`}
    >
      {words.map((w, i) => (
        <Fragment key={i}>
          {/* The mask must clip below the descenders, not through them. Tight
              leading pulls the content box above the font's descent, so pad
              well past it and pull the same amount back so layout is
              unchanged. */}
          <span aria-hidden className="inline-block overflow-hidden pb-[0.45em] mb-[-0.45em]">
            <motion.span
              variants={{
                hidden: { y: "110%", opacity: 0 },
                show: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } },
              }}
              className={`inline-block ${wordClassName}`}
            >
              {w}
            </motion.span>
          </span>
          {/* The gap sits *between* the masks, never inside one: CSS trims
              trailing whitespace at an inline-block edge, so a space kept in
              with the word disappears and the line renders as "Twoplatforms".
              Out here it also gives the line somewhere to wrap. */}
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </motion.span>
  );
}

/**
 * Reveals a whole line as one masked unit.
 *
 * Use this instead of <SplitText> wherever the line carries a gradient: the
 * per-word variant gives every word its own background box, so a
 * left-to-right wash restarts on each word instead of running across the line.
 * One mask keeps one continuous gradient.
 */
export function LineReveal({
  text,
  className = "",
  delay = 0,
  once = true,
  trigger = "view",
}: {
  text: string;
  className?: string;
  delay?: number;
  once?: boolean;
  trigger?: Trigger;
}) {
  const reduced = useReducedMotion();

  if (reduced) return <span className={className}>{text}</span>;

  const play =
    trigger === "mount"
      ? { animate: "show" as const }
      : { whileInView: "show" as const, viewport: { once, amount: 0.3 } };

  return (
    // The trigger sits here, on the mask, not on the span it clips — see the
    // note on SplitText above; observing the clipped child deadlocks it.
    <motion.span
      initial="hidden"
      {...play}
      variants={{ hidden: {}, show: {} }}
      className="inline-block overflow-hidden pb-[0.45em] mb-[-0.45em]"
    >
      <motion.span
        variants={{
          hidden: { y: "110%", opacity: 0 },
          show: { y: "0%", opacity: 1, transition: { duration: 0.9, delay, ease: EASE } },
        }}
        className={`inline-block ${className}`}
      >
        {text}
      </motion.span>
    </motion.span>
  );
}
