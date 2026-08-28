"use client";

import { CLOSING } from "@/content/home";
import { DEMO_HREF } from "@/content/site";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import ThreadWeave from "../motion/ThreadWeave";
import { Button, Eyebrow, Shell } from "../ui";

/**
 * The close. The weave returns underneath — the same canvas that opened the
 * page, so the scroll ends where it began and the four steps read as the
 * fabric being tied off.
 */
export default function ClosingCTA() {
  return (
    <section className="relative flex min-h-svh flex-col justify-center overflow-hidden py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50rem 30rem at 50% 110%, color-mix(in srgb, var(--human) 15%, transparent), transparent 65%)",
        }}
      />
      <ThreadWeave className="absolute inset-x-0 bottom-0 h-[30svh] opacity-45" />

      <Shell className="relative">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <Eyebrow className="justify-center">{CLOSING.eyebrow}</Eyebrow>
          </Reveal>

          <h2 className="mt-7 font-display font-bold leading-[1.02] tracking-[-0.04em] text-(length:--text-display)">
            <SplitText text={CLOSING.headline} />
          </h2>

          <Reveal delay={200}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
              {CLOSING.steps.map((step, i) => (
                <span key={step} className="flex items-center gap-4">
                  {step}
                  {i < CLOSING.steps.length - 1 && (
                    <span aria-hidden className="text-line-2">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={320}>
            <div className="mt-10 flex justify-center">
              <Button href={DEMO_HREF} className="px-9 py-4 text-base">
                Book a Demo
              </Button>
            </div>
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
