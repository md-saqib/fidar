"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { markHeroVideoReady, watchVideoReady } from "@/lib/heroVideo";
import { usePointerFine } from "@/lib/useMediaQuery";

const EASE = [0.16, 1, 0.3, 1] as const;

/** the readouts that float in front of the glass, in the order they light up */
const SIGNALS = [
  { label: "Identity verified", detail: "did:fidar:8f2c", tone: "verify" },
  { label: "Policy evaluated", detail: "allow · scope:read", tone: "brand" },
  { label: "Action signed", detail: "ed25519 · 41ms", tone: "brand" },
] as const;

type NetworkInfo = { saveData?: boolean };

/**
 * The hero's footage, and the frame it starts life in.
 *
 * The component fills whatever box its parent gives it — the parent is what
 * animates that box from a framed panel out to the whole viewport (see Hero).
 * What lives here is everything layered *around* the video, and the rule that
 * all of it gets out of the way as the frame opens:
 *
 *   back   — the ramp, blurred, the light the whole rig sits in
 *   behind — two counter-rotating SVG orbits, the fabric it is suspended in
 *   mid    — the glass panel: brand tint, raster, sheen, corner brackets
 *   front  — signal readouts lifted toward the viewer on their own Z plane
 *
 * The rig rests turned away from the viewer — see the resting pose below —
 * because that angle is the whole point: four planes at four depths only read
 * as depth when there is enough rotation for them to parallax against each
 * other.
 *
 * They are framing devices, though. Full-screen they would be furniture on top
 * of a film, so `openness` (0 = framed, 1 = full bleed) fades every one of them
 * out, squares the rig up and thins the tint — by the time the video owns the
 * screen, it is just the video.
 *
 * On the reliability of the thing actually appearing, see lib/heroVideo.ts.
 * The short version: a lone `loadeddata` listener loses the race against a
 * warm cache, which is what left the hero blank at random.
 */
