"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=/<>";

/**
 * Decodes text character by character on first view, cycling random glyphs
 * ahead of a settling front. It reads as something being decrypted, which is
 * the point on a site about cryptographic identity — it is not a generic
 * typewriter.
 *
 * Whitespace is never scrambled: keeping spaces fixed preserves the word
 * shape, so a long mono line does not reflow on every frame.
 */
export default function ScrambleText({
  text,
  speed = 8,
  className = "",
}: {
  text: string;
  /** ms per frame; each frame settles roughly one third of a character */
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [output, setOutput] = useState(reduced ? text : "");

  useEffect(() => {
    if (!inView || reduced) {
      if (reduced) setOutput(text);
      return;
    }

    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      const settled = frame / 3;

      const next = text
        .split("")
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < settled) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");

      setOutput(next);
      if (settled >= text.length) window.clearInterval(id);
    }, speed);

    return () => window.clearInterval(id);
  }, [inView, reduced, text, speed]);

  return (
    <span ref={ref} className={className}>
      {/* the churning glyphs would be read out on every frame, so the real
          string is announced once and the animation is hidden */}
      <span aria-hidden>{output || text.replace(/\S/g, " ")}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
