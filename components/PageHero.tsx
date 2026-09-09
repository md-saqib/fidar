"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { Fragment, useRef } from "react";
import { useTheme } from "@/lib/useTheme";
import Aurora from "./motion/Aurora";
import Reveal from "./motion/Reveal";
import ScrambleText from "./motion/ScrambleText";
import SplitText from "./motion/SplitText";
import ThreadWeave from "./motion/ThreadWeave";
import { Button, Eyebrow, Shell } from "./ui";

type Crumb = { label: string; href?: string };
type Cta = { label: string; href: string; variant: "primary" | "ghost" };

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The opening block every interior route shares.
 *
 * Built as three depth planes that separate as you scroll: the receding fabric
 * floor moves fastest, the weave and aurora drift behind it, and the copy
 * lifts and fades out last. Nothing here waits for an intersection — this is
 * above the fold on every route, so everything reveals on mount.
 *
 * The floor is the literal reading of the brand: a woven plane laid back in
 * perspective, tinted by the two thread colours. It is CSS gradients on a
 * single rotated layer rather than geometry, so it costs one composited layer
 * and stays sharp at any width.
 *
 * It opens on the dark stage, like the homepage does. An interior route that
 * began on paper was a different site above the fold from the one the homepage
 * had just introduced — same weave, same aurora, opposite ground — and the
 * first screen is the whole of that impression. `on-stage` is the entire
 * change: every layer in here already paints from `--line-2`, `--ink` and
 * `--faint`, so the floor, the weave, the breadcrumb, the scroll cue and both
 * button variants resolve against the stage set without a single one of them
 * being told about it.
 *
 * It follows the theme, like the homepage's hero does: `stage-surface` is the
 * deep stage in dark and paper in light, and every layer in here — the floor,
 * the weave, the aurora, the breadcrumb, the scroll cue and both button
 * variants — was already painted from `--line-2`, `--ink` and `--faint`, so
 * none of them had to be told. What the class used to be was `on-stage`, which
 * held it dark whatever the page did; the argument for that was that a
 * statement changing ground under you is a weaker one, and the answer is that
 * the ground is not changing under anyone — it changes when a visitor asks it
 * to, and asking for light mode and getting a dark screen is the weaker
 * statement.
 *
 * `data-dark-stage` in dark only, because that attribute tells the header to
 * paint light ink over this section — see OVER_DARK in components/Nav.tsx — and
 * in light there is nothing dark here to paint over.
 */
export default function PageHero({
  breadcrumb,
  eyebrow,
  headline,
  sub,
  ctas = [],
}: {
  breadcrumb: readonly Crumb[];
  eyebrow: string;
  headline: string;
  sub?: string;
  ctas?: readonly Cta[];
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const dark = useTheme() === "dark";

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const floorY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const weaveY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section
      ref={ref}
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative overflow-hidden border-b border-line pb-20 pt-[128px] lg:pb-28 lg:pt-[176px]"
    >
      <Aurora intensity={0.55} />

      {/* ---- the fabric floor ----
          Laid back on the X axis so it recedes toward the headline. The mask
          fades it out before it reaches the copy, so the lines never run
          behind a word. Hidden below `sm`: at phone widths the plane is wider
          than it is deep and reads as a smear rather than a floor. */}
      <motion.div
        aria-hidden
        style={reduced ? undefined : { y: floorY }}
        className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[26rem] sm:block"
      >
        <div
          className="h-full w-full [mask-image:linear-gradient(to_top,black,transparent_85%)]"
          style={{ perspective: "600px" }}
        >
          <div
            className="h-full w-full origin-bottom"
            style={{
              transform: "rotateX(72deg) scale(1.6)",
              backgroundImage:
                "linear-gradient(to right, var(--line-2) 1px, transparent 1px), linear-gradient(to bottom, var(--line-2) 1px, transparent 1px)",
              backgroundSize: "80px 80px",
            }}
          />
        </div>
      </motion.div>

      {/* ---- the weave ----
          Same placement as the homepage so the interior pages read as the
          same site, but parallaxed against the floor rather than fixed. */}
      <motion.div
        aria-hidden
        style={reduced ? undefined : { y: weaveY }}
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[70%] lg:block [mask-image:linear-gradient(to_right,transparent,rgba(0,0,0,0.4)_45%,black_85%)]"
      >
        <ThreadWeave className="h-full w-full" intensity={0.7} />
      </motion.div>

      <motion.div style={reduced ? undefined : { y: copyY, opacity: copyOpacity }}>
        <Shell className="relative">
          <Reveal mode="fade">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                {breadcrumb.map((c, i) => (
                  <Fragment key={c.label}>
                    {i > 0 && (
                      <li aria-hidden className="text-line-2">
                        /
                      </li>
                    )}
                    <li>
                      {c.href ? (
                        <Link
                          href={c.href}
                          className="group relative transition-colors hover:text-ink"
                        >
                          {c.label}
                          <span
                            aria-hidden
                            className="absolute -bottom-1 left-0 h-px w-0 bg-ink transition-all duration-300 group-hover:w-full"
                          />
                        </Link>
                      ) : (
                        <span className="text-mute">{c.label}</span>
                      )}
                    </li>
                  </Fragment>
                ))}
              </ol>
            </nav>
          </Reveal>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="mt-7"
          >
            <Eyebrow>{eyebrow}</Eyebrow>
          </motion.div>

          <h1 className="mt-5 max-w-4xl font-display font-bold leading-[1.03] tracking-[-0.035em] text-(length:--text-display)">
            <SplitText text={headline} trigger="mount" delay={0.15} />
          </h1>

          {sub && (
            <Reveal delay={350} className="mt-6 max-w-2xl">
              <p className="text-sm leading-relaxed text-mute lg:text-base">{sub}</p>
            </Reveal>
          )}

          {ctas.length > 0 && (
            <Reveal delay={450} className="mt-9">
              <div className="flex flex-wrap items-center gap-3">
                {ctas.map((c) => (
                  <Button key={c.label} href={c.href} variant={c.variant}>
                    {c.label}
                  </Button>
                ))}
              </div>
            </Reveal>
          )}

          {/* ---- scroll cue ----
              Hidden on phones, where the page is obviously scrollable and the
              cue would only eat vertical space above the fold. */}
          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="mt-14 hidden items-center gap-3 lg:flex"
          >
            <span aria-hidden className="relative h-9 w-px overflow-hidden bg-line">
              <motion.span
                animate={reduced ? undefined : { y: ["-100%", "100%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-x-0 h-1/2 bg-ink"
              />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
              <ScrambleText text="Scroll to explore" />
            </span>
          </motion.div>
        </Shell>
      </motion.div>
    </section>
  );
}
