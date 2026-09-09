"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { markCurtainLifted } from "@/lib/curtain";
import { onHeroVideoReady } from "@/lib/heroVideo";
import { setScrollLocked } from "@/lib/lenis";
import ScrambleText from "./ScrambleText";

/** the counter will not wait on a stalled asset past this */
const CAP_MS = 9000;
/** below this the curtain flashes rather than reads, even on a warm cache */
const MIN_MS = 1400;

/**
 * What the status line says, and from what point. The wording is the boot
 * sequence of the thing the site is selling — a trust fabric coming up — not
 * generic loading chatter.
 */
const PHASES = [
  { at: 0, label: "Initialising trust fabric" },
  { at: 26, label: "Loading cryptographic core" },
  { at: 52, label: "Buffering signal stream" },
  { at: 78, label: "Establishing session" },
  { at: 100, label: "Ready" },
] as const;

/**
 * The boot curtain.
 *
 * It holds the page until the things that would otherwise arrive *visibly
 * late* have arrived: the webfonts, and the hero video. Those are the two that
 * ruin a first impression — text reflowing under the reader, and a black
 * rectangle where the hero should be — so the curtain outlasts both.
 *
 * The counter is honest about that. It climbs to 90 under its own steam and
 * then stops, and the last ten points are spent by the real signals landing.
 * The status line reads out which stage it is on, so the wait is legible
 * rather than a spinner.
 *
 * Three guards, because a curtain that gets any of them wrong is worse than no
 * curtain at all:
 *
 *   CAP_MS   a stalled asset must cost a few seconds, not the whole site
 *   MIN_MS   on a warm cache the whole thing resolves instantly, and a curtain
 *            that flashes for 200ms reads as a glitch
 *   no video the interior routes have no hero footage to wait for, so the
 *            gate is skipped rather than waiting out the cap on every one
 *
 * It is skipped entirely under reduced motion, where it is pure ceremony.
 *
 * It renders **open**, on the server, in the very first HTML. It used to start
 * hidden and raise itself in an effect, which meant the browser painted the
 * hero — video frame and all — and only then dropped the curtain over it. The
 * flash of the thing you are covering is the one thing a curtain must not do,
 * and no amount of effect-ordering fixes it: an effect is by definition after a
 * paint. The trade is that the markup must be able to get rid of the curtain
 * without JavaScript, which `.loader-curtain` in globals.css handles.
 */
