"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

export type Trigger = "mount" | "view";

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
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </motion.span>
  );
}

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
