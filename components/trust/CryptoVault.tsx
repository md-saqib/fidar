"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Aurora from "../motion/Aurora";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import ScrambleText from "../motion/ScrambleText";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const ARCHITECTURE_BLOCK = {
  eyebrow: "Cryptographic Architecture",
  headline: "Built to outlast today's standards.",
  body: "Non-forgeable identity primitives replace usernames and shared secrets as the root of trust. The core is algorithm-agile by design — able to adopt next-generation cryptographic standards, including post-quantum algorithms, without a platform rebuild.",
  certs: [
    "Cryptographic architecture",
    "Algorithm-agile / PQC-ready",
    "Encryption & key management",
    "Data minimization by design",
    "Regulated-industry deployments",
    "Continuous audit trail",
  ],
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The architecture, and the panel that checks it.
 *
 * The client's position on this page is that trust is *evidence*, not a claim
 * — so the six properties are presented as a panel actively verifying them
 * rather than as six badges. A band of light sweeps the panel, each row checks
 * in with a tick that draws itself, and the footer reports the result.
 *
 * The tick is an SVG path animated by `pathLength`, so it is drawn rather than
 * faded in: a mark being made is what reads as a check being performed.
 */
export default function CryptoVault() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const panelY = useTransform(scrollYProgress, [0, 1], [50, -50]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-b border-line py-20 lg:py-32"
    >
      <Aurora intensity={0.35} />

      <Shell className="relative">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <Eyebrow>{ARCHITECTURE_BLOCK.eyebrow}</Eyebrow>
            <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
              <SplitText text={ARCHITECTURE_BLOCK.headline} />
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-mute lg:text-base">
              {ARCHITECTURE_BLOCK.body}
            </p>
          </Reveal>

          <motion.div style={reduced ? undefined : { y: panelY }}>
            <DepthCard
              glow="var(--verify)"
              intensity={5}
              lift={14}
              className="overflow-hidden rounded-2xl border border-line bg-canvas-2"
            >
              {/* the sweep — one band of light travelling the panel */}
              {!reduced && (
                <span
                  aria-hidden
                  className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-16 opacity-70"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent, color-mix(in srgb, var(--verify) 16%, transparent), transparent)",
                  }}
                />
              )}

              <div className="relative flex items-center justify-between border-b border-line px-5 py-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  <ScrambleText text="Architecture · verify" />
                </span>
                <span aria-hidden className="relative flex h-1.5 w-1.5">
                  {!reduced && (
                    <span className="absolute inset-0 animate-ping-soft rounded-full bg-verify" />
                  )}
                  <span className="relative h-1.5 w-1.5 rounded-full bg-verify" />
                </span>
              </div>

              <ul className="relative divide-y divide-line">
                {ARCHITECTURE_BLOCK.certs.map((c, i) => (
                  <motion.li
                    key={c}
                    initial={reduced ? false : { opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.55, delay: i * 0.1, ease: EASE }}
                    className="flex items-center gap-3.5 px-5 py-4"
                  >
                    <motion.svg
                      aria-hidden
                      viewBox="0 0 12 12"
                      className="h-3.5 w-3.5 shrink-0"
                      fill="none"
                    >
                      <motion.path
                        d="M2 6.2 4.7 9 10 3.4"
                        stroke="var(--verify)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={reduced ? false : { pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{
                          duration: 0.5,
                          delay: 0.25 + i * 0.1,
                          ease: EASE,
                        }}
                      />
                    </motion.svg>
                    <span className="text-[13px] leading-snug text-mute">{c}</span>
                  </motion.li>
                ))}
              </ul>

              <div className="relative flex items-center justify-between border-t border-line px-5 py-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  Core status
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-verify">
                  Algorithm-agile
                </span>
              </div>
            </DepthCard>
          </motion.div>
        </div>
      </Shell>
    </section>
  );
}
