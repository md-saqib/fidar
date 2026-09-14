"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

export type Trigger = "mount" | "view";

export default function SplitText({
  text,
  className = "",
  delay = 0,
  stagger = 0.055,
  once = true,
  trigger = "view",
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  trigger?: Trigger;
}) {
  const reduced = useReducedMotion();
  // a JSX attribute string keeps "\n" as two literal characters, so accept both forms
  const lines = text.split(/\n|\\n/).map((l) => l.split(" ").filter(Boolean));

  const renderLines = (renderWord: (w: string) => React.ReactNode) =>
    lines.map((words, li) => (
      <Fragment key={li}>
        {/* forced breaks orphan single words on narrow phones, so there they fall back to normal wrapping */}
        {li > 0 && (
          <>
            {" "}
            <br className="max-sm:hidden" />
          </>
        )}
        {words.map((w, i) => (
          <Fragment key={i}>
            {renderWord(w)}
            {i < words.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </Fragment>
    ));

  if (reduced) {
    return (
      <span className={className}>
        {renderLines((w) => w)}
      </span>
    );
  }

  const play =
    trigger === "mount"
      ? { animate: "show" as const }
      : { whileInView: "show" as const, viewport: { once, amount: 0.3 } };

  return (
    <motion.span
      aria-label={text.replace(/\n|\\n/g, " ")}
      initial="hidden"
      {...play}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      className={`inline-block ${className}`}
    >
      {renderLines((w) => (
        <span aria-hidden className="-mx-[0.1em] inline-block overflow-hidden px-[0.1em] pb-[0.45em] mb-[-0.45em]">
          <motion.span
            variants={{
              hidden: { y: "110%", opacity: 0 },
              show: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } },
            }}
            className="inline-block"
          >
            {w}
          </motion.span>
        </span>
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
      className="-mx-[0.1em] inline-block overflow-hidden px-[0.1em] pb-[0.45em] mb-[-0.45em]"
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
