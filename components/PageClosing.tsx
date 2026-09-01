"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { DEMO_HREF } from "@/content/site";
import Aurora from "./motion/Aurora";
import Reveal from "./motion/Reveal";
import SplitText from "./motion/SplitText";
import ThreadWeave from "./motion/ThreadWeave";
import { Button, Eyebrow, Shell } from "./ui";

/**
 * The closing call to action every interior route ends on.
 *
 * Staged as a seal being struck: three counter-rotating rings converge behind
 * the headline as the section scrolls in, the weave rises underneath, and the
 * copy settles last. It mirrors the homepage's close — the page finishes where
 * the site began — but sized to a section rather than a full viewport.
 *
 * The rings are driven by scroll rather than a loop, so they resolve exactly
 * when the CTA is centred instead of being caught mid-spin.
 */
export default function PageClosing({
  eyebrow,
  headline,
  cta = "Book a Demo",
  href = DEMO_HREF,
}: {
  eyebrow: string;
  headline: string;
  cta?: string;
  href?: string;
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
  const weaveY = useTransform(scrollYProgress, [0, 1], [50, 0]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-t border-line py-24 lg:py-36"
    >
      <Aurora intensity={0.5} />

      {/* ---- the seal ----
          Concentric rings on a shared centre, each closing at its own rate.
          Sized in `vmin` so the figure stays circular and inside the viewport
          on any aspect ratio rather than being cropped on a phone. */}
      <motion.div
        aria-hidden
        style={reduced ? undefined : { opacity: ringOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[62vmin] w-[62vmin] -translate-x-1/2 -translate-y-1/2"
      >
        <motion.span
          style={reduced ? undefined : { scale: ringScale, rotate: ringRotate }}
          className="absolute inset-0 block rounded-full border border-line-2"
        />
        <motion.span
          style={reduced ? undefined : { scale: ringScale, rotate: ringRotateAlt }}
          className="absolute inset-[12%] block rounded-full border border-dashed border-line-2"
        />
        {/* the struck centre — the only filled element, so the rings read as
            an aperture closing onto it */}
        <motion.span
          style={{
            ...(reduced ? {} : { scale: ringScale }),
            background:
              "radial-gradient(closest-side, color-mix(in srgb, var(--human) 22%, transparent), transparent 70%)",
          }}
          className="absolute inset-[26%] block rounded-full"
        />
      </motion.div>

      <motion.div
        aria-hidden
        style={reduced ? undefined : { y: weaveY }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[24svh] [mask-image:linear-gradient(to_top,black,transparent)]"
      >
        <ThreadWeave className="h-full w-full" intensity={0.6} />
      </motion.div>

      <Shell className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <Eyebrow className="justify-center">{eyebrow}</Eyebrow>
          </Reveal>

          <h2 className="mt-6 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
            <SplitText text={headline} />
          </h2>

          <Reveal delay={220}>
            <div className="mt-10 flex justify-center">
              <Button href={href}>{cta}</Button>
            </div>
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
