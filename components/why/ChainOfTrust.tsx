"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";
import { FingerprintIcon, KeyIcon, OwnerIcon, PolicyIcon, ProofIcon } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;

const STEPS = [
  { title: "Verify identity", body: "Establish who—or what—is acting.", Icon: FingerprintIcon },
  { title: "Establish ownership", body: "Link the identity to a responsible owner.", Icon: OwnerIcon },
  { title: "Bound authority", body: "Define purpose, permissions and limits.", Icon: KeyIcon },
  { title: "Govern action", body: "Enforce policy at the moment of execution.", Icon: PolicyIcon },
  { title: "Preserve proof", body: "Record the actor, authority and outcome.", Icon: ProofIcon },
];

const TRAITS = ["Cryptographic by design", "Algorithm-agile", "Post-quantum-ready"];

const ramp = (i: number) => `var(--brand-${i + 1})`;

// card centres on a 500-wide box, so each thread drops from under its step
const THREADS = [50, 150, 250, 350, 450];

export default function ChainOfTrust() {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const inView = useInView(listRef, { amount: 0.4 });
  const [active, setActive] = useState(-1);

  // the lit step walks the chain while it is on screen
  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % (STEPS.length + 1)), 1100);
    return () => window.clearInterval(id);
  }, [inView, reduced]);

  return (
    <section id="trust-fabric" className="relative scroll-mt-20 overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <Reveal>
            <Eyebrow>The Fidar approach</Eyebrow>
            <h2 className="mt-5 font-display type-head">
              <SplitText text="Connect the whole chain of trust." />
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <p className="max-w-xl text-base leading-relaxed text-mute lg:pb-1.5 lg:text-lg">
              Across customers, workforces and AI agents—from verified identity to accountable action.
            </p>
          </Reveal>
        </div>

        <ol ref={listRef} className="mt-12 grid gap-3 sm:grid-cols-2 lg:mt-16 lg:grid-cols-5 lg:gap-5">
          {STEPS.map(({ title, body, Icon }, i) => {
            const lit = active >= i && active < STEPS.length;
            const current = active === i;
            const color = ramp(i);

            return (
              <motion.li
                key={title}
                initial={reduced ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, delay: i * 0.09, ease: EASE }}
                className="relative"
              >
                <div
                  className="relative flex h-full flex-col overflow-hidden rounded-2xl border bg-canvas-2 p-5 transition-[border-color,box-shadow,transform] duration-500 lg:p-6"
                  style={{
                    borderColor: current ? color : "var(--line)",
                    boxShadow: current ? `0 18px 40px -24px ${color}` : undefined,
                    transform: current ? "translateY(-4px)" : undefined,
                  }}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{
                      opacity: lit ? 1 : 0,
                      background: `radial-gradient(90% 60% at 20% 0%, color-mix(in srgb, ${color} calc(14% * var(--bloom) + 6%), transparent), transparent 70%)`,
                    }}
                  />

                  <div className="relative flex items-start justify-between">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-500"
                      style={{
                        color: lit ? "#fff" : color,
                        background: lit ? color : `color-mix(in srgb, ${color} 12%, transparent)`,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.18em] text-faint">{String(i + 1).padStart(2, "0")}</span>
                  </div>

                  <h3 className="relative mt-6 font-display text-lg font-bold leading-snug tracking-[-0.025em]">{title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-mute">{body}</p>
                </div>

                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute -right-[1.5rem] top-[2.9rem] z-10 hidden h-7 w-7 items-center justify-center rounded-full border bg-canvas text-xs transition-colors duration-500 lg:flex"
                    style={{
                      borderColor: active > i && active < STEPS.length ? ramp(i + 1) : "var(--line-2)",
                      color: active > i && active < STEPS.length ? ramp(i + 1) : "var(--faint)",
                    }}
                  >
                    →
                  </span>
                )}
              </motion.li>
            );
          })}
        </ol>

        <div aria-hidden className="hidden lg:block">
          <svg viewBox="0 0 500 56" preserveAspectRatio="none" className="block h-14 w-full" fill="none">
            {THREADS.map((x, i) => (
              <g key={x}>
                <path d={`M ${x} 0 V 56`} stroke="var(--line-2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path
                  d={`M ${x} 0 V 56`}
                  stroke={ramp(i)}
                  strokeWidth="1.6"
                  vectorEffect="non-scaling-stroke"
                  className={reduced ? undefined : "animate-flow"}
                  style={{ animationDuration: `${1.2 + i * 0.15}s`, opacity: active >= i && active < STEPS.length ? 1 : 0.35 }}
                />
              </g>
            ))}
          </svg>
        </div>

        <Reveal delay={120} className="mt-4 lg:mt-0">
          <div className="relative isolate overflow-hidden rounded-2xl px-6 py-7 text-white lg:px-10 lg:py-8">
            <div
              aria-hidden
              className={`absolute inset-0 -z-10 ${reduced ? "" : "animate-ramp"}`}
              style={{
                backgroundImage:
                  "linear-gradient(110deg, #241a4d 0%, var(--brand-1) 25%, var(--brand-3) 50%, var(--brand-5) 75%, #241a4d 100%)",
                backgroundSize: "300% 100%",
                animationDuration: "18s",
              }}
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
                maskImage: "linear-gradient(90deg, transparent, black 30%, black 70%, transparent)",
                WebkitMaskImage: "linear-gradient(90deg, transparent, black 30%, black 70%, transparent)",
              }}
            />

            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <p className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-bold leading-none tracking-[-0.04em]">
                Fidar Trust Fabric
              </p>
              <ul className="flex flex-wrap gap-2">
                {TRAITS.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] backdrop-blur"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal delay={200} className="mt-6">
          <p className="text-center text-base leading-relaxed text-mute lg:text-lg">
            Identity, access and AI controls become stronger when they share a verifiable foundation.
          </p>
        </Reveal>
      </Shell>
    </section>
  );
}
