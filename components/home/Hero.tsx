"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef } from "react";
import { DEMO_HREF } from "@/lib/site";
import { useCurtainLifted } from "@/lib/curtain";
import useMediaQuery from "@/lib/useMediaQuery";
import { useTheme } from "@/lib/useTheme";
import ScrambleText from "../motion/ScrambleText";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Button, Shell } from "../ui";
import HeroVideo from "./HeroVideo";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The frame the video starts in, as fractions of the pinned stage. They are the
 * *from* half of an animation whose *to* half is a flush 0 on all four sides —
 * a grid cannot be scrubbed to full screen, so the panel is positioned rather
 * than laid out.
 *
 * Two frames, because the copy sits somewhere different at each width: beside
 * the video on a desktop, above it on a phone. Only the starting box differs.
 */
const FRAME = {
  wide: { top: 0.17, right: 0.04, bottom: 0.13, left: 0.52 },
  narrow: { right: 0.05, bottom: 0.05, left: 0.05 },
};

/** the copy layer's top padding, per width — it clears the fixed bar */
const COPY_TOP = { wide: 72, narrow: 88 };

/** breathing room between the bottom of the copy and the top of the frame */
const COPY_GAP = 18;

/** the frame never gets squeezed below this, however tall the copy runs */
const MIN_FRAME_H = 190;

/**
 * The opening statement, and the shot it plays.
 *
 * Copy left, footage right. The room follows the theme: the deep stage in dark,
 * paper in light, and every word in here is painted from `--ink`, `--mute` and
 * `--faint` so it flips with it. What does *not* flip is the footage — it is
 * graded for near-black and always will be — but the footage is a panel on the
 * surface rather than the surface itself, so in light mode it reads as a plate
 * laid on paper. `data-dark-stage` moves accordingly: in dark it is the whole
 * section, in light it is only the video frame, which is the one thing the
 * header can actually end up over that is still near-black. See OVER_DARK in
 * components/Nav.tsx.
 *
 * That the copy never has to read over the open video is what makes this work
 * at all: it has faded out by 0.34 and the frame does not reach full bleed
 * until 0.72.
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
 * The reveal is triggered by the curtain lifting rather than by mount. Mount
 * happens under the loader, so a mount-triggered reveal plays out entirely
 * behind an opaque panel and the visitor's first sight of the hero is its
 * finished state — the headline never arrives, it is simply already there. It
 * is keyed on that signal, so the whole block remounts and plays once the
 * shutter starts opening. The copy is in the markup either way, which is what
 * matters for a crawler; only the animation waits.
 *
 * It is never triggered on scroll. This is above the fold by definition, so
 * waiting for an intersection risks a headline that never arrives at all.
 */
