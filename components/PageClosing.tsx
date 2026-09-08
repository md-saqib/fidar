"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { DEMO_HREF } from "@/content/site";
import Aurora from "./motion/Aurora";
import Reveal from "./motion/Reveal";
import SplitText from "./motion/SplitText";
import { Button, Eyebrow, Shell } from "./ui";

/** the second way out, where a page does not name its own */
const DEFAULT_SECONDARY = { label: "Explore the architecture", href: "/platform" };

/**
 * The closing call to action every interior route ends on.
 *
 * A contained panel rather than a full-bleed band: the CTA is inset from the
 * page on all four sides, tinted, and rounded, so the page finishes on an
 * object you could pick up rather than trailing off into another section. The
 * statement is set large down the left and the two ways out are parked at the
 * bottom right, which is the shape the client signed off on — the asymmetry is
 * the point, because a centred headline over centred buttons gives the eye no
 * reason to travel and no reason to land.
 *
 * The tint is the ramp at low percentages over the page's own canvas, not a
 * new colour: violet through the body, a magenta bloom off the top right and a
 * second violet one at the foot, all soft enough that the panel reads as paper
 * that has been lit rather than as a coloured box. Everything resolves through
 * `color-mix` against `--canvas-2`, so the panel follows the surface it is on
 * instead of being pinned to one hex value.
 *
 * The seal is kept from the previous version but moved off to the right, where
 * the headline no longer is: three rings converging as the section scrolls in,
 * clipped by the panel so they read as an arc passing behind it rather than a
 * diagram sitting in it. Scroll-driven rather than looping, so they resolve
 * exactly when the panel is centred instead of being caught mid-spin.
 */
export default function PageClosing({
  eyebrow,
  headline,
  cta = "Book a Demo",
  href = DEMO_HREF,
  secondary = DEFAULT_SECONDARY,
}: {
  eyebrow: string;
  headline: string;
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

          {/* ---- the seal ----
              Concentric rings on a shared centre, each closing at its own rate,
              anchored to the right where the type is not. Sized in `vmin` so
              the figure stays circular on any aspect ratio, and hung off the
              panel's edge so the clip does the composition. */}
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
            {/* the struck centre — the only filled element, so the rings read
                as an aperture closing onto it */}
            <motion.span
              style={{
                ...(reduced ? {} : { scale: ringScale }),
                background:
                  "radial-gradient(closest-side, color-mix(in srgb, var(--human) 20%, transparent), transparent 70%)",
              }}
              className="absolute inset-[26%] block rounded-full"
            />
          </motion.div>

          {/* `items-end` is what parks the buttons on the headline's last line
              rather than beside its first. Below `lg` they simply follow it. */}
          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <Reveal>
                <Eyebrow>{eyebrow}</Eyebrow>
              </Reveal>

              <h2 className="mt-6 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-display)">
                <SplitText text={headline} />
              </h2>
            </div>

            <Reveal delay={220} className="lg:col-span-5">
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Button href={href}>{cta}</Button>
                {secondary && (
                  // Filled rather than bare: on a tinted panel an outline alone
                  // has nothing to sit against, and the canvas underneath is
                  // the one surface that reads as "the other button" without
                  // introducing a second colour.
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