export default function Loader() {
  const reduced = useReducedMotion();
  // Starts *open*, and identically so on the server and the first client
  // render — no environmental reads during render, so nothing to desync.
  const [show, setShow] = useState(true);
  const [count, setCount] = useState(0);

  // the same number as a motion value, so the rings can be driven from it
  // without re-rendering the SVG sixty times a second
  const progress = useMotionValue(0);
  const countRef = useRef(0);

  const ringLength = useTransform(progress, [0, 100], [0.001, 1]);
  const glowOpacity = useTransform(progress, [0, 100], [0.25, 0.75]);
  const railScaleX = useTransform(progress, [0, 100], [0, 1]);

  useEffect(() => {
    // Reduced motion gets no curtain. CSS has already hidden it before paint
    // (see `.loader-curtain`), so this is just tidying the tree up behind that.
    if (reduced) {
      setShow(false);
      markCurtainLifted();
      return;
    }
    setScrollLocked(true, "loader");
  }, [reduced]);

  useEffect(() => {
    if (!show) return;

    const started = performance.now();
    let finished = false;

    const push = (v: number) => {
      countRef.current = v;
      progress.set(v);
      setCount(Math.round(v));
    };

    // phase one: climb to 90 on its own
    const climb = animate(0, 90, {
      duration: 2.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: push,
    });

    // phase two: run out the last ten and lift
    const finish = () => {
      if (finished) return;
      finished = true;
      climb.stop();

      animate(countRef.current, 100, {
        duration: 0.5,
        ease: "easeOut",
        onUpdate: push,
        onComplete: () => {
          // a beat at 100 so "Ready" is actually read
          window.setTimeout(() => {
            setShow(false);
            setScrollLocked(false, "loader");
            // Released as the shutter starts opening, not after: the hero's
            // reveal then plays *through* the opening slit rather than waiting
            // for an empty stage.
            markCurtainLifted();
          }, 420);
        },
      });
    };

    // ---- the gates ----
    let fontsDone = false;
    let videoDone = false;
    const settle = () => {
      if (!fontsDone || !videoDone) return;
      const waited = performance.now() - started;
      window.setTimeout(finish, Math.max(0, MIN_MS - waited));
    };

    // Webfonts are the other thing that arrives visibly late — text reflowing
    // under the reader is exactly what the curtain is for.
    if (typeof document.fonts?.ready?.then === "function") {
      document.fonts.ready.then(() => {
        fontsDone = true;
        settle();
      });
    } else {
      fontsDone = true;
    }

    // Effects run after the DOM is committed for the whole tree, so if this
    // route has a hero video its element already exists — its absence here is
    // conclusive, not a race.
    let unsubscribe = () => {};
    if (document.querySelector("[data-hero-video]")) {
      unsubscribe = onHeroVideoReady(() => {
        videoDone = true;
        settle();
      });
    } else {
      videoDone = true;
    }
    settle();

    const cap = window.setTimeout(finish, CAP_MS);

    return () => {
      climb.stop();
      unsubscribe();
      window.clearTimeout(cap);
      setScrollLocked(false, "loader");
      // whatever unmounted this, the page below must not stay frozen
      markCurtainLifted();
    };
  }, [show, progress]);

  const phase = [...PHASES].reverse().find((p) => count >= p.at) ?? PHASES[0];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          // The exit is a viewport closing: the curtain clips to a slit at the
          // horizon and goes, revealing the hero from top and bottom at once.
          // A slide would just be a panel leaving; this reads as a shutter.
          initial={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          exit={{ clipPath: "inset(50% 0% 50% 0%)", opacity: 0 }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          // It follows the theme. The curtain is the first thing a visitor
          // sees and the page behind it is the second, so a curtain that is
          // near-black in front of a paper page is a flash of the wrong site
          // — which is the exact failure a boot curtain exists to prevent. It
          // paints `--canvas` and everything in it is drawn from `--ink`,
          // `--mute`, `--faint` and `--room-line`, so both readings are the
          // same instrument in a different room. The blocking script in
          // app/layout.tsx has already written `data-theme` by the time this
          // paints, so there is no frame where it resolves to the wrong one.
          className="loader-curtain fixed inset-0 z-[90] overflow-hidden text-ink"
          style={{ background: "var(--canvas)" }}
        >
          {/* Without scripting nothing will ever take this down, so the markup
              removes it itself. */}
          <noscript>
            <style>{`.loader-curtain{display:none!important}`}</style>
          </noscript>

          {/* ---- the room ---- */}
          <motion.div
            aria-hidden
            style={{ opacity: glowOpacity }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 blur-[110px]"
          >
            <div
              className="h-full w-full"
              // `--bloom` knocks this right back on paper: at full strength a
              // 110px blur of the ramp is the room's light in the dark and a
              // saturated stain across the whole screen in the light.
              style={{
                background: "var(--brand-gradient)",
                borderRadius: "45%",
                opacity: "var(--bloom)",
              }}
            />
          </motion.div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(60% 55% at 50% 50%, black, transparent 80%)",
              WebkitMaskImage:
                "radial-gradient(60% 55% at 50% 50%, black, transparent 80%)",
            }}
          />

          {/* a single band of light crossing the whole curtain, on a loop */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
              animate={{ y: ["-10%", "110%"] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-x-0 h-24"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, var(--panel), transparent)",
              }}
            />
          </div>

          {/* ---- the content ---- */}
          <div className="relative flex h-full flex-col justify-between px-6 py-7 lg:px-10 lg:py-9">
            <div className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
              <span>Fidar</span>
              <span>
                <ScrambleText text="Trust fabric // boot" speed={26} />
              </span>
            </div>

            {/* ---- the core ----
                Concentric rings around a progress arc that is literally the
                number below it: `pathLength` is driven from the same motion
                value, so the ring closes as the count fills. */}
            <div className="grid place-items-center">
              <svg
                viewBox="0 0 200 200"
                className="h-[min(46vw,17rem)] w-[min(46vw,17rem)]"
                aria-hidden
              >
                <defs>
                  <linearGradient id="loader-ramp" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--brand-1)" />
                    <stop offset="27%" stopColor="var(--brand-2)" />
                    <stop offset="58%" stopColor="var(--brand-3)" />
                    <stop offset="82%" stopColor="var(--brand-4)" />
                    <stop offset="100%" stopColor="var(--brand-5)" />
                  </linearGradient>
                </defs>

                <g fill="none">
                  {/* the dial the arc runs in */}
                  <circle cx="100" cy="100" r="78" stroke="var(--line)" strokeWidth="1" />

                  {/* ticks, as one dashed ring rather than sixty elements */}
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="92"
                    stroke="var(--line-2)"
                    strokeWidth="4"
                    strokeDasharray="1 11"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "100px 100px" }}
                  />

                  {/* the progress arc, opened from twelve o'clock */}
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="78"
                    stroke="url(#loader-ramp)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    transform="rotate(-90 100 100)"
                    style={{ pathLength: ringLength }}
                  />

                  {/* the scanner: one bright arc, always moving, so the dial
                      never looks frozen while a slow asset lands */}
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="60"
                    stroke="url(#loader-ramp)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray="34 343"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "100px 100px" }}
                  />
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="46"
                    stroke="var(--line)"
                    strokeWidth="1"
                    strokeDasharray="2 8"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "100px 100px" }}
                  />
                </g>

                {/* the core itself, holding at the centre */}
                <motion.rect
                  x="86"
                  y="86"
                  width="28"
                  height="28"
                  rx="8"
                  fill="url(#loader-ramp)"
                  animate={{ scale: [1, 0.88, 1], opacity: [1, 0.75, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformOrigin: "100px 100px" }}
                />
              </svg>
            </div>

            {/* ---- the readout ---- */}
            <div>
              <div className="flex items-end justify-between gap-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
                  {/* keyed, so each new phase decodes itself rather than
                      swapping in as finished text */}
                  <ScrambleText key={phase.label} text={phase.label} speed={16} />
                </p>
                <p className="font-display text-[clamp(2.5rem,9vw,5rem)] leading-[0.82] tracking-[-0.045em] tabular-nums text-ink">
                  {String(count).padStart(3, "0")}
                </p>
              </div>

              <div className="mt-4 h-px w-full overflow-hidden bg-line">
                <motion.div
                  className="h-full w-full origin-left"
                  style={{
                    scaleX: railScaleX,
                    background: "var(--brand-gradient)",
                  }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
