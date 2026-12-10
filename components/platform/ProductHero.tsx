"use client";

import { motion, useReducedMotion } from "motion/react";
import { DEMO_HREF } from "@/lib/site";
import { useTheme } from "@/lib/useTheme";
import Breadcrumb from "../Breadcrumb";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Button, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ProductHero({
  name,
  eyebrow,
  line,
  body,
  secondary,
  chips,
  site,
  children,
}: {
  name: string;
  eyebrow: string;
  line: string;
  body: string;
  secondary: { label: string; href: string; target?: string };
  /** short capability labels under the buttons */
  chips?: readonly string[];
  /** the product's own website, opened in a new tab */
  site?: string;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const dark = useTheme() === "dark";

  // --hero-room is the height left inside the padding; visuals size to it so the hero never runs past one screen
  return (
    <section
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative flex min-h-svh items-center overflow-hidden border-b border-line pb-16 pt-28 [--hero-room:999rem] lg:pb-20 lg:pt-30 lg:[--hero-room:calc(100svh_-_12.5rem)]"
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
        <div className="grid items-center gap-10 max-lg:grid-cols-1 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          <div>
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Platform", href: "/platform" },
                { label: name },
              ]}
            />

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
              className="mt-8"
            >
              <Eyebrow>{eyebrow}</Eyebrow>
            </motion.div>

            <h1 className="mt-4">
              <motion.span
                initial={reduced ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
                className="block font-display type-hero type-strong brand-text"
              >
                {name}
              </motion.span>
              <span className="mt-2 block font-display type-head text-ink">
                <SplitText text={line} trigger="mount" delay={0.44} />
              </span>
            </h1>

            <Reveal delay={520} className="mt-6 max-w-xl">
              <p className="text-sm leading-relaxed text-mute lg:text-base">{body}</p>
            </Reveal>

            <Reveal delay={620} className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <Button href={DEMO_HREF}>Book a Demo</Button>
                <Button href={secondary.href} variant="ghost" target={secondary.target}>
                  {secondary.label}
                </Button>
              </div>
            </Reveal>

            {chips && (
              <ul className="mt-6 flex max-w-xl flex-wrap gap-2">
                {chips.map((chip, i) => (
                  <motion.li
                    key={chip}
                    initial={reduced ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.72 + i * 0.08, ease: EASE }}
                    className="rounded-full border border-line px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mute"
                  >
                    {chip}
                  </motion.li>
                ))}
              </ul>
            )}

            {site && (
              <Reveal delay={720} className="mt-6">
                <a
                  href={site}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group inline-flex items-center gap-3 rounded-xl border border-line bg-canvas-2/60 py-1.5 pl-2 pr-4 text-sm text-mute backdrop-blur transition-colors duration-300 hover:border-line-2 hover:text-ink"
                >
                  <span className="relative flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: "var(--brand-gradient)" }}>
                    {!reduced && (
                      <span aria-hidden className="animate-ping-soft absolute inset-0 rounded-lg" style={{ background: "var(--brand-gradient)" }} />
                    )}
                    <svg aria-hidden viewBox="0 0 16 16" className="relative h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <circle cx="8" cy="8" r="6.2" />
                      <path d="M1.8 8h12.4M8 1.8c1.8 1.9 2.6 3.9 2.6 6.2S9.8 12.3 8 14.2M8 1.8C6.2 3.7 5.4 5.7 5.4 8s.8 4.3 2.6 6.2" />
                    </svg>
                  </span>
                  <span>
                    Visit <span className="font-medium text-ink">{new URL(site).hostname.replace(/^www\./, "")}</span>
                  </span>
                  <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    ↗
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Reveal>
            )}
          </div>

          <Reveal mode="fade" delay={240}>
            {children}
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
