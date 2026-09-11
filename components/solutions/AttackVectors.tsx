"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "What Fidar stops",
  headline: "Every major attack vector. Neutralised by design.",
  callout: "Stolen PII, passwords and OTPs have zero impact.",
  calloutBody: "Device-bound, post-quantum identity means breached data gives attackers nothing actionable.",
} as const;

const VECTORS = [
  {
    title: "Account takeover",
    body: "Stolen credentials cannot log in — a device-bound signature is required, whatever data was breached.",
    outcome: "Data theft: zero impact",
  },
  {
    title: "SIM swap & OTP interception",
    body: "OTPs are gone entirely. There is no SMS code to intercept, redirect or talk someone out of.",
    outcome: "OTP surface eliminated",
  },
  {
    title: "Deepfake & voice cloning",
    body: "Behavioural biometrics continuously verify the real human behind the device, in real time.",
    outcome: "Silent continuous re-auth",
  },
  {
    title: "Phishing & AiTM",
    body: "Authentication is domain-bound, so phishing pages and man-in-the-middle relays receive nothing usable.",
    outcome: "Nothing to phish",
  },
  {
    title: "Card skimming & PIN theft",
    body: "Cardless ATM access with a biometric device token — no card inserted, no PIN entered, nothing to clone.",
    outcome: "ATM fraud: zero surface",
  },
  {
    title: "Session hijack & replay",
    body: "Sessions are cryptographically re-bound per interaction. Stolen tokens expire at once, and PQC signatures prevent replay.",
    outcome: "PQC session integrity",
  },
  {
    title: "Social engineering & impersonation",
    body: "Biometric push authentication in both call directions — agents can't be fooled by recited details, customers can't be fooled by fake callers.",
    outcome: "Caller verified at source",
  },
  {
    title: "Assisted fraud",
    body: "Agent authentication is individual and device-bound. Every action is cryptographically attributed — no shared passwords.",
    outcome: "Full audit, zero sharing",
  },
] as const;

export default function AttackVectors() {
  const grid = useRef<HTMLUListElement>(null);
  const inView = useInView(grid, { once: true, amount: 0.2 });
  const reduced = Boolean(useReducedMotion());
  const play = inView || reduced;

  return (
    <section id="attack-vectors" className="relative scroll-mt-20 overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <Reveal>
            <Eyebrow>{HEAD.eyebrow}</Eyebrow>
            <h2 className="mt-5 max-w-2xl font-display type-head">
              <SplitText text={HEAD.headline} />
            </h2>
          </Reveal>

          <Reveal delay={150}>
            <div className="flex gap-4 rounded-2xl border border-line bg-canvas-2 p-5 lg:p-6">
              <svg aria-hidden viewBox="0 0 24 24" className="h-9 w-9 shrink-0" fill="none">
                <path
                  d="M12 2.5 4 5.5v6c0 4.9 3.4 8.6 8 10 4.6-1.4 8-5.1 8-10v-6l-8-3Z"
                  stroke="var(--verify)"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="m8.5 12 2.4 2.4 4.6-4.9" stroke="var(--verify)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>
                <p className="font-display text-base font-bold capitalize tracking-[-0.02em] lg:text-lg">{HEAD.callout}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-mute">{HEAD.calloutBody}</p>
              </div>
            </div>
          </Reveal>
        </div>

        <ul ref={grid} className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {VECTORS.map((v, i) => {
            // the sweep crosses the grid in reading order, so the page seems to be closing each door in turn
            const at = reduced ? 0 : 0.35 + i * 0.16;
            return (
              <motion.li
                key={v.title}
                initial={reduced ? false : { opacity: 0, y: 26 }}
                animate={play ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.7, delay: reduced ? 0 : (i % 4) * 0.07, ease: EASE }}
                className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 p-5 lg:p-6"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-danger/60" />
                <motion.span
                  aria-hidden
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={play ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.6, delay: at, ease: EASE }}
                  className="absolute inset-x-0 top-0 h-px origin-left bg-verify"
                />

                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  Vector {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-base font-bold leading-snug tracking-[-0.02em] lg:text-lg">{v.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-mute">{v.body}</p>

                <div className="relative mt-5 h-8 border-t border-line pt-3">
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ opacity: play ? 0 : 1, y: play ? -6 : 0 }}
                    transition={{ duration: 0.35, delay: at }}
                    className="absolute inset-x-0 top-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-danger"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-danger" />
                    Exposed
                  </motion.span>
                  <motion.span
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={play ? { opacity: 1, y: 0 } : undefined}
                    transition={{ duration: 0.45, delay: at + 0.1, ease: EASE }}
                    className="absolute inset-x-0 top-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-verify"
                  >
                    <span aria-hidden>✓</span>
                    {v.outcome}
                  </motion.span>
                </div>
              </motion.li>
            );
          })}
        </ul>

        <p className="mt-10 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
          Fraud is not inevitable. It is a design failure. <span className="brand-text">Fidar fixes the design.</span>
        </p>
      </Shell>
    </section>
  );
}