export default function HeroVideo({
  openness,
  revealed,
  className = "",
}: {
  /** 0 → 1 as the frame opens to full screen */
  openness: MotionValue<number>;
  /**
   * Whether the boot curtain has gone. The readouts arrive on this rather than
   * on mount — mount happens under the loader, so they would otherwise be
   * sitting there already finished when the shutter opens.
   */
  revealed: boolean;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const interactive = usePointerFine();
  const [blocked, setBlocked] = useState(false);
  const [visible, setVisible] = useState(false);

  // ---- pointer tilt ----
  // Raw −0.5…0.5 offsets from the centre of the *viewport*, smoothed by a
  // spring so the panel settles instead of tracking the cursor one-to-one.
  //
  // Viewport-relative, and listened for on the window, rather than measured
  // against this element from its own onPointerMove. Two reasons, both real:
  // the panel is under half the screen, so a rig that only answers while the
  // cursor is directly over it feels dead for most of the hero; and the copy
  // column is an absolutely-positioned sibling that covers the whole stage, so
  // it swallowed every pointer event before one could reach here.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 110, damping: 18, mass: 0.6 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);

  // ---- the resting pose ----
  // The panel does not sit square to the viewer. It rests turned away on its
  // Y axis and tipped slightly back, which is what makes the layered planes
  // read as depth rather than as a stack of flat cards — at 0 degrees the
  // parallax between them is invisible and the whole rig falls flat.
  //
  // It squares up as the frame opens, because a full-bleed video on a 17
  // degree slant just looks broken.
  const restY = useTransform(openness, [0, 1], [-17, 0]);
  const restX = useTransform(openness, [0, 1], [6, 0]);

  // Pointer tilt rides on top of the resting pose and is damped by the same
  // curve, so both are gone by the time the video owns the screen.
  const damp = useTransform(openness, [0, 0.7], [1, 0]);
  const rotateY = useTransform(
    [sx, damp, restY],
    ([x, d, rest]: number[]) => x * -26 * d + rest,
  );
  const rotateX = useTransform(
    [sy, damp, restX],
    ([y, d, rest]: number[]) => y * 20 * d + rest,
  );

  // A little bodily movement alongside the rotation. Rotation alone reads as a
  // panel on a hinge; a few pixels of drift with it reads as an object held in
  // space, which is the whole illusion.
  const driftX = useTransform([sx, damp], ([x, d]: number[]) => x * 26 * d);
  const driftY = useTransform([sy, damp], ([y, d]: number[]) => y * 16 * d);

  // every framing device fades on the same curve, slightly ahead of the tilt
  const chrome = useTransform(openness, [0, 0.45], [1, 0]);
  // the back glow has its own, because it rests below full strength — an
  // inline opacity would otherwise override the class that held it there
  const glow = useTransform(openness, [0, 0.45], [0.7, 0]);
  const tint = useTransform(openness, [0, 0.6], [0.38, 0.12]);
  const radius = useTransform(openness, [0, 1], [26, 0]);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: NetworkInfo }).connection;
    if (conn?.saveData) {
      setBlocked(true);
      // nothing is coming, so release the loader rather than making it wait
      markHeroVideoReady();
      return;
    }

    const el = videoRef.current;
    if (!el) return;

    const stop = watchVideoReady(el, () => {
      setVisible(true);
      markHeroVideoReady();
    });

    // Autoplay can be refused (low-power mode, policy) and a single attempt
    // would leave a frozen first frame, so retry on every fresh chance.
    const kick = () => {
      if (el.paused) el.play().catch(() => {});
    };
    kick();
    el.addEventListener("loadeddata", kick);
    el.addEventListener("canplay", kick);
    document.addEventListener("visibilitychange", kick);
    window.addEventListener("focus", kick);

    return () => {
      stop();
      el.removeEventListener("loadeddata", kick);
      el.removeEventListener("canplay", kick);
      document.removeEventListener("visibilitychange", kick);
      window.removeEventListener("focus", kick);
    };
  }, []);

  useEffect(() => {
    if (!interactive) return;

    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    // the cursor leaving the window should settle the rig, not freeze it mid-tilt
    const recentre = () => {
      px.set(0);
      py.set(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", recentre);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", recentre);
    };
  }, [interactive, px, py]);

  return (
    <div
      className={`relative h-full w-full ${className}`}
      style={{ perspective: 1500 }}
      role="img"
      aria-label="Fidar trust fabric — identities, policy and signed agent actions moving through one cryptographic core"
    >
      <motion.div
        style={
          reduced
            ? undefined
            : { rotateX, rotateY, x: driftX, y: driftY, transformStyle: "preserve-3d" }
        }
        className="relative h-full w-full"
      >
        {/* ---- back plane: the light the panel sits in ----
            The ramp itself, blurred past recognition and pushed a long way
            back on Z. It is the deepest plane in the rig, so it swings widest
            as the panel turns — and it is the only place the full sweep
            appears at size, which is what ties the headline's gradient and the
            hero's glow together as one colour. */}
        <motion.div
          aria-hidden
          style={
            reduced
              ? undefined
              : {
                  opacity: glow,
                  transform: "translateZ(-160px) scale(0.92)",
                  background: "var(--brand-gradient)",
                  borderRadius: "40%",
                }
          }
          className="pointer-events-none absolute -inset-x-10 -inset-y-8 opacity-70 blur-[70px]"
        />

        {/* ---- behind: the fabric orbits ---- */}
        <motion.div
          aria-hidden
          style={reduced ? undefined : { opacity: chrome, transform: "translateZ(-70px)" }}
          className="pointer-events-none absolute inset-0 grid place-items-center"
        >
          <svg viewBox="0 0 400 400" className="h-[125%] w-[125%] overflow-visible">
            <defs>
              <linearGradient id="hv-ramp" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--brand-1)" />
                <stop offset="27%" stopColor="var(--brand-2)" />
                <stop offset="58%" stopColor="var(--brand-3)" />
                <stop offset="82%" stopColor="var(--brand-4)" />
                <stop offset="100%" stopColor="var(--brand-5)" />
              </linearGradient>
              <radialGradient id="hv-fade">
                <stop offset="55%" stopColor="#fff" stopOpacity="1" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <mask id="hv-mask">
                <rect width="400" height="400" fill="url(#hv-fade)" />
              </mask>
            </defs>

            <g mask="url(#hv-mask)" fill="none">
              <circle
                cx="200"
                cy="200"
                r="150"
                stroke="url(#hv-ramp)"
                strokeWidth="1"
                opacity="0.5"
                className="origin-center animate-orbit"
              />
              <circle
                cx="200"
                cy="200"
                r="185"
                stroke="url(#hv-ramp)"
                strokeWidth="1"
                strokeDasharray="3 12"
                opacity="0.45"
                className="origin-center animate-orbit-rev"
              />
              {/* the travelling packet — one arc chasing the outer ring */}
              <circle
                cx="200"
                cy="200"
                r="168"
                stroke="url(#hv-ramp)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="40 1015"
                opacity="0.85"
                className="origin-center animate-orbit"
              />
            </g>
          </svg>
        </motion.div>

        {/* ---- mid: the glass ---- */}
        <motion.div
          style={reduced ? undefined : { borderRadius: radius }}
          className="relative h-full w-full overflow-hidden rounded-[26px] shadow-[0_50px_120px_-40px_rgba(10,6,18,0.8)]"
        >
          {/* under-layer, so there is never a blank rectangle while the file
              buffers or when Save-Data refuses it outright */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(75% 65% at 50% 40%, color-mix(in srgb, var(--brand-1) 50%, var(--stage)), var(--stage) 78%)",
            }}
          />

          {!blocked && (
            <video
              ref={videoRef}
              // the loader looks for this to decide whether this route has
              // footage worth holding the curtain for
              data-hero-video
              src={asset("/hero.mp4")}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              aria-hidden
              tabIndex={-1}
              disablePictureInPicture
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                visible ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Brand tint over the footage. `soft-light` keeps the video's own
              contrast and only bends its hue toward the ramp, so the panel
              belongs to the palette instead of sitting on top of it. It thins
              as the frame opens — full screen, the grade should be the
              footage's own. */}
          <motion.div
            aria-hidden
            style={reduced ? { opacity: 0.38 } : { opacity: tint }}
            className="absolute inset-0 mix-blend-soft-light"
          >
            <div className="h-full w-full" style={{ background: "var(--brand-gradient)" }} />
          </motion.div>

          {/* the framing devices: raster, vignette, sheen, brackets, caption */}
          <motion.div
            aria-hidden
            style={reduced ? undefined : { opacity: chrome }}
            className="absolute inset-0"
          >
            <div
              className="absolute inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to bottom, rgba(255,255,255,0.6) 0 1px, transparent 1px 4px)",
              }}
            />

            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(10,6,18,0.85) 0%, rgba(10,6,18,0.1) 42%, transparent 70%), radial-gradient(120% 90% at 50% 50%, transparent 45%, rgba(10,6,18,0.6) 100%)",
              }}
            />

            {!reduced && (
              <div className="absolute inset-0 overflow-hidden">
                <div
                  className="animate-sheen absolute inset-y-0 -left-1/3 w-1/3"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)",
                  }}
                />
              </div>
            )}

            {/* Corner brackets, drawn as strokes rather than borders so they
                can carry the ramp and ignore the panel's own radius. */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <g
                fill="none"
                stroke="url(#hv-ramp)"
                strokeWidth="0.6"
                vectorEffect="non-scaling-stroke"
                opacity="0.9"
              >
                <path d="M3 12 V3 H12" />
                <path d="M88 3 H97 V12" />
                <path d="M97 88 V97 H88" />
                <path d="M12 97 H3 V88" />
              </g>
            </svg>

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-5 pb-4 sm:px-6 sm:pb-5">
              <span className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span
                    className="animate-ping-soft absolute inset-0 rounded-full"
                    style={{ background: "var(--brand)" }}
                  />
                  <span
                    className="relative h-2 w-2 rounded-full"
                    style={{ background: "var(--brand)" }}
                  />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
                  Trust fabric · live
                </span>
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                Agenti5
              </span>
            </div>
          </motion.div>

          {/* the brand hairline on the panel edge, gone once there is no edge */}
          <motion.div
            aria-hidden
            style={reduced ? undefined : { opacity: chrome, borderRadius: radius }}
            className="brand-edge pointer-events-none absolute inset-0 rounded-[26px]"
          />
        </motion.div>

        {/* ---- front: the readouts ----
            Lifted well off the glass so they swing widest when the rig tilts —
            the parallax against the footage is what sells the depth. Hidden
            below `sm`, where they would cover the video. */}
        <motion.div
          aria-hidden
          style={reduced ? undefined : { opacity: chrome, transformStyle: "preserve-3d" }}
          className="pointer-events-none absolute inset-0 hidden sm:block"
        >
          {SIGNALS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ delay: 0.5 + i * 0.22, duration: 0.7, ease: EASE }}
              className={`absolute ${
                i === 0
                  ? "-left-6 top-[16%] lg:-left-12"
                  : i === 1
                    ? "-right-5 top-[44%] lg:-right-10"
                    : "-left-4 bottom-[13%] lg:-left-9"
              }`}
              style={{ transform: `translateZ(${90 + i * 28}px)` }}
            >
              <span
                className={`${
                  reduced ? "" : "animate-float"
                } flex items-center gap-2.5 rounded-xl border border-line bg-canvas-2/80 px-3 py-2.5 shadow-[0_18px_40px_-16px_rgba(10,6,18,0.28)] backdrop-blur-xl dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.9)]`}
                style={{ animationDelay: `${i * 1.6}s` }}
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{
                    background: s.tone === "verify" ? "var(--verify)" : "var(--brand)",
                  }}
                />
                <span className="block leading-tight">
                  <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink">
                    {s.label}
                  </span>
                  <span className="block font-mono text-[9px] tracking-[0.06em] text-faint">
                    {s.detail}
                  </span>
                </span>
              </span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
