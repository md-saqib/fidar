"use client";

import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { DEMO_HREF } from "@/content/site";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import ScrambleText from "../motion/ScrambleText";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Button, Shell } from "../ui";
import HeroVideo from "./HeroVideo";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The frame the video starts in, as insets on the pinned screen.
 *
 * Percentages rather than a grid column, because these are the *from* half of
 * an animation whose *to* half is `0% 0% 0% 0%` — full bleed. A grid cannot be
 * scrubbed to full-screen, so the panel is positioned rather than laid out,
 * and the copy column beside it is sized to match by hand.
 */
const FRAME = { top: "17%", right: "4%", bottom: "13%", left: "52%" };

/**
 * The opening statement, and the shot it plays.
 *
 * Copy left, footage right, on the one dark stage the site has. The stage is
 * not a theme — there is no theme (see app/globals.css) — it is the surface
 * the video lives on, chosen because the footage is graded for near-black and
 * the headline has to read white over it.
 *
 * On a wide screen the section is a 260svh pin holding one screen still, and
 * scrolling it plays three beats rather than moving the page:
 *
 *   0.00 → 0.42  the copy lifts and dissolves
 *   0.10 → 0.72  the video frame opens from its panel to the full viewport,
 *                shedding every framing device as it goes (see HeroVideo)
 *   0.72 → 1.00  it holds full screen, then the pin releases and the next
 *                section scrolls up over it
 *
 * That last hold is deliberate. Without it the video reaches full bleed and is
 * immediately shoved off, which reads as an accident rather than the point.
 *
 * Narrow screens and reduced-motion users get the same content as one static
 * screen: a pin needs both the width and the permission to be worth running.
 * Everything reveals on mount, never on scroll — this is above the fold by
 * definition, so waiting for an intersection risks a headline that never
 * arrives at all.
 */
