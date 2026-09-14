"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Button, Eyebrow, Shell } from "../ui";

export default function StatementBanner({
  eyebrow,
  headline,
  body,
  cta,
  wide = false,
  emphasis = false,
  className = "",
}: {
  eyebrow?: string;
  headline: string;
  body?: string;
  cta?: { label: string; href: string; target?: React.HTMLAttributeAnchorTarget };
  wide?: boolean;
  /** a bold headline sized to fill the whole banner */
  emphasis?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const drawIn = useTransform(scrollYProgress, [0.05, 0.55], [0, 1]);
  const drift = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const arcScale = useTransform(scrollYProgress, [0, 1], [1.18, 0.92]);

  return (
    <section ref={ref} className={`border-b border-line py-16 lg:py-24 ${className}`}>
      <Shell>
        <div
          className="relative isolate overflow-hidden rounded-[clamp(1.25rem,2.6vw,2.25rem)] px-6 py-14 sm:px-10 sm:py-16 lg:px-16 lg:py-20"
          style={{ background: "var(--brand-2)" }}
        >
          {/* ---- the sweep ---- */}
          <div
            aria-hidden
            className="animate-ramp absolute inset-0 -z-10"
            style={{
              backgroundImage: `linear-gradient(115deg, #241a4d 0%, var(--brand-1) 22%, var(--brand-3) 48%, var(--brand-5) 72%, #3a1340 100%)`,
              backgroundSize: "300% 100%",
              animationDuration: "26s",
            }}
          />

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background: "radial-gradient(120% 140% at 8% 100%, rgba(9,5,20,0.55) 0%, transparent 58%)",
            }}
          />

          <motion.svg
            aria-hidden
            viewBox="0 0 200 200"
            fill="none"
            style={reduced ? undefined : { y: drift, scale: arcScale }}
            className="pointer-events-none absolute -right-16 top-1/2 -z-10 h-[130%] -translate-y-1/2 opacity-60"
          >
            {[92, 74, 56, 38].map((r, i) => (
              <motion.circle
                key={r}
                cx="100"
                cy="100"
                r={r}
                stroke="rgba(255,255,255,0.42)"
                strokeWidth="0.5"
                strokeDasharray={i % 2 ? "3 6" : undefined}
                style={{ pathLength: reduced ? 1 : drawIn }}
                transform={`rotate(${-40 - i * 12} 100 100)`}
              />
            ))}
            <motion.circle cx="100" cy="100" r="20" fill="rgba(255,255,255,0.10)" style={{ scale: reduced ? 1 : drawIn }} className="origin-center" />
          </motion.svg>

          <div
            className={`relative text-white ${wide || emphasis ? "" : "max-w-3xl"}`}
            style={
              {
                "--ink": "#ffffff",
                "--mute": "rgba(255,255,255,0.78)",
                "--faint": "rgba(255,255,255,0.6)",
                "--line-2": "rgba(255,255,255,0.45)",
              } as React.CSSProperties
            }
          >
            {eyebrow && (
              <Reveal mode="fade">
                <Eyebrow>{eyebrow}</Eyebrow>
              </Reveal>
            )}

            <h2
              className={`${eyebrow ? (emphasis ? "mt-7" : "mt-6") : ""} font-display ${emphasis ? "leading-[0.98] tracking-tighter" : "type-head"}`}
              style={emphasis ? { fontSize: "clamp(2.25rem, 5.6vw, 6rem)" } : undefined}
            >
              <SplitText text={headline} />
            </h2>

            {body && (
              <Reveal delay={140}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-mute lg:text-lg">{body}</p>
              </Reveal>
            )}

            {cta && (
              <Reveal delay={220}>
                <div className="mt-9">
                  <Button href={cta.href} target={cta.target} variant="ghost">
                    {cta.label}
                  </Button>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </Shell>
    </section>
  );
}
