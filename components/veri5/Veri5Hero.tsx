"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useState } from "react";
import { DEMO_HREF } from "@/lib/site";
import { useTheme } from "@/lib/useTheme";
import Breadcrumb from "../Breadcrumb";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Button, Eyebrow, Shell } from "../ui";
import TrustLattice, { BEATS } from "./TrustLattice";

const EASE = [0.16, 1, 0.3, 1] as const;

const CRUMBS = [
  { label: "Home", href: "/" },
  { label: "Platform", href: "/platform" },
  { label: "Veri5" },
] as const;

const CLAIMS = [
  "Phishing-resistant",
  "Behavioral biometrics",
  "Post-quantum ready",
  "Device-bound",
] as const;

export default function Veri5Hero() {
  const reduced = useReducedMotion();
  const dark = useTheme() === "dark";
  const [beat, setBeat] = useState(0);

  const onBeat = useCallback((i: number) => setBeat(i), []);

  return (
    <section
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative overflow-hidden border-b border-line pb-16 pt-[112px] lg:pb-24 lg:pt-[152px]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(52rem 32rem at 82% 6%, color-mix(in srgb, var(--brand-2) var(--wash-1), transparent), transparent 66%), radial-gradient(38rem 28rem at 0% 100%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />

      <Shell className="relative">
        <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          {/* ---------- the words ---------- */}
          <div>
            <Breadcrumb items={CRUMBS} />

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
              className="mt-8"
            >
              <Eyebrow>High-assurance customer authentication</Eyebrow>
            </motion.div>

            {/* the product name carries the section — everything else is support */}
            <h1 className="mt-4">
              <motion.span
                initial={reduced ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
                className="block font-display type-hero type-strong brand-text"
              >
                Veri5
              </motion.span>
              <span className="mt-2 block font-display type-head text-ink">
                <SplitText text="Is that a real customer?" trigger="mount" delay={0.44} />
              </span>
            </h1>

            <Reveal delay={520} className="mt-6 max-w-xl">
              <p className="text-sm leading-relaxed text-mute lg:text-base">
                Veri5 establishes trust in the customer, their device and the
                transaction itself — so a stolen credential is no longer enough to
                take over an account, and a genuine customer is no longer made to
                prove it with an OTP.
              </p>
            </Reveal>

            <Reveal delay={620} className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <Button href={DEMO_HREF}>Book a Demo</Button>
                <Button href="/solutions" variant="ghost">
                  Banking use cases
                </Button>
              </div>
            </Reveal>

            <Reveal delay={700} className="mt-8">
              <ul className="flex flex-wrap gap-2">
                {CLAIMS.map((claim) => (
                  <li
                    key={claim}
                    className="rounded-full border border-line px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mute"
                  >
                    {claim}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* ---------- the volume, and what it is saying ---------- */}
          <Reveal mode="fade" delay={240}>
            <div className="relative">
              <TrustLattice onBeat={onBeat} className="mx-auto w-full max-w-[34rem]" />

              <div className="mt-5 border-t border-line pt-5">
                <ol className="flex flex-wrap gap-x-4 gap-y-2">
                  {BEATS.map((b, i) => (
                    <li
                      key={b.label}
                      aria-current={i === beat ? "step" : undefined}
                      className="font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-500"
                      style={{ color: i === beat ? "var(--brand)" : "var(--faint)" }}
                    >
                      {b.label}
                    </li>
                  ))}
                </ol>
                <p className="mt-3 min-h-[2.5rem] max-w-md text-[13px] leading-relaxed text-mute">
                  <motion.span
                    key={beat}
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="block"
                  >
                    {BEATS[beat].note}
                  </motion.span>
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