export default function Hero() {
  const trackRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const pinned = usePinnedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // The copy clears out first, ahead of the frame opening under it — and it
  // goes *backwards* to do it: lifting, shrinking slightly and blurring, so it
  // recedes behind the video rather than sliding across the front of it.
  const copyY = useTransform(scrollYProgress, [0, 0.45], [0, -80]);
  const copyOpacity = useTransform(scrollYProgress, [0.02, 0.34], [1, 0]);
  const copyScale = useTransform(scrollYProgress, [0, 0.34], [1, 0.94]);
  const copyBlurPx = useTransform(scrollYProgress, [0.02, 0.34], [0, 7]);
  const copyBlur = useMotionTemplate`blur(${copyBlurPx}px)`;
  const cueOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);

  // 0 = framed panel, 1 = full bleed. HeroVideo reads the same value to fade
  // its own framing devices out on the way.
  const openness = useTransform(scrollYProgress, [0.1, 0.72], [0, 1]);

  const top = useTransform(openness, [0, 1], [FRAME.top, "0%"]);
  const right = useTransform(openness, [0, 1], [FRAME.right, "0%"]);
  const bottom = useTransform(openness, [0, 1], [FRAME.bottom, "0%"]);
  const left = useTransform(openness, [0, 1], [FRAME.left, "0%"]);

  // the stage light and grid belong to the framed state; once the video owns
  // the screen they would only sit on top of it
  const stageOpacity = useTransform(openness, [0, 0.8], [1, 0]);

  return (
    <section
      ref={trackRef}
      // read by the header, which re-themes itself to light-on-dark for as
      // long as it is over this section — see OVER_DARK in components/Nav.tsx
      data-dark-stage
      className="relative bg-stage text-white"
      style={pinned ? { height: "260svh" } : undefined}
    >
      <div
        className={
          pinned
            ? "sticky top-0 h-svh overflow-hidden"
            : "relative overflow-hidden pb-16 pt-[104px]"
        }
      >
        {/* ---- stage light ----
            Two washes taken from the ends of the ramp, so the room the hero
            sits in is lit by the colours the headline is painted in. */}
        <motion.div
          aria-hidden
          style={reduced || !pinned ? undefined : { opacity: stageOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(58rem 34rem at 78% -8%, color-mix(in srgb, var(--brand-1) 32%, transparent), transparent 64%), radial-gradient(44rem 30rem at 2% 108%, color-mix(in srgb, var(--brand-5) 24%, transparent), transparent 62%)",
            }}
          />
          {/* the fabric grid, masked away from the copy so it never sits under
              a word */}
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "78px 78px",
              maskImage: "radial-gradient(80% 70% at 72% 45%, black 0%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(80% 70% at 72% 45%, black 0%, transparent 78%)",
            }}
          />
        </motion.div>

        {/* ---------- the video ----------
            Positioned, not laid out, so its box can be scrubbed from panel to
            full screen. Below `lg` it goes back into normal flow above the
            copy, where there is no pin to drive any of this.

            It stacks *above* the copy (z-20 against z-10). At rest the two do
            not overlap — the frame starts at 52% and the copy stops at 46% —
            so the order only takes effect once the frame opens, which is
            exactly when the text should be passing behind the footage rather
            than riding over it. */}
        {pinned ? (
          <motion.div
            className="z-20"
            style={{ position: "absolute", top, right, bottom, left }}
          >
            <HeroVideo openness={openness} />
          </motion.div>
        ) : (
          <Shell className="mb-10">
            <div className="mx-auto aspect-[4/5] w-full max-w-[26rem] sm:aspect-[16/10] sm:max-w-none">
              <HeroVideo openness={openness} />
            </div>
          </Shell>
        )}

        {/* ---------- the copy ---------- */}
        <motion.div
          style={
            reduced
              ? undefined
              : { y: copyY, opacity: copyOpacity, scale: copyScale, filter: copyBlur }
          }
          // In the pin this layer spans the whole stage in order to centre the
          // copy vertically, which means it also lies across the video. It has
          // to be transparent to the pointer or the rig never sees a
          // pointermove; the copy block itself takes its events back below.
          className={
            pinned
              ? "pointer-events-none absolute inset-0 z-10 flex flex-col justify-center pt-[72px]"
              : "relative z-10"
          }
        >
          <Shell>
            {/* In the pin the video is positioned against the viewport rather
                than laid out in a grid, so the copy's width is set to clear it
                by hand — 46% of the gutter against a frame starting at 52%. */}
            <div className={pinned ? "pointer-events-auto max-w-[46%]" : ""}>
              <motion.span
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
                className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/60"
              >
                <span
                  aria-hidden
                  className="h-[6px] w-[6px] shrink-0 rounded-full"
                  style={{ background: "var(--brand-gradient)" }}
                />
                The cryptographic trust fabric
              </motion.span>

              <h1 className="mt-5 font-display font-bold leading-[0.96] tracking-[-0.038em] text-(length:--text-hero)">
                <span className="block">
                  <SplitText text="Trust every identity." delay={0.3} trigger="mount" />
                </span>
                <span className="block">
                  {/* One mask over the whole line, so the ramp runs end to end
                      across the sentence instead of restarting inside each word. */}
                  <LineReveal
                    text="Govern every action."
                    delay={0.52}
                    trigger="mount"
                    className="brand-text"
                  />
                </span>
              </h1>

              <motion.p
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.72, ease: EASE }}
                className="mt-6 max-w-xl text-sm leading-relaxed text-white/65 lg:text-base"
              >
                Fidar connects human identity, high-assurance customer authentication,
                Zero Trust application access and AI agent governance through one
                cryptographic trust fabric.
              </motion.p>

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.86, ease: EASE }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Button href="/platform">Explore the Platform</Button>
                <Button href={DEMO_HREF} variant="ghost" onStage>
                  Book a Demo
                </Button>
              </motion.div>
            </div>
          </Shell>
        </motion.div>

        {/* ---- scroll cue ----
            Only where the pin runs: elsewhere the page is obviously scrollable
            and the cue would just eat vertical space. */}
        {pinned && (
          <motion.div
            style={{ opacity: cueOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-7 z-10"
          >
            <Shell className="flex items-center gap-3">
              <span aria-hidden className="relative h-9 w-px overflow-hidden bg-white/20">
                <motion.span
                  animate={{ y: ["-100%", "100%"] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-x-0 h-1/2"
                  style={{ background: "var(--brand-gradient)" }}
                />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                <ScrambleText text="Scroll — humans, machines and agents, all accountable" />
              </span>
            </Shell>
          </motion.div>
        )}
      </div>
    </section>
  );
}
