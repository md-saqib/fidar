"use client";

import { motion } from "motion/react";
import Logo from "./Logo";

const GLYPH_X = "9.7%";

/** four-point sparkle, centred on 0,0 at radius 1 — placed by a wrapping <g> */
const SPARKLE =
  "M0-1C.1-.3.3-.1 1 0 .3.1.1.3 0 1-.1.3-.3.1-1 0-.3-.1-.1-.3 0-1Z";

const SPARKLES = [
  { x: 86, y: 20, s: 3.6, delay: "-0.4s" },
  { x: 18, y: 82, s: 2.6, delay: "-2.6s" },
  { x: 92, y: 74, s: 2.1, delay: "-3.9s" },
];

export default function FooterMark({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <div className="relative inline-block">
        <svg
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden
          className="pointer-events-none absolute top-1/2 aspect-square h-[210%] -translate-x-1/2 -translate-y-1/2"
          style={{ left: GLYPH_X }}
        >
          <defs>
            <radialGradient id="footer-mark-glow">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.34" />
              <stop offset="52%" stopColor="var(--brand-2)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="var(--brand-1)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle
            cx="50"
            cy="50"
            r="46"
            fill="url(#footer-mark-glow)"
            className="mark-layer mark-pulse"
          />

          {/* the one ring that is drawn rather than spun, on the way in */}
          <motion.circle
            cx="50"
            cy="50"
            r="25"
            stroke="var(--line-2)"
            strokeWidth="0.7"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
          />

          <g className="mark-layer mark-spin">
            <circle
              cx="50"
              cy="50"
              r="34"
              stroke="var(--line-2)"
              strokeWidth="0.7"
              strokeDasharray="2 7"
              strokeLinecap="round"
            />
            <circle cx="50" cy="16" r="1.6" fill="var(--brand-1)" />
          </g>

          <g className="mark-layer mark-spin-rev">
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="var(--brand)"
              strokeOpacity="0.26"
              strokeWidth="0.7"
              strokeDasharray="1 9"
              strokeLinecap="round"
            />
            {/* a lit arc trailing the node, so the direction reads */}
            <path
              d="M50 6a44 44 0 0 1 31.1 12.9"
              stroke="var(--brand)"
              strokeOpacity="0.5"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <circle cx="50" cy="6" r="1.4" fill="var(--brand)" />
          </g>

          {SPARKLES.map((s) => (
            <g
              key={`${s.x}-${s.y}`}
              transform={`translate(${s.x} ${s.y}) scale(${s.s})`}
            >
              <path
                d={SPARKLE}
                fill="var(--brand-3)"
                className="mark-sparkle"
                style={{ animationDelay: s.delay }}
              />
            </g>
          ))}
        </svg>

        <Logo className="relative h-9 w-auto sm:h-11" />
      </div>

      {/* rule + tagline, sitting under the wordmark rather than beside it */}
      <motion.div
        aria-hidden
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="mt-5 h-px w-40 origin-left"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--brand), var(--line-2), transparent)",
        }}
      />
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
        The cryptographic trust fabric
      </p>
    </div>
  );
}