export default function Hero() {
  const trackRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const revealed = useCurtainLifted();
  const dark = useTheme() === "dark";

  // The pin runs at every width now. It used to be desktop-only via
  // usePinnedMotion(), which is the right default for a pinned *stage* full of
  // laid-out content that will not fit a phone — but this stage holds one
  // absolutely-positioned video, and the whole point of the section is watching
  // it take the screen. Reduced motion is still the one opt-out.
  const pinned = !reduced;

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

  // ---- the frame's starting box, in pixels ----
  //
  // Measured rather than declared. On a phone the frame starts *below* the
  // copy, and how far down that is depends on how many lines the headline
  // wraps to — which varies by device width and by whether the webfont has
  // landed. A fixed percentage guesses, and when it guesses low the video
  // covers the paragraph and the buttons, which is exactly what it was doing.
  //
  // These are motion values rather than a `useTransform` output range because
  // an output range is captured once: `wide` flips from its SSR default *after*
  // first render, so a range built from it would keep the value it was born
  // with and the desktop frame would silently stay at phone dimensions.
  const startTop = useMotionValue(0);
  const startRight = useMotionValue(0);
  const startBottom = useMotionValue(0);
  const startLeft = useMotionValue(0);

  const stickyRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => {
      const stage = stickyRef.current;
      if (!stage) return;
      const h = stage.offsetHeight;
      const w = stage.offsetWidth;

      if (wide) {
        startTop.set(h * FRAME.wide.top);
        startRight.set(w * FRAME.wide.right);
        startBottom.set(h * FRAME.wide.bottom);
        startLeft.set(w * FRAME.wide.left);
        return;
      }

      const copyH = copyRef.current?.offsetHeight ?? 0;
      const bottom = h * FRAME.narrow.bottom;
      // `offsetHeight` is layout, not paint, so it ignores the scroll-driven
      // transforms on the copy and stays correct mid-scroll.
      startTop.set(
        Math.min(COPY_TOP.narrow + copyH + COPY_GAP, h - bottom - MIN_FRAME_H),
      );
      startRight.set(w * FRAME.narrow.right);
      startBottom.set(bottom);
      startLeft.set(w * FRAME.narrow.left);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (copyRef.current) ro.observe(copyRef.current);
    if (stickyRef.current) ro.observe(stickyRef.current);
    // a late webfont reflows the headline after everything else has settled
    document.fonts?.ready?.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [wide, revealed, startTop, startRight, startBottom, startLeft]);

  // Each inset shrinks to nothing as the frame opens. Two inputs, so the value
  // recomputes both when you scroll *and* when a measurement changes.
  const shrink = ([o, s]: number[]) => s * (1 - o);
  const topPx = useTransform([openness, startTop], shrink);
  const rightPx = useTransform([openness, startRight], shrink);
  const bottomPx = useTransform([openness, startBottom], shrink);
  const leftPx = useTransform([openness, startLeft], shrink);

  const top = useMotionTemplate`${topPx}px`;
  const right = useMotionTemplate`${rightPx}px`;
  const bottom = useMotionTemplate`${bottomPx}px`;
  const left = useMotionTemplate`${leftPx}px`;

  // the stage light and grid belong to the framed state; once the video owns
  // the screen they would only sit on top of it
  const stageOpacity = useTransform(openness, [0, 0.8], [1, 0]);

  return (
    <section
      ref={trackRef}
      // Read by the header, which re-themes itself to light-on-dark for as
      // long as it is over this section — see OVER_DARK in components/Nav.tsx.
      // Only in dark: in light the room is paper and the bar's own ink is
      // right, so the attribute goes on the video frame instead, which is the
      // only near-black thing the bar can end up over.
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative"
      style={pinned ? { height: wide ? "260svh" : "230svh" } : undefined}
    >
      <div
        ref={stickyRef}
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
                "radial-gradient(58rem 34rem at 78% -8%, color-mix(in srgb, var(--brand-1) var(--wash-1), transparent), transparent 64%), radial-gradient(44rem 30rem at 2% 108%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 62%)",
            }}
          />
          {/* the fabric grid, masked away from the copy so it never sits under
              a word */}
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
              backgroundSize: "78px 78px",
              maskImage: "radial-gradient(80% 70% at 72% 45%, black 0%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(80% 70% at 72% 45%, black 0%, transparent 78%)",
            }}
          />
        </motion.div>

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
          // Centred beside the video on a desktop; parked at the top on a
          // phone, where the frame occupies the lower half of the screen.
          className={
            pinned
              ? `pointer-events-none absolute inset-0 z-10 flex flex-col ${
                  wide ? "justify-center pt-[72px]" : "justify-start pt-[88px]"
                }`
              : "relative z-10"
          }
        >
          <Shell>
            {/* In the pin the video is positioned against the viewport rather
                than laid out in a grid, so the copy's width is set to clear it
                by hand — 46% of the gutter against a frame starting at 52%. */}
            <div
              ref={copyRef}
              key={revealed ? "revealed" : "idle"}
              className={pinned && wide ? "pointer-events-auto max-w-[46%]" : "pointer-events-auto"}
            >
              <motion.span
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
                className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-mute"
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
                className="mt-6 max-w-xl text-sm leading-relaxed text-mute lg:text-base"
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
                <Button href={DEMO_HREF} variant="ghost">
                  Book a Demo
                </Button>
              </motion.div>
            </div>
          </Shell>
        </motion.div>

        {/* ---------- the video ----------
            Rendered after the copy, which is what puts the text first on a
            phone — where this is ordinary flow and DOM order *is* reading
            order. On desktop the order costs nothing: the frame is absolutely
            positioned with an explicit z-20, so its place in the markup has no
            bearing on where it sits or what it stacks over.

            Positioned, not laid out, so its box can be scrubbed from panel to
            full screen.

            It stacks *above* the copy (z-20 against z-10). At rest the two do
            not overlap — the frame starts at 52% and the copy stops at 46% —
            so the order only takes effect once the frame opens, which is
            exactly when the text should be passing behind the footage rather
            than riding over it. */}
        {pinned ? (
          <motion.div
            className="z-20"
            // In light the room is paper but the footage is not, so the frame
            // is what the header has to re-theme over once it opens full bleed.
            data-dark-stage={dark ? undefined : ""}
            style={{ position: "absolute", top, right, bottom, left }}
          >
            <HeroVideo openness={openness} revealed={revealed} />
          </motion.div>
        ) : (
          <Shell className="mt-10">
            {/* 4:5 was near-square and ate most of a phone screen on its own,
                pushing the copy above it out of view. */}
            <div className="mx-auto aspect-[4/3] w-full sm:aspect-[16/9]">
              <HeroVideo openness={openness} revealed={revealed} />
            </div>
          </Shell>
        )}

        {/* ---- scroll cue ----
            Only where the pin runs: elsewhere the page is obviously scrollable
            and the cue would just eat vertical space. */}
        {pinned && wide && (
          <motion.div
            style={{ opacity: cueOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-7 z-10"
          >
            <Shell className="flex items-center gap-3">
              <span aria-hidden className="relative h-9 w-px overflow-hidden bg-line-2">
                <motion.span
                  animate={{ y: ["-100%", "100%"] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-x-0 h-1/2"
                  style={{ background: "var(--brand-gradient)" }}
                />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                <ScrambleText text="Scroll — humans, machines and agents, all accountable" />
              </span>
            </Shell>
          </motion.div>
        )}
      </div>
    </section>
  );
}
