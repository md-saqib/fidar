"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { DEMO_HREF } from "@/lib/site";
import Aurora from "./motion/Aurora";
import Reveal from "./motion/Reveal";
import SplitText from "./motion/SplitText";
import { Button, Eyebrow, Shell } from "./ui";

/** the second way out, where a page does not name its own */
const DEFAULT_SECONDARY = { label: "Explore the architecture", href: "/platform" };

export default function PageClosing({
  eyebrow,
  headline,
  lead,
  cta = "Book a Demo",
  href = DEMO_HREF,
  secondary = DEFAULT_SECONDARY,
}: {
  eyebrow?: string;
  headline: string;
  lead?: string;
  cta?: string;
  href?: string;
  /** the quieter second action, or `null` on a page that is already there */
  secondary?: { label: string; href: string } | null;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const ringScale = useTransform(scrollYProgress, [0, 1], [1.35, 1]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [-35, 0]);
  const ringRotateAlt = useTransform(scrollYProgress, [0, 1], [40, 0]);
  const ringOpacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);

  return (
    <section ref={ref} className="border-t border-line py-16 lg:py-24">
      <Shell>
        <div
          className="relative overflow-hidden rounded-[clamp(1.25rem,2.6vw,2.25rem)] border border-line px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16"
          style={{
            background: [
              "radial-gradient(120% 130% at 88% 6%, color-mix(in srgb, var(--brand-4) 13%, transparent), transparent 62%)",
              "radial-gradient(100% 120% at 2% 100%, color-mix(in srgb, var(--brand-1) 14%, transparent), transparent 58%)",
              "color-mix(in srgb, var(--brand-1) 6%, var(--canvas-2))",
            ].join(", "),
          }}
        >
          <Aurora intensity={0.35} />

          <motion.div
            aria-hidden
            style={reduced ? undefined : { opacity: ringOpacity }}
            className="pointer-events-none absolute -right-[10vmin] top-1/2 h-[54vmin] w-[54vmin] -translate-y-1/2"
          >
            <motion.span
              style={reduced ? undefined : { scale: ringScale, rotate: ringRotate }}
              className="absolute inset-0 block rounded-full border border-line-2"
            />
            <motion.span
              style={reduced ? undefined : { scale: ringScale, rotate: ringRotateAlt }}
              className="absolute inset-[12%] block rounded-full border border-dashed border-line-2"
            />
            <motion.span
              style={{
                ...(reduced ? {} : { scale: ringScale }),
                background:
                  "radial-gradient(closest-side, color-mix(in srgb, var(--human) 20%, transparent), transparent 70%)",
              }}
              className="absolute inset-[26%] block rounded-full"
            />
          </motion.div>

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              {eyebrow && (
                <Reveal>
                  <Eyebrow className="mb-6">{eyebrow}</Eyebrow>
                </Reveal>
              )}

              <h2 className="font-display type-head">
                <SplitText text={headline} />
              </h2>

              {lead && (
                <Reveal delay={160}>
                  <p className="mt-5 text-base text-mute lg:text-lg">{lead}</p>
                </Reveal>
              )}
            </div>

            <Reveal delay={220} className="lg:col-span-5">
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Button href={href}>{cta}</Button>
                {secondary && (
                  <Button href={secondary.href} variant="ghost" className="bg-canvas-2">
                    {secondary.label}
                  </Button>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </Shell>
    </section>
  );
}
