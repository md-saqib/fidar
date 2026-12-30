"use client";

import { useTheme } from "@/lib/useTheme";
import { motion, useReducedMotion } from "motion/react";
import Breadcrumb, { type Crumb } from "./Breadcrumb";
import Reveal from "./motion/Reveal";
import SplitText, { LineReveal } from "./motion/SplitText";
import { Button, Eyebrow, Shell } from "./ui";

type Cta = { label: string; href: string; variant: "primary" | "ghost" };

const EASE = [0.16, 1, 0.3, 1] as const;

export default function PageHero({
  breadcrumb,
  eyebrow,
  headline,
  accent,
  sub,
  ctas = [],
  visual,
  compact = false,
  exactCase = false,
}: {
  breadcrumb: readonly Crumb[];
  eyebrow?: string;
  headline: string;
  /** the closing line, revealed in the brand ramp */
  accent?: string;
  sub?: string;
  ctas?: readonly Cta[];
  visual?: React.ReactNode;
  /** a hero that hands straight over to content, so it never fills the screen */
  compact?: boolean;
  /** keeps the headline as typed, for names like iPhone that headings would capitalize */
  exactCase?: boolean;
}) {
  const reduced = useReducedMotion();
  const dark = useTheme() === "dark";

  return (
    <section
      data-dark-stage={dark ? "" : undefined}
      className={`stage-surface relative overflow-hidden border-b border-line pt-28 lg:pt-30 ${
        compact ? "pb-14 lg:pb-16" : "pb-16 lg:flex lg:min-h-svh lg:items-center lg:pb-20"
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(52rem 34rem at 80% 30%, color-mix(in srgb, var(--brand-2) var(--wash-1), transparent), transparent 66%), radial-gradient(38rem 28rem at 0% 100%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(55% 62% at 76% 45%, black 0%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(55% 62% at 76% 45%, black 0%, transparent 78%)",
        }}
      />

      <Shell className="relative w-full">
        <div className={`grid items-center gap-14 max-lg:grid-cols-1 ${visual ? "lg:grid-cols-[1.02fr_0.98fr] lg:gap-16" : ""}`}>
          <div>
            <Breadcrumb items={breadcrumb} />

            {eyebrow && (
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
                className="mt-8"
              >
                <Eyebrow>{eyebrow}</Eyebrow>
              </motion.div>
            )}

            <h1 className={`mt-5 max-w-4xl font-display type-display ${exactCase ? "normal-case" : ""}`}>
              <span className="block">
                <SplitText text={headline} trigger="mount" delay={0.15} />
              </span>
              {accent && (
                <span className="block">
                  <LineReveal text={accent} trigger="mount" delay={0.5} className="brand-text" />
                </span>
              )}
            </h1>

            {sub && (
              <Reveal delay={420} className="mt-6 max-w-xl">
                <p className="text-base leading-relaxed text-mute lg:text-lg">{sub}</p>
              </Reveal>
            )}

            {ctas.length > 0 && (
              <Reveal delay={520} className="mt-9">
                <div className="flex flex-wrap items-center gap-3">
                  {ctas.map((c) => (
                    <Button key={c.label} href={c.href} variant={c.variant}>
                      {c.label}
                    </Button>
                  ))}
                </div>
              </Reveal>
            )}
          </div>

          {visual && (
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.35, ease: EASE }}
            >
              {visual}
            </motion.div>
          )}
        </div>
      </Shell>
    </section>
  );
}
