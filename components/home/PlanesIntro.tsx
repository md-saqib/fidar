"use client";

import { useTheme } from "@/lib/useTheme";
import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import PlaneHub from "../platform/PlaneHub";
import { Eyebrow, Shell } from "../ui";

const HEAD = {
  eyebrow: "How Fidar fits",
  line1: "One trust architecture.",
  line2: "Different trust problems.",
  description:
    "Customers, employees and AI agents require different controls. Fidar gives each a purpose-built security plane without fragmenting the trust model underneath.",
};

export default function PlanesIntro() {
  const dark = useTheme() === "dark";

  return (
    <section
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative overflow-hidden border-b border-line pb-12 pt-24 [--core:min(var(--hub),32vw)] [--hub:clamp(21rem,calc(100svh-26rem),36rem)] lg:pb-10 lg:pt-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(56rem 32rem at 50% 80%, color-mix(in srgb, var(--brand-2) var(--wash-1), transparent), transparent 68%), radial-gradient(40rem 26rem at 0% 0%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(70% 55% at 50% 72%, black 0%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(70% 55% at 50% 72%, black 0%, transparent 78%)",
        }}
      />

      <Shell className="relative">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-10 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16">
          <div>
            <Reveal mode="fade">
              <Eyebrow>{HEAD.eyebrow}</Eyebrow>
            </Reveal>
            <h2 className="mt-4 font-display type-head">
              <span className="block">
                <SplitText text={HEAD.line1} />
              </span>
              <span className="block">
                <LineReveal text={HEAD.line2} delay={0.15} className="brand-text" />
              </span>
            </h2>
          </div>

          <div className="lg:pb-2">
            <Reveal delay={200}>
              <p className="max-w-xl text-sm leading-relaxed text-mute lg:text-base">
                {HEAD.description}
              </p>
            </Reveal>
          </div>
        </div>

        <PlaneHub className="mt-10 lg:mt-12" />
      </Shell>
    </section>
  );
}
